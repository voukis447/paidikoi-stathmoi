import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { notifyOwnerOfRegistration } from "@/lib/resend";

/**
 * Authenticated owner-alert after a centre signs up.
 * Soft-fails email; always returns ok so registration UX is never blocked.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown> = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const centreName = String(body.centreName ?? body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const source = String(body.source ?? "register").trim();

  // Prefer session user when present (email/password or OAuth).
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user?.email && !email) {
      // keep body email if provided
    }
    await notifyOwnerOfRegistration({
      centreName:
        centreName ||
        String(user?.user_metadata?.centre_name || "").trim() ||
        "Νέος σταθμός",
      email: email || user?.email || "",
      phone,
      source,
    });
  } catch (err) {
    console.error("[notify/registration]", err);
    // Still try with body-only payload
    await notifyOwnerOfRegistration({
      centreName: centreName || "Νέος σταθμός",
      email,
      phone,
      source,
    });
  }

  return NextResponse.json({ ok: true });
}
