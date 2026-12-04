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

/** Default trial after founding promo slots are filled. */
export const TRIAL_DAYS = 14;
/** Founding promo length (~3 months). */
export const FOUNDING_TRIAL_DAYS = 90;
/** First N centres get the founding 3-month trial. */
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

/** 90 days for first FOUNDING_SLOTS; otherwise 14-day trial. */
export async function resolveTrialDays(
  stripe: Stripe,
  priceId: string,
): Promise<number> {
  try {
    const used = await countSubscriptionsForPrice(stripe, priceId);
    if (used < FOUNDING_SLOTS) return FOUNDING_TRIAL_DAYS;
  } catch (err) {
    console.error("resolveTrialDays", err);
  }
  return TRIAL_DAYS;
}
