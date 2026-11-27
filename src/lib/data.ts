import { DEMO_CENTRES, getPublicCentres } from "@/lib/demo-data";
import type { Centre, DailyMenu, WeeklyDayMenu } from "@/types";

function useDemo(): boolean {
  return (
    process.env.USE_DEMO_DATA === "true" ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function mapCentreRow(row: Record<string, unknown>): Centre {
  const daily = (row.menus_daily as Record<string, unknown>[] | undefined)?.[0];
  const weekly =
    (row.menus_weekly as Record<string, unknown>[] | undefined) || [];

  return {
    id: String(row.id),
    name: String(row.name),
    city: row.city as Centre["city"],
    age_group_el: String(row.age_group_el),
    age_group_en: String(row.age_group_en),
    hours: String(row.hours),
    price_monthly: Number(row.price_monthly),
    free_spots: Number(row.free_spots),
    phone: String(row.phone),
    email: String(row.email),
    food_source: row.food_source as Centre["food_source"],
    subscription_status: (row.subscription_status ||
      "none") as Centre["subscription_status"],
    owner_id: row.owner_id ? String(row.owner_id) : undefined,
    daily_menu: daily
      ? {
          breakfast: String(daily.breakfast || ""),
          snack_morning: String(daily.snack_morning || ""),
          lunch: String(daily.lunch || ""),
          snack_afternoon: String(daily.snack_afternoon || ""),
          drinks: String(daily.drinks || ""),
        }
      : emptyDaily(),
    weekly_menu: weekly.map((d) => ({
      day: d.day as WeeklyDayMenu["day"],
      lunch: String(d.lunch || ""),
      snack_afternoon: String(d.snack_afternoon || ""),
    })),
  };
}

function emptyDaily(): DailyMenu {
  return {
    breakfast: "",
    snack_morning: "",
    lunch: "",
    snack_afternoon: "",
    drinks: "",
  };
}

export async function fetchPublicCentres(): Promise<Centre[]> {
  if (useDemo()) {
    return getPublicCentres(DEMO_CENTRES);
  }

  try {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("centres")
      .select(
        `
        *,
        menus_daily (*),
        menus_weekly (*),
        subscriptions (status)
      `,
      )
      .in("subscriptions.status", ["active", "trialing"]);

    if (error || !data) {
      console.error("Supabase centres fetch failed, using demo:", error);
      return getPublicCentres(DEMO_CENTRES);
    }

    return data.map((row) => {
      const sub = Array.isArray(row.subscriptions)
        ? row.subscriptions[0]
        : row.subscriptions;
      return mapCentreRow({
        ...row,
        subscription_status: sub?.status || "none",
      });
    });
  } catch (err) {
    console.error(err);
    return getPublicCentres(DEMO_CENTRES);
  }
}

export async function fetchCentreById(id: string): Promise<Centre | null> {
  if (useDemo()) {
    return DEMO_CENTRES.find((c) => c.id === id) || null;
  }

  try {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("centres")
      .select(
        `
        *,
        menus_daily (*),
        menus_weekly (*),
        subscriptions (status)
      `,
      )
      .eq("id", id)
      .maybeSingle();

    if (error || !data) return null;
    const sub = Array.isArray(data.subscriptions)
      ? data.subscriptions[0]
      : data.subscriptions;
    return mapCentreRow({
      ...data,
      subscription_status: sub?.status || "none",
    });
  } catch {
    return DEMO_CENTRES.find((c) => c.id === id) || null;
  }
}
