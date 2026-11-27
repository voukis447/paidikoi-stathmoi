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
