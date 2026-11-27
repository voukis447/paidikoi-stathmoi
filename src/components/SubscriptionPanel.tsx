"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { DeleteAccountButton } from "@/components/DeleteAccountButton";
import type { SubscriptionStatus } from "@/types";

interface Props {
  status: SubscriptionStatus;
  nextBillingDate: string | null;
  planInterval: "month" | "year" | null;
}

export function SubscriptionPanel({
  status,
  nextBillingDate,
  planInterval,
}: Props) {
  const t = useTranslations("panel");
  const locale = useLocale();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const visible = status === "active" || status === "trialing";

  async function openPortal() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/stripe/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Portal unavailable");
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("Portal unavailable");
    } finally {
      setLoading(false);
    }
  }

  const formattedDate = nextBillingDate
    ? new Intl.DateTimeFormat(locale === "el" ? "el-CY" : "en-GB", {
        dateStyle: "long",
        timeZone: "Asia/Nicosia",
      }).format(new Date(nextBillingDate))
    : "—";

  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-card-border bg-card p-5 sm:p-6">
        <h2 className="font-display text-xl font-bold">{t("subscription")}</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="font-semibold text-muted">{t("subStatus")}</dt>
            <dd className="font-bold">{t(`status.${status}`)}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="font-semibold text-muted">{t("nextBilling")}</dt>
            <dd className="font-bold">{formattedDate}</dd>
          </div>
          {planInterval && (
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="font-semibold text-muted">Plan</dt>
              <dd className="font-bold">
                {planInterval === "year" ? "Yearly" : "Monthly"}
              </dd>
            </div>
          )}
        </dl>

        {!visible && (
          <p className="mt-4 rounded-xl bg-warning/15 px-3 py-2 text-sm font-medium">
            {t("notVisible")}
          </p>
        )}

        <button
          type="button"
          onClick={openPortal}
          disabled={loading}
          className="btn-primary focus-ring mt-5 rounded-full px-5 py-2.5 disabled:opacity-60"
        >
          {t("manageBilling")}
        </button>
        {error && (
          <p className="mt-2 text-sm font-semibold text-full">{error}</p>
        )}
      </section>

      <DeleteAccountButton />
    </div>
  );
}
