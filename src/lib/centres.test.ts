import { describe, expect, it } from "vitest";
import { filterAndSortCentres } from "@/lib/centres";
import { isPubliclyVisible } from "@/lib/demo-data";
import type { Centre } from "@/types";

const FIXTURE_CENTRES: Centre[] = [
  {
    id: "c1",
    name: "Alpha",
    city: "nicosia",
    age_group_el: "1-3",
    age_group_en: "1-3",
    hours: "08:00-16:00",
    price_monthly: 300,
    free_spots: 4,
    phone: "+35722000001",
    email: "a@example.com",
    food_source: "cooked_on_site",
    subscription_status: "active",
    daily_menu: {
      breakfast: "",
      snack_morning: "",
      lunch: "",
      snack_afternoon: "",
      drinks: "",
    },
    weekly_menu: [],
  },
  {
    id: "c2",
    name: "Beta",
    city: "limassol",
    age_group_el: "2-5",
    age_group_en: "2-5",
    hours: "08:00-16:00",
    price_monthly: 250,
    free_spots: 0,
    phone: "+35725000002",
    email: "b@example.com",
    food_source: "catering",
    subscription_status: "active",
    daily_menu: {
      breakfast: "",
      snack_morning: "",
      lunch: "",
      snack_afternoon: "",
      drinks: "",
    },
    weekly_menu: [],
  },
  {
    id: "c3",
    name: "Gamma",
    city: "nicosia",
    age_group_el: "1-4",
    age_group_en: "1-4",
    hours: "07:30-17:00",
    price_monthly: 280,
    free_spots: 2,
    phone: "+35722000003",
    email: "c@example.com",
    food_source: "cooked_on_site",
    subscription_status: "trialing",
    daily_menu: {
      breakfast: "",
      snack_morning: "",
      lunch: "",
      snack_afternoon: "",
      drinks: "",
    },
    weekly_menu: [],
  },
];

describe("isPubliclyVisible", () => {
  it("allows active and trialing only", () => {
    expect(isPubliclyVisible("active")).toBe(true);
    expect(isPubliclyVisible("trialing")).toBe(true);
    expect(isPubliclyVisible("canceled")).toBe(false);
    expect(isPubliclyVisible("none")).toBe(false);
  });
});

describe("filterAndSortCentres", () => {
  it("filters by city and availability", () => {
    const result = filterAndSortCentres(
      FIXTURE_CENTRES,
      {
        city: "nicosia",
        ageQuery: "",
        onlyAvailable: true,
        sort: "price_asc",
      },
      "el",
    );
    expect(result.every((c) => c.city === "nicosia")).toBe(true);
    expect(result.every((c) => c.free_spots > 0)).toBe(true);
  });

  it("sorts by free spots descending", () => {
    const result = filterAndSortCentres(
      FIXTURE_CENTRES,
      {
        city: "all",
        ageQuery: "",
        onlyAvailable: false,
        sort: "spots_desc",
      },
      "el",
    );
    for (let i = 1; i < result.length; i += 1) {
      expect(result[i - 1].free_spots).toBeGreaterThanOrEqual(
        result[i].free_spots,
      );
    }
  });

  it("sorts cheapest first", () => {
    const result = filterAndSortCentres(
      FIXTURE_CENTRES,
      {
        city: "all",
        ageQuery: "",
        onlyAvailable: false,
        sort: "price_asc",
      },
      "el",
    );
    for (let i = 1; i < result.length; i += 1) {
      expect(result[i - 1].price_monthly).toBeLessThanOrEqual(
        result[i].price_monthly,
      );
    }
  });
});
