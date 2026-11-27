"use client";

import { useTranslations } from "next-intl";
import { CITIES } from "@/lib/cities";
import type { CentreFilters as Filters, City, SortOption } from "@/types";

interface Props {
  value: Filters;
  onChange: (next: Filters) => void;
}

export function CentreFilters({ value, onChange }: Props) {
  const t = useTranslations("filters");
  const cities = useTranslations("cities");

  return (
    <section className="fade-in rounded-2xl border border-card-border bg-card/80 p-4 shadow-[var(--shadow)] sm:p-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          {t("city")}
          <select
            className="focus-ring rounded-xl border border-input-border bg-input-bg px-3 py-2.5 font-medium"
            value={value.city}
            onChange={(e) =>
              onChange({
                ...value,
                city: e.target.value as City | "all",
              })
            }
          >
            <option value="all">{t("allCities")}</option>
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {cities(city)}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          {t("ageGroup")}
          <input
            type="search"
            className="focus-ring rounded-xl border border-input-border bg-input-bg px-3 py-2.5 font-medium"
            placeholder={t("agePlaceholder")}
            value={value.ageQuery}
            onChange={(e) => onChange({ ...value, ageQuery: e.target.value })}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          {t("sort")}
          <select
            className="focus-ring rounded-xl border border-input-border bg-input-bg px-3 py-2.5 font-medium"
            value={value.sort}
            onChange={(e) =>
              onChange({ ...value, sort: e.target.value as SortOption })
            }
          >
            <option value="price_asc">{t("sortPrice")}</option>
            <option value="spots_desc">{t("sortSpots")}</option>
          </select>
        </label>

        <label className="mt-auto flex items-center gap-3 rounded-xl border border-input-border bg-input-bg px-3 py-2.5 text-sm font-semibold">
          <input
            type="checkbox"
            className="size-4 accent-[var(--accent-blue)]"
            checked={value.onlyAvailable}
            onChange={(e) =>
              onChange({ ...value, onlyAvailable: e.target.checked })
            }
          />
          {t("onlyAvailable")}
        </label>
      </div>
    </section>
  );
}
