import express, { type Express } from "express";
import {
  createScenarist,
  type ExpressScenarist,
} from "@scenarist/express-adapter";
import type {
  CreateUserInput,
  OrderRepository,
  UserRepository,
} from "./repositories/types.js";
import { scenarios } from "./scenarios.js";

type CreateAppOptions = {
  readonly userRepository: UserRepository;
  readonly orderRepository: OrderRepository;
};

type StripeSuccessBody = {
  readonly id: string;
  readonly status: string;
};

type StripeErrorBody = {
  readonly error?: {
    readonly message?: string;
  };
};

export const createApp = (
  options: CreateAppOptions,
): {
  readonly app: Express;
  readonly scenarist: ExpressScenarist<typeof scenarios> | undefined;
} => {
  const { userRepository, orderRepository } = options;
  const app = express();

  app.use(express.json());

  const scenarist = createScenarist({
    enabled: true,
    scenarios,
    strictMode: false,
  });

  if (scenarist) {
    app.use(scenarist.middleware);
  }

  app.post("/users", async (req, res) => {
    const body = req.body as CreateUserInput;
    const existing = await userRepository.findByEmail(body.email);

    if (existing) {
      res.status(409).json({ error: "Email already registered" });
      return;
    }

    const user = await userRepository.create(body);
    res.status(201).json({ user });
  });

  app.get("/users/:id/orders", async (req, res) => {
    const orders = await orderRepository.findByUserId(req.params.id);
    res.status(200).json({ orders });
  });

  app.post("/checkout", async (req, res) => {
    const { userId } = req.body as { readonly userId: string };
    const user = await userRepository.findById(userId);

    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const amountInCents = user.cartTotal * 100;
    const stripeResponse = await fetch("https://api.stripe.com/v1/charges", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: amountInCents, currency: "gbp" }),
    });

    if (!stripeResponse.ok) {
      const errorBody = (await stripeResponse.json()) as StripeErrorBody;
      res.status(stripeResponse.status).json({
        error: errorBody.error?.message ?? "Payment failed",
      });
      return;
    }

    const charge = (await stripeResponse.json()) as StripeSuccessBody;
    const order = await orderRepository.create({
      userId: user.id,
      amount: amountInCents,
      status: "completed",
      stripeChargeId: charge.id,
    });

    res.status(200).json({ order });
  });

  return { app, scenarist };
};
