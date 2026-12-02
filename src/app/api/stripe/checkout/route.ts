import { NextRequest, NextResponse } from "next/server";
import { getPriceId, getStripe, TRIAL_DAYS } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json(
      {
        error: "Stripe is not configured yet",
        code: "stripe_not_configured",
      },
      { status: 503 },
    );
  }

  const { hasSupabasePublicConfig } = await import("@/lib/supabase/env");
  if (!hasSupabasePublicConfig()) {
    return NextResponse.json(
      {
        error: "Auth is not configured yet",
        code: "supabase_not_configured",
      },
      { status: 503 },
    );
  }

  if (
    !process.env.STRIPE_PRICE_MONTHLY?.trim() ||
    !process.env.STRIPE_PRICE_YEARLY?.trim()
  ) {
    return NextResponse.json(
      {
        error: "Stripe price ids are not configured",
        code: "stripe_price_missing",
      },
      { status: 503 },
    );
  }

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const interval = body.interval === "year" ? "year" : "month";
  const locale = body.locale === "en" ? "en" : "el";
  const origin = request.nextUrl.origin;

  const { data: centre } = await supabase
    .from("centres")
    .select("id, name, email, subscriptions(*)")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!centre) {
    return NextResponse.json({ error: "centre_not_found" }, { status: 404 });
  }

  const stripe = getStripe();
  const existingSub = Array.isArray(centre.subscriptions)
    ? centre.subscriptions[0]
    : centre.subscriptions;

  let customerId = existingSub?.stripe_customer_id as string | undefined;

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email || centre.email,
      name: centre.name,
      metadata: {
        centre_id: centre.id,
        owner_id: user.id,
      },
    });
    customerId = customer.id;

    await supabase.from("subscriptions").upsert(
      {
        centre_id: centre.id,
        stripe_customer_id: customerId,
        status: "incomplete",
        plan_interval: interval,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "centre_id" },
    );
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: getPriceId(interval), quantity: 1 }],
    // Electronic invoices: collect ΑΦΜ/VAT + billing address on every checkout
    billing_address_collection: "required",
    tax_id_collection: { enabled: true },
    customer_update: {
      address: "auto",
      name: "auto",
    },
    metadata: {
      centre_id: centre.id,
      owner_id: user.id,
      plan_interval: interval,
    },
    subscription_data: {
      trial_period_days: TRIAL_DAYS,
      metadata: {
        centre_id: centre.id,
        owner_id: user.id,
        plan_interval: interval,
      },
    },
    success_url: `${origin}/${locale}/panel/subscription?checkout=success`,
    cancel_url: `${origin}/${locale}/pricing?checkout=cancel`,
    allow_promotion_codes: true,
  });

  return NextResponse.json({ url: session.url });
}
