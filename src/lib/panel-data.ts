import { DEMO_CENTRES } from "@/lib/demo-data";
import type { Centre, PlanInterval, SubscriptionStatus } from "@/types";

export interface PanelPayload {
  centre: Centre;
  status: SubscriptionStatus;
  nextBillingDate: string | null;
  planInterval: PlanInterval | null;
  demo: boolean;
}

function useDemo(): boolean {
  return (
    process.env.USE_DEMO_DATA === "true" ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export async function getPanelData(): Promise<PanelPayload | null> {
  if (useDemo()) {
    const centre = DEMO_CENTRES[0];
    return {
      centre,
      status: "trialing",
      nextBillingDate: new Date(
        Date.now() + 14 * 24 * 60 * 60 * 1000,
      ).toISOString(),
      planInterval: "month",
      demo: true,
    };
  }

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: centreRow } = await supabase
    .from("centres")
    .select(
      `
      *,
      menus_daily (*),
      menus_weekly (*),
      subscriptions (*)
    `,
    )
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!centreRow) return null;

  const sub = Array.isArray(centreRow.subscriptions)
    ? centreRow.subscriptions[0]
    : centreRow.subscriptions;

  const daily = Array.isArray(centreRow.menus_daily)
    ? centreRow.menus_daily[0]
    : centreRow.menus_daily;

  const weekly = Array.isArray(centreRow.menus_weekly)
    ? centreRow.menus_weekly
    : [];

  const centre: Centre = {
    id: centreRow.id,
    name: centreRow.name,
    city: centreRow.city,
    age_group_el: centreRow.age_group_el,
    age_group_en: centreRow.age_group_en,
    hours: centreRow.hours,
    price_monthly: Number(centreRow.price_monthly),
    free_spots: Number(centreRow.free_spots),
    phone: centreRow.phone || "",
    email: centreRow.email,
    food_source: centreRow.food_source,
    subscription_status: (sub?.status || "none") as SubscriptionStatus,
    owner_id: centreRow.owner_id,
    daily_menu: {
      breakfast: daily?.breakfast || "",
      snack_morning: daily?.snack_morning || "",
      lunch: daily?.lunch || "",
      snack_afternoon: daily?.snack_afternoon || "",
      drinks: daily?.drinks || "",
    },
    weekly_menu: weekly.map(
      (d: {
        day: Centre["weekly_menu"][number]["day"];
        lunch: string;
        snack_afternoon: string;
      }) => ({
        day: d.day,
        lunch: d.lunch || "",
        snack_afternoon: d.snack_afternoon || "",
      }),
    ),
  };

  return {
    centre,
    status: (sub?.status || "none") as SubscriptionStatus,
    nextBillingDate: sub?.current_period_end || null,
    planInterval: (sub?.plan_interval || null) as PlanInterval | null,
    demo: false,
  };
}
