import { Resend } from "resend";

export function getResend(): Resend {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    throw new Error("Missing RESEND_API_KEY");
  }
  return new Resend(key);
}

export function getContactFromEmail(): string {
  return process.env.CONTACT_FROM_EMAIL || "onboarding@resend.dev";
}

export function getOwnerNotifyEmail(): string {
  return (
    process.env.CONTACT_NOTIFY_EMAIL?.trim() ||
    process.env.ADMIN_EMAIL?.trim() ||
    ""
  );
}

/** Soft-fail email to owner for every new centre registration. */
export async function notifyOwnerOfRegistration(opts: {
  centreName?: string | null;
  email?: string | null;
  phone?: string | null;
  source?: string | null;
}): Promise<{ ok: boolean; skipped?: boolean }> {
  if (!process.env.RESEND_API_KEY) {
    console.info("[owner-notify] RESEND_API_KEY unset — skipping");
    return { ok: false, skipped: true };
  }
  const to = getOwnerNotifyEmail();
  if (!to) {
    console.info("[owner-notify] no CONTACT_NOTIFY_EMAIL / ADMIN_EMAIL — skip");
    return { ok: false, skipped: true };
  }

  const centre = opts.centreName?.trim() || "Νέος σταθμός";
  const email = opts.email?.trim() || "—";
  const phone = opts.phone?.trim() || "—";
  const source = opts.source?.trim() || "register";

  try {
    const resend = getResend();
    await resend.emails.send({
      from: getContactFromEmail(),
      to,
      subject: `Pediki: νέα εγγραφή σταθμού — ${centre}`,
      text: [
        "Νέα εγγραφή παιδικού σταθμού.",
        "",
        `Όνομα σταθμού: ${centre}`,
        `Email: ${email}`,
        `Τηλέφωνο: ${phone}`,
        `Πηγή: ${source}`,
        "",
        "Admin: https://pedikistathmi.org/el/admin",
        "—",
        "Παιδικοί Σταθμοί Κύπρου",
      ].join("\n"),
    });
    return { ok: true };
  } catch (err) {
    console.error("[owner-notify] send failed", err);
    return { ok: false };
  }
}

type PaymentEmailKind = "checkout_started" | "payment_success";

/**
 * Soft-fail email for subscription checkout / successful payment.
 * Skips quietly when Resend is unset or recipient missing.
 */
export async function sendSubscriptionEmail(opts: {
  to?: string | null;
  centreName?: string | null;
  kind: PaymentEmailKind;
  amountLabel?: string | null;
  planInterval?: string | null;
}): Promise<{ ok: boolean; skipped?: boolean }> {
  if (!process.env.RESEND_API_KEY) {
    console.info("[billing-email] RESEND_API_KEY unset — skipping");
    return { ok: false, skipped: true };
  }
  const to = opts.to?.trim();
  if (!to) {
    console.info("[billing-email] missing recipient — skipping");
    return { ok: false, skipped: true };
  }

  const centre = opts.centreName?.trim() || "ο σταθμός σας";
  const plan =
    opts.planInterval === "year"
      ? "ετήσια"
      : opts.planInterval === "month"
        ? "μηνιαία"
        : "";
  const amount = opts.amountLabel?.trim();

  const isPayment = opts.kind === "payment_success";
  const subject = isPayment
    ? `Επιτυχής πληρωμή — ${centre}`
    : `Η συνδρομή ξεκίνησε — ${centre}`;
  const text = isPayment
    ? [
        `Γεια σας,`,
        ``,
        `Η πληρωμή για τον σταθμό «${centre}» ολοκληρώθηκε με επιτυχία.`,
        plan ? `Πλάνο: ${plan} συνδρομή.` : null,
        amount ? `Ποσό: ${amount}.` : null,
        ``,
        `Μπορείτε να διαχειριστείτε τη συνδρομή από το panel:`,
        `https://pedikistathmi.org/el/panel/subscription`,
        ``,
        `Παιδικοί Σταθμοί Κύπρου`,
      ]
        .filter(Boolean)
        .join("\n")
    : [
        `Γεια σας,`,
        ``,
        `Η συνδρομή για τον σταθμό «${centre}» ενεργοποιήθηκε.`,
        plan ? `Πλάνο: ${plan} συνδρομή.` : null,
        `Αν υπάρχει δοκιμαστική περίοδος, η χρέωση ξεκινά μετά το τέλος της.`,
        ``,
        `Panel: https://pedikistathmi.org/el/panel/subscription`,
        ``,
        `Παιδικοί Σταθμοί Κύπρου`,
      ]
        .filter(Boolean)
        .join("\n");

  try {
    const resend = getResend();
    const notify = process.env.CONTACT_NOTIFY_EMAIL?.trim();
    await resend.emails.send({
      from: getContactFromEmail(),
      to,
      ...(notify ? { bcc: notify } : {}),
      subject,
      text,
    });
    return { ok: true };
  } catch (err) {
    console.error("[billing-email] send failed", err);
    return { ok: false };
  }
}
