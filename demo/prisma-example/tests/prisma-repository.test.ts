import { execSync } from "node:child_process";
import request from "supertest";
import { PostgreSqlContainer } from "@testcontainers/postgresql";
import { afterAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { createPrismaClient } from "../src/db/prisma-client.js";
import {
  PrismaOrderRepository,
  PrismaUserRepository,
} from "../src/repositories/prisma-repository.js";

const createDatabaseHarness = async () => {
  const externalUrl = process.env["DATABASE_URL"];
  const container = externalUrl
    ? undefined
    : await new PostgreSqlContainer("postgres:16")
        .withDatabase("testdb")
        .withUsername("testuser")
        .withPassword("testpass")
        .start();

  const connectionString = externalUrl ?? container?.getConnectionUri();
  if (!connectionString) {
    throw new Error("PostgreSQL connection string unavailable");
  }

  execSync("pnpm exec prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: connectionString },
    stdio: "pipe",
  });

  const prisma = createPrismaClient({ connectionString });
  const userRepository = new PrismaUserRepository({ prisma });
  const orderRepository = new PrismaOrderRepository({ prisma });
  const { app, scenarist } = createApp({ userRepository, orderRepository });

  scenarist?.start();

  const resetDatabase = async () => {
    await prisma.$transaction([
      prisma.order.deleteMany(),
      prisma.user.deleteMany(),
    ]);
  };

  return {
    app,
    prisma,
    userRepository,
    orderRepository,
    resetDatabase,
    cleanup: async () => {
      await scenarist?.stop();
      await prisma.$disconnect();
      await container?.stop();
    },
  };
};

describe("Prisma 7 (@prisma/adapter-pg) + PostgreSQL + Scenarist hybrid", () => {
  const harnessPromise = createDatabaseHarness();

  afterAll(async () => {
    const harness = await harnessPromise;
    await harness.cleanup();
  });

  it("persists users in PostgreSQL and enforces the unique email constraint", async () => {
    const harness = await harnessPromise;
    await harness.resetDatabase();

    const created = await harness.userRepository.create({
      email: "unique@example.com",
      name: "Alice",
      tier: "premium",
      cartTotal: 500,
    });

    expect(await harness.userRepository.findById(created.id)).toEqual(created);
    expect(
      await harness.userRepository.findByEmail("unique@example.com"),
    ).toEqual(created);
    expect(await harness.userRepository.findAll()).toEqual([created]);

    await expect(
      harness.userRepository.create({
        email: "unique@example.com",
        name: "Duplicate Alice",
        tier: "standard",
        cartTotal: 100,
      }),
    ).rejects.toThrow(/unique constraint/i);
  });

  it("completes checkout against real PostgreSQL with Scenarist mocking Stripe success", async () => {
    const harness = await harnessPromise;
    await harness.resetDatabase();

    const testId = "hybrid-stripe-success";

    await request(harness.app)
      .post("/__scenario__")
      .set("x-scenarist-test-id", testId)
      .send({ scenario: "stripeSuccess" })
      .expect(200);

    const seededUser = await harness.userRepository.create({
      email: "premium@example.com",
      name: "Premium User",
      tier: "premium",
      cartTotal: 500,
    });

    const checkoutRes = await request(harness.app)
      .post("/checkout")
      .set("x-scenarist-test-id", testId)
      .send({ userId: seededUser.id })
      .expect(200);

    expect(checkoutRes.body.order).toMatchObject({
      userId: seededUser.id,
      amount: 50000,
      status: "completed",
      stripeChargeId: "ch_mock_success_123",
    });

    const persistedOrders = await harness.orderRepository.findByUserId(
      seededUser.id,
    );
    expect(persistedOrders).toHaveLength(1);
    expect(persistedOrders[0]?.status).toBe("completed");
  });

  it("returns 402 and persists no order in PostgreSQL when Scenarist mocks Stripe decline", async () => {
    const harness = await harnessPromise;
    await harness.resetDatabase();

    const testId = "hybrid-stripe-declined";

    await request(harness.app)
      .post("/__scenario__")
      .set("x-scenarist-test-id", testId)
      .send({ scenario: "stripeDeclined" })
      .expect(200);

    const seededUser = await harness.userRepository.create({
      email: "standard@example.com",
      name: "Standard User",
      tier: "standard",
      cartTotal: 200,
    });

    const checkoutRes = await request(harness.app)
      .post("/checkout")
      .set("x-scenarist-test-id", testId)
      .send({ userId: seededUser.id })
      .expect(402);

    expect(checkoutRes.body.error).toBe("Your card was declined");

    const persistedOrders = await harness.orderRepository.findByUserId(
      seededUser.id,
    );
    expect(persistedOrders).toEqual([]);
  });
});
