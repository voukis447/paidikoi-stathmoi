import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { rateLimit } from "@/lib/rate-limit";
import { getContactFromEmail, getResend } from "@/lib/resend";
import { DEMO_CENTRES } from "@/lib/demo-data";

const schema = z.object({
  centreId: z.string().min(1).max(80),
  centreName: z.string().min(1).max(120),
  centreEmail: z.string().email(),
  parentName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(5).max(30),
  message: z.string().trim().min(5).max(2000),
  allergies: z.string().trim().max(500).optional(),
  website: z.string().optional(), // honeypot
});

/** Block child names / identity — allergies alone are allowed in the optional field. */
const CHILD_HINT =
  /\b(παιδί|παιδιού|παιδιών|γιος|κόρη|αγόρι|κορίτσι|child|son|daughter|boy|girl)\b/i;

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  const limited = rateLimit(`contact:${ip}`, 5, 15 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }

  const data = parsed.data;

  // Honeypot filled => pretend success
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const allergyText = data.allergies?.trim() || "";
  if (
    CHILD_HINT.test(data.message) ||
    CHILD_HINT.test(data.parentName) ||
    (allergyText && CHILD_HINT.test(allergyText))
  ) {
    return NextResponse.json(
      {
        error:
          "Please do not include children's names in the message or allergies field.",
      },
      { status: 400 },
    );
  }

  // Optional ephemeral log (auto-expire via DB job / retention)
  const { hasSupabaseServiceConfig } = await import("@/lib/supabase/env");
  if (hasSupabaseServiceConfig()) {
    try {
      const { createServiceClient } = await import("@/lib/supabase/server");
      const supabase = createServiceClient();
      await supabase.from("contact_logs").insert({
        centre_id: data.centreId,
        parent_name: data.parentName,
        phone: data.phone,
        // Do not store message body long-term; keep truncated for abuse review only
        message_preview: data.message.slice(0, 120),
        expires_at: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000,
        ).toISOString(),
      });
    } catch (err) {
      console.error("contact log skipped", err);
    }
  }

  // Soft-fail without Resend: message is accepted (and optionally logged above).
  if (!process.env.RESEND_API_KEY) {
    console.info("[contact] RESEND_API_KEY unset — accepting without email", {
      centreId: data.centreId,
      demo: DEMO_CENTRES.some((c) => c.id === data.centreId),
    });
    return NextResponse.json({ ok: true, emailed: false });
  }

  try {
    const resend = getResend();
    const notify = process.env.CONTACT_NOTIFY_EMAIL?.trim();
    await resend.emails.send({
      from: getContactFromEmail(),
      to: data.centreEmail,
      ...(notify ? { bcc: notify } : {}),
      subject: `Νέο μήνυμα γονέα / Parent message — ${data.centreName}`,
      text: [
        `Centre: ${data.centreName}`,
        `Parent name: ${data.parentName}`,
        `Phone: ${data.phone}`,
        "",
        data.message,
        ...(allergyText
          ? ["", `Allergies / dietary notes (no child names): ${allergyText}`]
          : []),
        "",
        "—",
        "Sent via Παιδικοί Σταθμοί Κύπρου. Do not store child names; allergies are parent-provided notes only.",
      ].join("\n"),
    });
    return NextResponse.json({ ok: true, emailed: true });
  } catch (err) {
    console.error(err);
    // DB/log already attempted; treat email failure as soft so parents are not blocked.
    return NextResponse.json({ ok: true, emailed: false });
  }
}
