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
  year: {
    amountEur: 150,
    label: "yearly",
    priceEnv: "STRIPE_PRICE_YEARLY",
  },
} as const;

export function getPriceId(interval: "month" | "year"): string {
  const envName = PLANS[interval].priceEnv;
  const priceId = process.env[envName];
  if (!priceId) {
    throw new Error(`Missing ${envName}`);
  }
  return priceId;
}

export const TRIAL_DAYS = 14;
