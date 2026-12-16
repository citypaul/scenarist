import type { ScenaristScenarios } from "@scenarist/express-adapter";

export const scenarios = {
  default: {
    id: "default",
    name: "Default Stripe Success",
    description: "Baseline Stripe charge success response",
    mocks: [
      {
        method: "POST",
        url: "https://api.stripe.com/v1/charges",
        response: {
          status: 200,
          body: {
            id: "ch_mock_default_001",
            status: "succeeded",
          },
        },
      },
    ],
  },
  stripeSuccess: {
    id: "stripeSuccess",
    name: "Stripe Payment Success",
    description: "Stripe approves the charge",
    mocks: [
      {
        method: "POST",
        url: "https://api.stripe.com/v1/charges",
        response: {
          status: 200,
          body: {
            id: "ch_mock_success_123",
            status: "succeeded",
          },
        },
      },
    ],
  },
  stripeDeclined: {
    id: "stripeDeclined",
    name: "Stripe Payment Declined",
    description: "Stripe declines the card with 402",
    mocks: [
      {
        method: "POST",
        url: "https://api.stripe.com/v1/charges",
        response: {
          status: 402,
          body: {
            error: {
              code: "card_declined",
              message: "Your card was declined",
            },
          },
        },
      },
    ],
  },
} as const satisfies ScenaristScenarios;
