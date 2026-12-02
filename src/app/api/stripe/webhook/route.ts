import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { sendSubscriptionEmail } from "@/lib/resend";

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
    return null;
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

  return { centreId, interval };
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

async function loadCentre(centreId: string) {
  const { createServiceClient } = await import("@/lib/supabase/server");
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("centres")
    .select("id, name, email")
    .eq("id", centreId)
    .maybeSingle();
  return data as { id: string; name: string; email: string } | null;
}

function formatMoney(amount: number | null | undefined, currency?: string | null) {
  if (amount == null) return null;
  const cur = (currency || "eur").toUpperCase();
  return `${(amount / 100).toFixed(2)} ${cur}`;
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
      let centreId = session.metadata?.centre_id;
      let interval = session.metadata?.plan_interval || null;

      if (session.subscription) {
        const subscription = await stripe.subscriptions.retrieve(
          String(session.subscription),
        );
        if (centreId) {
          subscription.metadata.centre_id = centreId;
        }
        const upserted = await upsertSubscriptionFromStripe(subscription);
        centreId = centreId || upserted?.centreId;
        interval = interval || upserted?.interval || null;
      }

      if (centreId) {
        const centre = await loadCentre(centreId);
        const to =
          session.customer_details?.email ||
          session.customer_email ||
          centre?.email;
        await sendSubscriptionEmail({
          to,
          centreName: centre?.name,
          kind: "checkout_started",
          planInterval: interval,
        });
      }
      break;
    }
    case "invoice.paid": {
      const invoice = event.data.object as Stripe.Invoice;
      // Skip $0 trial invoices if any — still notify on real charges
      if ((invoice.amount_paid ?? 0) <= 0) break;

      const customerId =
        typeof invoice.customer === "string"
          ? invoice.customer
          : invoice.customer?.id;
      const centreId = customerId
        ? await findCentreIdByCustomer(customerId)
        : undefined;
      const centre = centreId ? await loadCentre(centreId) : null;
      const to = invoice.customer_email || centre?.email;
      const line = invoice.lines?.data?.[0] as
        | { price?: { recurring?: { interval?: string } | null } | null }
        | undefined;
      const interval = line?.price?.recurring?.interval || null;

      await sendSubscriptionEmail({
        to,
        centreName: centre?.name,
        kind: "payment_success",
        amountLabel: formatMoney(invoice.amount_paid, invoice.currency),
        planInterval: interval,
      });
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
