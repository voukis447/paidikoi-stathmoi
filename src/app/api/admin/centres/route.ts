import { NextRequest, NextResponse } from "next/server";
import { isOwnerAdmin } from "@/lib/admin";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const email = request.headers.get("x-admin-email");
  const password =
    request.headers.get("x-admin-secret") ||
    request.headers.get("x-admin-password");

  if (!isOwnerAdmin(email, password)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("centres")
      .select(
        "id, name, city, email, phone, free_spots, price_monthly, created_at, owner_id, subscriptions(status, plan_interval)",
      )
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      console.error("admin centres", error);
      return NextResponse.json({ error: "Could not load centres" }, { status: 500 });
    }

    const centres = (data ?? []).map((row) => {
      const sub = Array.isArray(row.subscriptions)
        ? row.subscriptions[0]
        : row.subscriptions;
      return {
        id: row.id,
        name: row.name,
        city: row.city,
        email: row.email,
        phone: row.phone,
        free_spots: row.free_spots,
        price_monthly: row.price_monthly,
        created_at: row.created_at,
        owner_id: row.owner_id,
        subscription_status: sub?.status || "none",
        plan_interval: sub?.plan_interval || null,
      };
    });

    return NextResponse.json({ centres });
  } catch (err) {
    console.error("admin centres", err);
    return NextResponse.json({ error: "Admin not configured" }, { status: 503 });
  }
}
