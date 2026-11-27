"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

export function DeleteAccountButton() {
  const t = useTranslations("panel");
  const locale = useLocale();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const expected = t("deleteConfirmWord");

  async function destroy() {
    if (confirm !== expected) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: confirm, locale }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Delete failed");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Delete failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-3xl border border-full/40 bg-full/5 p-5 sm:p-6">
      <h2 className="font-display text-xl font-bold text-full">
        {t("deleteAccount")}
      </h2>
      <p className="mt-2 text-sm">{t("deleteWarning")}</p>

      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="focus-ring mt-4 rounded-full border border-full px-4 py-2 text-sm font-bold text-full"
        >
          {t("deleteAccount")}
        </button>
      ) : (
        <div className="mt-4 space-y-3">
          <label className="block text-sm font-semibold">
            {t("deleteConfirmLabel")}
            <input
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setConfirm("");
              }}
              className="focus-ring rounded-full border border-card-border px-4 py-2 text-sm font-bold"
            >
              {t("deleteCancel")}
            </button>
            <button
              type="button"
              disabled={confirm !== expected || loading}
              onClick={destroy}
              className="focus-ring rounded-full bg-full px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
            >
              {t("deleteProceed")}
            </button>
          </div>
          {error && <p className="text-sm font-semibold text-full">{error}</p>}
        </div>
      )}
    </section>
  );
}
