"use client";

import { FormEvent, useState } from "react";
import { useTranslations } from "next-intl";
import type { Centre } from "@/types";

interface Props {
  centre: Centre;
  onClose: () => void;
}

export function ContactForm({ centre, onClose }: Props) {
  const t = useTranslations("contact");
  const card = useTranslations("card");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error" | "limited">(
    "idle",
  );
  const [errorMsg, setErrorMsg] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    setStatus("sending");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          centreId: centre.id,
          centreName: centre.name,
          centreEmail: centre.email,
          parentName: formData.get("parentName"),
          phone: formData.get("phone"),
          message: formData.get("message"),
          allergies: formData.get("allergies") || "",
          website: formData.get("website"),
        }),
      });

      if (res.status === 429) {
        setStatus("limited");
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErrorMsg(data.error || "");
        setStatus("error");
        return;
      }

      setStatus("ok");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-title"
      onClick={onClose}
    >
      <div
        className="modal-panel max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-card-border bg-card p-5 shadow-xl sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 id="contact-title" className="font-display text-xl font-bold">
            {t("title", { name: centre.name })}
          </h2>
          <button
            type="button"
            className="focus-ring rounded-full px-3 py-1 text-sm font-bold text-muted hover:bg-accent-pink-soft"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          <a
            href={`tel:${centre.phone}`}
            className="btn-primary focus-ring inline-flex rounded-full px-4 py-2 text-sm"
          >
            {card("phone")}
          </a>
          <a
            href={`mailto:${centre.email}`}
            className="btn-secondary focus-ring inline-flex rounded-full px-4 py-2 text-sm"
          >
            {card("email")}
          </a>
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          {/* Honeypot */}
          <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
            <label>
              Website
              <input type="text" name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          <label className="block text-sm font-semibold">
            {t("parentName")}
            <input
              required
              name="parentName"
              maxLength={80}
              className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
            />
          </label>

          <label className="block text-sm font-semibold">
            {t("phone")}
            <input
              required
              name="phone"
              type="tel"
              maxLength={30}
              className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
            />
          </label>

          <label className="block text-sm font-semibold">
            {t("message")}
            <textarea
              required
              name="message"
              rows={4}
              maxLength={2000}
              className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
            />
          </label>

          <label className="block text-sm font-semibold">
            {t("allergies")}
            <textarea
              name="allergies"
              rows={2}
              maxLength={500}
              placeholder={t("allergiesPlaceholder")}
              className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
            />
          </label>

          <p className="rounded-xl border border-full/40 bg-full/10 px-3 py-2 text-sm font-medium">
            {t("warning")}
          </p>
          <p className="text-xs text-muted">{t("privacyNote")}</p>

          <button
            type="submit"
            disabled={status === "sending"}
            className="btn-primary focus-ring w-full rounded-full px-4 py-3 disabled:opacity-60"
          >
            {status === "sending" ? t("sending") : t("send")}
          </button>

          {status === "ok" && (
            <p className="text-sm font-semibold text-available">{t("success")}</p>
          )}
          {status === "limited" && (
            <p className="text-sm font-semibold text-full">{t("rateLimited")}</p>
          )}
          {status === "error" && (
            <p className="text-sm font-semibold text-full">
              {errorMsg || t("error")}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
