"use client";

import { FormEvent, useState } from "react";
import { useLocale } from "next-intl";

type CentreRow = {
  id: string;
  name: string;
  city: string;
  email: string | null;
  phone: string | null;
  free_spots: number | null;
  price_monthly: number | null;
  subscription_status: string | null;
  created_at: string | null;
};

export default function AdminPage() {
  const locale = useLocale();
  const isEl = locale === "el";
  const [email, setEmail] = useState("antonisv@akc.ac.cy");
  const [password, setPassword] = useState("");
  const [centres, setCentres] = useState<CentreRow[]>([]);
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function load(nextEmail: string, nextPassword: string) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/centres", {
        headers: {
          Accept: "application/json",
          "x-admin-email": nextEmail,
          "x-admin-secret": nextPassword,
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          res.status === 401
            ? isEl
              ? "Λάθος email ή κωδικός."
              : "Wrong email or password."
            : data.error || "Failed",
        );
      }
      setCentres(data.centres ?? []);
      setUnlocked(true);
    } catch (err) {
      setUnlocked(false);
      setCentres([]);
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await load(email.trim(), password);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#1d3f58]">
          {isEl ? "Admin παιδικών σταθμών" : "Nursery admin"}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {isEl
            ? "Δες όλους τους σταθμούς με τον λογαριασμό σου."
            : "Review all centres with your owner account."}
        </p>
      </div>

      {unlocked ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">
              {centres.length} {isEl ? "σταθμοί" : "centres"}
            </p>
            <button
              type="button"
              onClick={() => {
                setUnlocked(false);
                setCentres([]);
                setPassword("");
              }}
              className="rounded-full border border-card-border px-3 py-1.5 text-sm font-semibold"
            >
              {isEl ? "Αποσύνδεση" : "Sign out"}
            </button>
          </div>
          {centres.length === 0 ? (
            <p className="rounded-2xl border border-card-border bg-card p-6 text-sm text-muted">
              {isEl ? "Δεν υπάρχουν σταθμοί ακόμα." : "No centres yet."}
            </p>
          ) : (
            <ul className="space-y-3">
              {centres.map((centre) => (
                <li
                  key={centre.id}
                  className="rounded-2xl border border-card-border bg-card p-4"
                >
                  <p className="font-semibold">{centre.name}</p>
                  <p className="mt-1 text-xs text-muted">
                    {centre.city} · {centre.subscription_status || "—"} ·{" "}
                    {centre.price_monthly != null ? `€${centre.price_monthly}` : "—"}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {centre.email || "—"} · {centre.phone || "—"} ·{" "}
                    {isEl ? "θέσεις" : "spots"}: {centre.free_spots ?? 0}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={() => load(email, password)}
            disabled={loading}
            className="btn-primary rounded-full px-4 py-2 text-sm disabled:opacity-60"
          >
            {loading ? (isEl ? "Φόρτωση…" : "Loading…") : isEl ? "Ανανέωση" : "Refresh"}
          </button>
        </div>
      ) : (
        <form
          method="post"
          autoComplete="on"
          onSubmit={onSubmit}
          className="mx-auto w-full max-w-md space-y-4 rounded-3xl border border-card-border bg-card p-6 shadow-[var(--shadow)]"
        >
          <label className="block text-sm font-semibold">
            Email
            <input
              name="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
            />
          </label>
          <label className="block text-sm font-semibold">
            {isEl ? "Κωδικός" : "Password"}
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary focus-ring w-full rounded-full px-4 py-3 disabled:opacity-60"
          >
            {loading ? (isEl ? "Σύνδεση…" : "Signing in…") : isEl ? "Είσοδος" : "Sign in"}
          </button>
          {error ? <p className="text-sm font-semibold text-full">{error}</p> : null}
        </form>
      )}
    </div>
  );
}
