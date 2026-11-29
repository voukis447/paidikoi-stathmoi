import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const confirmation = String(body.confirmation || "");
  const locale = body.locale === "en" ? "en" : "el";
  const expected = locale === "en" ? "DELETE" : "ΔΙΑΓΡΑΦΗ";

  if (confirmation !== expected) {
    return NextResponse.json({ error: "confirmation_mismatch" }, { status: 400 });
  }

  const { hasSupabaseServiceConfig } = await import("@/lib/supabase/env");
  if (!hasSupabaseServiceConfig()) {
    return NextResponse.json(
      { error: "Account deletion requires Supabase configuration" },
      { status: 503 },
    );
  }

  const { createClient, createServiceClient } = await import(
    "@/lib/supabase/server"
  );
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const service = createServiceClient();
  const { data: centre } = await service
    .from("centres")
    .select("id, subscriptions(stripe_subscription_id, stripe_customer_id)")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!centre) {
    return NextResponse.json({ error: "centre_not_found" }, { status: 404 });
  }

  const sub = Array.isArray(centre.subscriptions)
    ? centre.subscriptions[0]
    : centre.subscriptions;

  if (process.env.STRIPE_SECRET_KEY && sub?.stripe_subscription_id) {
    try {
      const stripe = getStripe();
      await stripe.subscriptions.cancel(sub.stripe_subscription_id);
    } catch (err) {
      console.error("Stripe cancel failed", err);
      return NextResponse.json(
        { error: "stripe_cancel_failed" },
        { status: 502 },
      );
    }
  }

  // Cascade deletes menus/subscriptions via FK; also clean contact logs
  await service.from("contact_logs").delete().eq("centre_id", centre.id);
  await service.from("menus_daily").delete().eq("centre_id", centre.id);
  await service.from("menus_weekly").delete().eq("centre_id", centre.id);
  await service.from("subscriptions").delete().eq("centre_id", centre.id);
  await service.from("centres").delete().eq("id", centre.id);

  const { error: authError } = await service.auth.admin.deleteUser(user.id);
  if (authError) {
    console.error(authError);
    return NextResponse.json({ error: "auth_delete_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
