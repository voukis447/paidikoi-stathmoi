"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { Centre } from "@/types";

interface Props {
  centre: Centre;
  onClose: () => void;
}

export function FoodModal({ centre, onClose }: Props) {
  const t = useTranslations("food");
  const [tab, setTab] = useState<"today" | "week">("today");

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="food-title"
      onClick={onClose}
    >
      <div
        className="modal-panel max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-card-border bg-card p-5 shadow-xl sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 id="food-title" className="font-display text-xl font-bold">
              {t("title", { name: centre.name })}
            </h2>
            <p className="mt-1 text-sm font-semibold text-muted">
              {centre.food_source === "cooked_on_site"
                ? t("cookedOnSite")
                : t("catering")}
            </p>
          </div>
          <button
            type="button"
            className="focus-ring rounded-full px-3 py-1 text-sm font-bold text-muted hover:bg-accent-blue-soft"
            onClick={onClose}
          >
            {t("close")}
          </button>
        </div>

        <div className="mb-4 inline-flex rounded-full border border-card-border p-1">
          <button
            type="button"
            className={`rounded-full px-4 py-1.5 text-sm font-bold ${
              tab === "today"
                ? "bg-accent-blue text-accent-blue-deep"
                : "text-muted"
            }`}
            onClick={() => setTab("today")}
          >
            {t("today")}
          </button>
          <button
            type="button"
            className={`rounded-full px-4 py-1.5 text-sm font-bold ${
              tab === "week"
                ? "bg-accent-pink text-accent-pink-deep"
                : "text-muted"
            }`}
            onClick={() => setTab("week")}
          >
            {t("week")}
          </button>
        </div>

        {tab === "today" ? (
          <dl className="space-y-3 text-sm">
            {(
              [
                ["breakfast", centre.daily_menu.breakfast],
                ["snackMorning", centre.daily_menu.snack_morning],
                ["lunch", centre.daily_menu.lunch],
                ["snackAfternoon", centre.daily_menu.snack_afternoon],
                ["drinks", centre.daily_menu.drinks],
              ] as const
            ).map(([key, value]) => (
              <div
                key={key}
                className="rounded-2xl bg-accent-blue-soft/60 px-4 py-3 dark:bg-accent-blue-soft"
              >
                <dt className="font-bold">{t(key)}</dt>
                <dd className="mt-1 text-foreground/90">{value || "—"}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <div className="space-y-3 text-sm">
            {centre.weekly_menu.map((day) => (
              <div
                key={day.day}
                className="rounded-2xl bg-accent-pink-soft/70 px-4 py-3 dark:bg-accent-pink-soft"
              >
                <p className="font-bold">{t(`days.${day.day}`)}</p>
                <p className="mt-1">
                  <span className="font-semibold">{t("lunch")}:</span>{" "}
                  {day.lunch || "—"}
                </p>
                <p>
                  <span className="font-semibold">{t("snackAfternoon")}:</span>{" "}
                  {day.snack_afternoon || "—"}
                </p>
              </div>
            ))}
          </div>
        )}

        <p className="mt-5 rounded-xl border border-dashed border-warning/50 bg-warning/10 px-3 py-2 text-sm text-foreground">
          {t("allergyNote")}
        </p>
      </div>
    </div>
  );
}
