import { timingSafeEqual } from "node:crypto";

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function isOwnerAdmin(
  email: string | null | undefined,
  password: string | null | undefined,
) {
  const expectedEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const expectedPassword = (
    process.env.ADMIN_PASSWORD ||
    process.env.ADMIN_SECRET ||
    ""
  ).trim();

  if (!expectedEmail || !expectedPassword) return false;

  const providedEmail = String(email || "")
    .trim()
    .toLowerCase();
  const providedPassword = String(password || "").trim();

  return (
    safeEqual(providedEmail, expectedEmail) &&
    safeEqual(providedPassword, expectedPassword)
  );
}
