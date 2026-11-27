import type { Centre, CentreFilters, City } from "@/types";
import { getPublicCentres } from "@/lib/demo-data";

export function filterAndSortCentres(
  centres: Centre[],
  filters: CentreFilters,
  locale: "el" | "en" = "el",
): Centre[] {
  let result = getPublicCentres(centres);

  if (filters.city !== "all") {
    result = result.filter((c) => c.city === filters.city);
  }

  if (filters.onlyAvailable) {
    result = result.filter((c) => c.free_spots > 0);
  }

  const q = filters.ageQuery.trim().toLowerCase();
  if (q) {
    result = result.filter((c) => {
      const age = locale === "el" ? c.age_group_el : c.age_group_en;
      return age.toLowerCase().includes(q);
    });
  }

  result = [...result].sort((a, b) => {
    if (filters.sort === "price_asc") {
      return a.price_monthly - b.price_monthly;
    }
    return b.free_spots - a.free_spots;
  });

  return result;
}

export function parseCityParam(value: string | null): City | "all" {
  const cities: Array<City | "all"> = [
    "all",
    "nicosia",
    "limassol",
    "larnaca",
    "paphos",
    "paralimni",
    "ayia_napa",
  ];
  if (value && cities.includes(value as City | "all")) {
    return value as City | "all";
  }
  return "all";
}
