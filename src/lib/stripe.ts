import Stripe from "stripe";

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("Missing STRIPE_SECRET_KEY");
  }
  return new Stripe(key, {
    apiVersion: "2026-11-18.endive",
    typescript: true,
  });
}

export const PLANS = {
  month: {
    amountEur: 14.9,
    label: "monthly",
    priceEnv: "STRIPE_PRICE_MONTHLY",
  },
} as const;

export function getPriceId(interval: "month" | "year" = "month"): string {
  const priceId = process.env.STRIPE_PRICE_MONTHLY;
  if (!priceId) {
    throw new Error("Missing STRIPE_PRICE_MONTHLY");
  }
  return priceId;
}

export const TRIAL_DAYS = 14;
