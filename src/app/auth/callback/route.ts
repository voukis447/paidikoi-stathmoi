import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  getSupabaseAnonKey,
  getSupabaseUrl,
} from "@/lib/supabase/env";
import { notifyOwnerOfRegistration } from "@/lib/resend";

function safeNextPath(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return "/el/panel";
  }
  return next;
}

async function ensureCentreForUser(opts: {
  supabase: SupabaseClient;
  userId: string;
  email: string;
  centreName?: string | null;
}): Promise<"created" | "existing"> {
  const { data: existing } = await opts.supabase
    .from("centres")
    .select("id")
    .eq("owner_id", opts.userId)
    .maybeSingle();

  if (existing) return "existing";

  const name =
    (opts.centreName && opts.centreName.trim()) ||
    opts.email.split("@")[0] ||
    "New centre";

  await opts.supabase.from("centres").insert({
    owner_id: opts.userId,
    name,
    city: "nicosia",
    age_group_el: "6 μηνών - 5 ετών",
    age_group_en: "6 months - 5 years",
    hours: "08:00 - 16:00",
    price_monthly: 300,
    free_spots: 0,
    phone: "",
    email: opts.email,
    food_source: "cooked_on_site",
  });
  return "created";
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const next = safeNextPath(url.searchParams.get("next"));
  const centreName = url.searchParams.get("centreName");
  const errorDescription = url.searchParams.get("error_description");

  const origin = process.env.NEXT_PUBLIC_APP_URL || url.origin;
  const loginFallback = new URL("/el/login", origin);

  if (errorDescription) {
    loginFallback.searchParams.set("error", errorDescription);
    return NextResponse.redirect(loginFallback);
  }

  if (!code) {
    loginFallback.searchParams.set("error", "missing_code");
    return NextResponse.redirect(loginFallback);
  }

  const supabaseUrl = getSupabaseUrl();
  const supabaseAnonKey = getSupabaseAnonKey();
  if (!supabaseUrl || !supabaseAnonKey) {
    loginFallback.searchParams.set("error", "supabase_not_configured");
    return NextResponse.redirect(loginFallback);
  }

  let redirectResponse = NextResponse.redirect(new URL(next, origin));

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          redirectResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    loginFallback.searchParams.set(
      "error",
      error?.message || "oauth_exchange_failed",
    );
    return NextResponse.redirect(loginFallback);
  }

  const email = data.user.email || "";
  const created = await ensureCentreForUser({
    supabase,
    userId: data.user.id,
    email,
    centreName,
  });

  if (created === "created") {
    void notifyOwnerOfRegistration({
      centreName:
        (centreName && centreName.trim()) ||
        email.split("@")[0] ||
        "New centre",
      email,
      source: "google_oauth",
    }).catch((err) => console.error("[auth/callback] owner-notify", err));
  }

  return redirectResponse;
}
