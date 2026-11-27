"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";

export function PricingActions({
  interval,
  label,
}: {
  interval: "month" | "year";
  label: string;
}) {
  const locale = useLocale();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function startCheckout() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interval, locale }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          window.location.href = `/${locale}/login`;
          return;
        }
        setError(data.error || "Checkout unavailable");
        return;
      }
      if (data.url) {
        window.location.href = data.url;
      }
    } catch {
      setError("Checkout unavailable");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-6 space-y-2">
      <button
        type="button"
        onClick={startCheckout}
        disabled={loading}
        className="btn-primary focus-ring w-full rounded-full px-4 py-3 disabled:opacity-60"
      >
        {loading ? "…" : label}
      </button>
      <p className="text-xs text-muted">
        <Link href="/login" className="underline">
          Login
        </Link>{" "}
        required before checkout.
      </p>
      {error && <p className="text-sm font-semibold text-full">{error}</p>}
    </div>
  );
}
