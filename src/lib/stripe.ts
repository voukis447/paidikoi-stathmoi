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

/** Default trial for all centres (~6 months). */
export const TRIAL_DAYS = 180;
/** Founding promo length (same as default: 6 months). */
export const FOUNDING_TRIAL_DAYS = 180;
/** Kept for compatibility; everyone gets the 6-month trial. */
export const FOUNDING_SLOTS = 10;

/**
 * Count all subscriptions (any status) that include this recurring price.
 */
export async function countSubscriptionsForPrice(
  stripe: Stripe,
  priceId: string,
): Promise<number> {
  let count = 0;
  let startingAfter: string | undefined;
  for (;;) {
    const page = await stripe.subscriptions.list({
      limit: 100,
      status: "all",
      price: priceId,
      ...(startingAfter ? { starting_after: startingAfter } : {}),
    });
    count += page.data.length;
    if (!page.has_more || page.data.length === 0) break;
    startingAfter = page.data[page.data.length - 1].id;
  }
  return count;
}

/** Everyone gets a 6-month free trial, then the monthly price. */
export async function resolveTrialDays(
  _stripe: Stripe,
  _priceId: string,
): Promise<number> {
  return TRIAL_DAYS;
}
