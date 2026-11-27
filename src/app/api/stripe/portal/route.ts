import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";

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

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const locale = body.locale === "en" ? "en" : "el";
  const origin = request.nextUrl.origin;

  const { data: centre } = await supabase
    .from("centres")
    .select("id, subscriptions(stripe_customer_id)")
    .eq("owner_id", user.id)
    .maybeSingle();

  const sub = Array.isArray(centre?.subscriptions)
    ? centre?.subscriptions[0]
    : centre?.subscriptions;

  const customerId = sub?.stripe_customer_id as string | undefined;
  if (!customerId) {
    return NextResponse.json(
      { error: "No Stripe customer yet. Start a subscription first." },
      { status: 400 },
    );
  }

  const stripe = getStripe();
  const portal = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${origin}/${locale}/panel/subscription`,
  });

  return NextResponse.json({ url: portal.url });
}
