import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

async function upsertSubscriptionFromStripe(
  subscription: Stripe.Subscription,
) {
  const { createServiceClient } = await import("@/lib/supabase/server");
  const supabase = createServiceClient();

  const centreId =
    subscription.metadata.centre_id ||
    (await findCentreIdByCustomer(String(subscription.customer)));

  if (!centreId) {
    console.error("No centre for subscription", subscription.id);
    return;
  }

  const item = subscription.items.data[0];
  const interval = item?.price?.recurring?.interval === "year" ? "year" : "month";
  const periodEnd = item?.current_period_end
    ? new Date(item.current_period_end * 1000).toISOString()
    : subscription.trial_end
      ? new Date(subscription.trial_end * 1000).toISOString()
      : null;

  await supabase.from("subscriptions").upsert(
    {
      centre_id: centreId,
      stripe_customer_id: String(subscription.customer),
      stripe_subscription_id: subscription.id,
      status: subscription.status,
      plan_interval: interval,
      current_period_end: periodEnd,
      cancel_at_period_end: subscription.cancel_at_period_end,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "centre_id" },
  );
}

async function findCentreIdByCustomer(customerId: string) {
  const { createServiceClient } = await import("@/lib/supabase/server");
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("subscriptions")
    .select("centre_id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();
  return data?.centre_id as string | undefined;
}

export async function POST(request: NextRequest) {
  const stripe = getStripe();
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: "misconfigured" }, { status: 400 });
  }

  const rawBody = await request.text();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "invalid_signature" }, { status: 400 });
  }

  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      await upsertSubscriptionFromStripe(subscription);
      break;
    }
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.subscription) {
        const subscription = await stripe.subscriptions.retrieve(
          String(session.subscription),
        );
        if (session.metadata?.centre_id) {
          subscription.metadata.centre_id = session.metadata.centre_id;
        }
        await upsertSubscriptionFromStripe(subscription);
      }
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
