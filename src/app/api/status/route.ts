import { NextResponse } from "next/server";
import {
  hasSupabasePublicConfig,
  hasSupabaseServiceConfig,
} from "@/lib/supabase/env";

/**
 * Soft-live readiness (no secrets). Safe for public smoke checks.
 */
export async function GET() {
  const supabasePublic = hasSupabasePublicConfig();
  const supabaseService = hasSupabaseServiceConfig();
  const stripe =
    Boolean(process.env.STRIPE_SECRET_KEY?.trim()) &&
    Boolean(process.env.STRIPE_PRICE_MONTHLY?.trim()) &&
    Boolean(process.env.STRIPE_PRICE_YEARLY?.trim()) &&
    Boolean(process.env.STRIPE_WEBHOOK_SECRET?.trim());
  const resend = Boolean(process.env.RESEND_API_KEY?.trim());
  const demoForced = process.env.USE_DEMO_DATA === "true";
  const usingDemo = demoForced || !supabasePublic;

  return NextResponse.json({
    ok: true,
    live: "https://paidikoi-stathmoi-1ir6.vercel.app",
    demo: usingDemo,
    useDemoData: demoForced,
    supabase: {
      public: supabasePublic,
      service: supabaseService,
    },
    stripe: {
      configured: stripe,
      checkout: stripe
        ? "ready_when_authenticated"
        : "503 stripe_not_configured",
    },
    contact: {
      resend,
      softFailWithoutKey: !resend,
      from: process.env.CONTACT_FROM_EMAIL
        ? "set"
        : "missing",
    },
  });
}
