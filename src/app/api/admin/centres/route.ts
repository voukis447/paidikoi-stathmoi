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
        "id, name, city, email, phone, free_spots, price_monthly, subscription_status, created_at, owner_id",
      )
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      console.error("admin centres", error);
      return NextResponse.json({ error: "Could not load centres" }, { status: 500 });
    }

    return NextResponse.json({ centres: data ?? [] });
  } catch (err) {
    console.error("admin centres", err);
    return NextResponse.json({ error: "Admin not configured" }, { status: 503 });
  }
}
