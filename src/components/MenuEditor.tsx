"use client";

import { FormEvent, useState } from "react";
import { useTranslations } from "next-intl";
import { createClient, hasSupabaseConfig } from "@/lib/supabase/client";
import type { Centre } from "@/types";

const DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
] as const;

export function MenuEditor({ centre }: { centre: Centre }) {
  const t = useTranslations("panel");
  const food = useTranslations("food");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!hasSupabaseConfig()) {
      setMessage("Demo mode — connect Supabase to persist menus.");
      return;
    }

    const form = new FormData(e.currentTarget);
    setSaving(true);
    setMessage("");

    try {
      const supabase = createClient();

      const { error: dailyError } = await supabase.from("menus_daily").upsert(
        {
          centre_id: centre.id,
          breakfast: form.get("breakfast"),
          snack_morning: form.get("snack_morning"),
          lunch: form.get("lunch"),
          snack_afternoon: form.get("snack_afternoon"),
          drinks: form.get("drinks"),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "centre_id" },
      );
      if (dailyError) throw dailyError;

      for (const day of DAYS) {
        const { error } = await supabase.from("menus_weekly").upsert(
          {
            centre_id: centre.id,
            day,
            lunch: form.get(`${day}_lunch`),
            snack_afternoon: form.get(`${day}_snack`),
            updated_at: new Date().toISOString(),
          },
          { onConflict: "centre_id,day" },
        );
        if (error) throw error;
      }

      setMessage(t("saved"));
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const weeklyMap = Object.fromEntries(
    centre.weekly_menu.map((d) => [d.day, d]),
  );

  return (
    <form onSubmit={save} className="space-y-6">
      <section className="rounded-3xl border border-card-border bg-card p-5 sm:p-6">
        <h2 className="font-display text-xl font-bold">{food("today")}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(
            [
              ["breakfast", food("breakfast"), centre.daily_menu.breakfast],
              [
                "snack_morning",
                food("snackMorning"),
                centre.daily_menu.snack_morning,
              ],
              ["lunch", food("lunch"), centre.daily_menu.lunch],
              [
                "snack_afternoon",
                food("snackAfternoon"),
                centre.daily_menu.snack_afternoon,
              ],
              ["drinks", food("drinks"), centre.daily_menu.drinks],
            ] as const
          ).map(([name, label, value]) => (
            <label key={name} className="text-sm font-semibold">
              {label}
              <input
                name={name}
                defaultValue={value}
                className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
              />
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-card-border bg-card p-5 sm:p-6">
        <h2 className="font-display text-xl font-bold">{food("week")}</h2>
        <div className="mt-4 space-y-4">
          {DAYS.map((day) => (
            <div
              key={day}
              className="rounded-2xl bg-accent-pink-soft/50 p-4 dark:bg-accent-pink-soft"
            >
              <p className="font-bold">{food(`days.${day}`)}</p>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <label className="text-sm font-semibold">
                  {food("lunch")}
                  <input
                    name={`${day}_lunch`}
                    defaultValue={weeklyMap[day]?.lunch || ""}
                    className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
                  />
                </label>
                <label className="text-sm font-semibold">
                  {food("snackAfternoon")}
                  <input
                    name={`${day}_snack`}
                    defaultValue={weeklyMap[day]?.snack_afternoon || ""}
                    className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      </section>

      <button
        type="submit"
        disabled={saving}
        className="btn-primary focus-ring rounded-full px-5 py-2.5 disabled:opacity-60"
      >
        {t("save")}
      </button>
      {message && <p className="text-sm font-semibold">{message}</p>}
    </form>
  );
}
