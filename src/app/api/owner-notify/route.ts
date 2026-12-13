import { NextResponse } from "next/server";
import {
  getContactFromEmail,
  getOwnerNotifyEmail,
  getResend,
  notifyOwnerOfRegistration,
} from "@/lib/resend";

/**
 * Cross-app owner alert hub (Koutsodoulia / Xorafi can POST here).
 * Auth: x-owner-notify-secret or Authorization: Bearer <OWNER_NOTIFY_SECRET>
 */
export async function POST(request: Request) {
  const secret = process.env.OWNER_NOTIFY_SECRET?.trim();
  if (!secret) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const header =
    request.headers.get("x-owner-notify-secret")?.trim() ||
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim() ||
    "";
  if (header !== secret) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown> = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const app = String(body.app ?? "unknown").trim() || "unknown";
  const name = String(body.name ?? body.centreName ?? "").trim() || "—";
  const email = String(body.email ?? "").trim() || "—";
  const phone = String(body.phone ?? "").trim() || "—";
  const details = String(body.details ?? "").trim();
  const source = String(body.source ?? "signup").trim();

  if (app === "pediki" || app === "paidikoi") {
    await notifyOwnerOfRegistration({
      centreName: name,
      email,
      phone,
      source,
    });
    return NextResponse.json({ ok: true });
  }

  const to = getOwnerNotifyEmail();
  if (!to || !process.env.RESEND_API_KEY) {
    console.info("[owner-notify hub] missing to/resend — skip");
    return NextResponse.json({ ok: true, skipped: true });
  }

  const labels: Record<string, string> = {
    weteach: "WeTeach",
    koutsodoulia: "Κουτσοδούλια",
    xorafi: "Xorafi",
  };
  const label = labels[app] || app;

  try {
    const resend = getResend();
    await resend.emails.send({
      from: getContactFromEmail(),
      to,
      subject: `${label}: νέα εγγραφή — ${name}`,
      text: [
        `Νέα εγγραφή στο ${label}.`,
        "",
        `Όνομα: ${name}`,
        `Email: ${email}`,
        `Τηλέφωνο: ${phone}`,
        `Πηγή: ${source}`,
        details ? `Λεπτομέρειες:\n${details}` : null,
        "",
        "—",
        "Owner notify hub",
      ]
        .filter(Boolean)
        .join("\n"),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[owner-notify hub]", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
