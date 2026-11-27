"use client";

import { FormEvent, useState } from "react";
import { useTranslations } from "next-intl";
import { CITIES } from "@/lib/cities";
import { createClient, hasSupabaseConfig } from "@/lib/supabase/client";
import type { Centre } from "@/types";

export function ProfileEditor({ centre }: { centre: Centre }) {
  const t = useTranslations("panel");
  const cities = useTranslations("cities");
  const [spots, setSpots] = useState(centre.free_spots);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!hasSupabaseConfig()) {
      setMessage("Demo mode — connect Supabase to persist changes.");
      return;
    }

    const form = new FormData(e.currentTarget);
    setSaving(true);
    setMessage("");

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("centres")
        .update({
          name: form.get("name"),
          city: form.get("city"),
          price_monthly: Number(form.get("price")),
          free_spots: spots,
          age_group_el: form.get("ageEl"),
          age_group_en: form.get("ageEn"),
          hours: form.get("hours"),
          phone: form.get("phone"),
          email: form.get("email"),
          food_source: form.get("foodSource"),
          updated_at: new Date().toISOString(),
        })
        .eq("id", centre.id);

      if (error) throw error;
      setMessage(t("saved"));
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4 rounded-3xl border border-card-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold">{t("profile")}</h2>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">{t("spots")}</span>
          <button
            type="button"
            className="focus-ring rounded-full border border-card-border px-3 py-1 font-bold"
            onClick={() => setSpots((s) => Math.max(0, s - 1))}
          >
            {t("decrease")}
          </button>
          <span className="min-w-8 text-center text-lg font-bold">{spots}</span>
          <button
            type="button"
            className="focus-ring rounded-full border border-card-border px-3 py-1 font-bold"
            onClick={() => setSpots((s) => s + 1)}
          >
            {t("increase")}
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          {t("name")}
          <input
            name="name"
            defaultValue={centre.name}
            required
            className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
          />
        </label>
        <label className="text-sm font-semibold">
          {t("city")}
          <select
            name="city"
            defaultValue={centre.city}
            className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
          >
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {cities(city)}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          {t("price")}
          <input
            name="price"
            type="number"
            min={0}
            step="1"
            defaultValue={centre.price_monthly}
            required
            className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
          />
        </label>
        <label className="text-sm font-semibold">
          {t("hours")}
          <input
            name="hours"
            defaultValue={centre.hours}
            required
            className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
          />
        </label>
        <label className="text-sm font-semibold">
          {t("ageEl")}
          <input
            name="ageEl"
            defaultValue={centre.age_group_el}
            required
            className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
          />
        </label>
        <label className="text-sm font-semibold">
          {t("ageEn")}
          <input
            name="ageEn"
            defaultValue={centre.age_group_en}
            required
            className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
          />
        </label>
        <label className="text-sm font-semibold">
          {t("phone")}
          <input
            name="phone"
            defaultValue={centre.phone}
            className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
          />
        </label>
        <label className="text-sm font-semibold">
          {t("email")}
          <input
            name="email"
            type="email"
            defaultValue={centre.email}
            required
            className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
          />
        </label>
        <label className="text-sm font-semibold sm:col-span-2">
          {t("foodSource")}
          <select
            name="foodSource"
            defaultValue={centre.food_source}
            className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
          >
            <option value="cooked_on_site">{t("cookedOnSite")}</option>
            <option value="catering">{t("catering")}</option>
          </select>
        </label>
      </div>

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
