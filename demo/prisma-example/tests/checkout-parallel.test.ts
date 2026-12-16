import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import { testIdStorage } from "@scenarist/express-adapter";
import { createApp } from "../src/app.js";
import {
  InMemoryOrderRepository,
  InMemoryUserRepository,
} from "../src/repositories/in-memory-repository.js";

const createTestHarness = () => {
  const getTestId = (): string => testIdStorage.getStore() ?? "default-test";
  const userRepository = new InMemoryUserRepository({ getTestId });
  const orderRepository = new InMemoryOrderRepository({ getTestId });
  const { app, scenarist } = createApp({ userRepository, orderRepository });

  scenarist?.start();

  return {
    app,
    userRepository,
    orderRepository,
    cleanup: async () => {
      await scenarist?.stop();
    },
  };
};

describe("Checkout with InMemory repositories and Scenarist HTTP mocking", () => {
  const harness = createTestHarness();

  afterAll(async () => {
    await harness.cleanup();
  });

  it("charges Stripe via Scenarist mock and persists a completed order for a premium user", async () => {
    const testId = "test-premium-success";

    await request(harness.app)
      .post("/__scenario__")
      .set("x-scenarist-test-id", testId)
      .send({ scenario: "stripeSuccess" })
      .expect(200);

    const createRes = await request(harness.app)
      .post("/users")
      .set("x-scenarist-test-id", testId)
      .send({
        email: "premium@example.com",
        name: "Premium User",
        tier: "premium",
        cartTotal: 500,
      })
      .expect(201);

    const checkoutRes = await request(harness.app)
      .post("/checkout")
      .set("x-scenarist-test-id", testId)
      .send({ userId: createRes.body.user.id })
      .expect(200);

    expect(checkoutRes.body.order).toMatchObject({
      userId: createRes.body.user.id,
      amount: 50000,
      status: "completed",
      stripeChargeId: "ch_mock_success_123",
    });
  });

  it("returns 402 and creates no order when Stripe declines the charge", async () => {
    const testId = "test-standard-declined";

    await request(harness.app)
      .post("/__scenario__")
      .set("x-scenarist-test-id", testId)
      .send({ scenario: "stripeDeclined" })
      .expect(200);

    const createRes = await request(harness.app)
      .post("/users")
      .set("x-scenarist-test-id", testId)
      .send({
        email: "standard@example.com",
        name: "Standard User",
        tier: "standard",
        cartTotal: 200,
      })
      .expect(201);

    const checkoutRes = await request(harness.app)
      .post("/checkout")
      .set("x-scenarist-test-id", testId)
      .send({ userId: createRes.body.user.id })
      .expect(402);

    expect(checkoutRes.body.error).toBe("Your card was declined");

    const ordersRes = await request(harness.app)
      .get(`/users/${createRes.body.user.id}/orders`)
      .set("x-scenarist-test-id", testId)
      .expect(200);

    expect(ordersRes.body.orders).toEqual([]);
  });

  it("isolates parallel tests with the same email and different scenarios by test ID", async () => {
    const runFlow = async (options: {
      readonly testId: string;
      readonly scenario: "stripeSuccess" | "stripeDeclined";
      readonly cartTotal: number;
      readonly expectedStatus: number;
    }) => {
      await request(harness.app)
        .post("/__scenario__")
        .set("x-scenarist-test-id", options.testId)
        .send({ scenario: options.scenario })
        .expect(200);

      const userRes = await request(harness.app)
        .post("/users")
        .set("x-scenarist-test-id", options.testId)
        .send({
          email: "shared@example.com",
          name: `User ${options.testId}`,
          tier: "standard",
          cartTotal: options.cartTotal,
        })
        .expect(201);

      const checkoutRes = await request(harness.app)
        .post("/checkout")
        .set("x-scenarist-test-id", options.testId)
        .send({ userId: userRes.body.user.id })
        .expect(options.expectedStatus);

      return { userRes, checkoutRes };
    };

    const [successRun, declinedRun] = await Promise.all([
      runFlow({
        testId: "parallel-a",
        scenario: "stripeSuccess",
        cartTotal: 300,
        expectedStatus: 200,
      }),
      runFlow({
        testId: "parallel-b",
        scenario: "stripeDeclined",
        cartTotal: 150,
        expectedStatus: 402,
      }),
    ]);

    expect(successRun.checkoutRes.body.order.amount).toBe(30000);
    expect(declinedRun.checkoutRes.body.error).toBe("Your card was declined");
  });

  it("rejects duplicate email registration within the same test ID with 409", async () => {
    const testId = "test-duplicate-email";

    await request(harness.app)
      .post("/users")
      .set("x-scenarist-test-id", testId)
      .send({
        email: "dupe@example.com",
        name: "First User",
        tier: "standard",
        cartTotal: 100,
      })
      .expect(201);

    const res = await request(harness.app)
      .post("/users")
      .set("x-scenarist-test-id", testId)
      .send({
        email: "dupe@example.com",
        name: "Second User",
        tier: "standard",
        cartTotal: 100,
      })
      .expect(409);

    expect(res.body.error).toBe("Email already registered");
  });

  it("returns 404 when checking out for an unknown user", async () => {
    const res = await request(harness.app)
      .post("/checkout")
      .set("x-scenarist-test-id", "test-missing-user")
      .send({ userId: "does-not-exist" })
      .expect(404);

    expect(res.body.error).toBe("User not found");
  });
});
