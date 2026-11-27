"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CentreCard } from "@/components/CentreCard";
import { CentreFilters } from "@/components/CentreFilters";
import { filterAndSortCentres } from "@/lib/centres";
import type { Centre, CentreFilters as Filters } from "@/types";

export function CentreDirectory({ centres }: { centres: Centre[] }) {
  const t = useTranslations("home");
  const locale = useLocale() as "el" | "en";
  const [filters, setFilters] = useState<Filters>({
    city: "all",
    ageQuery: "",
    onlyAvailable: false,
    sort: "price_asc",
  });

  const visible = useMemo(
    () => filterAndSortCentres(centres, filters, locale),
    [centres, filters, locale],
  );

  return (
    <div className="space-y-6">
      <CentreFilters value={filters} onChange={setFilters} />
      <p className="text-sm font-semibold text-muted">
        {t("results", { count: visible.length })}
      </p>
      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-card-border bg-card/60 px-4 py-10 text-center text-muted">
          {t("noResults")}
        </p>
      ) : (
        <div className="grid gap-4">
          {visible.map((centre, index) => (
            <CentreCard key={centre.id} centre={centre} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
