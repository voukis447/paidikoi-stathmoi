import type { Centre } from "@/types";

/** No seed/demo centres — public listings come from Supabase only. */
export const DEMO_CENTRES: Centre[] = [];

export function isPubliclyVisible(status: Centre["subscription_status"]): boolean {
  return status === "active" || status === "trialing";
}

export function getPublicCentres(centres: Centre[] = DEMO_CENTRES): Centre[] {
  return centres.filter((c) => isPubliclyVisible(c.subscription_status));
}
