import { describe, expect, it } from "vitest";
import { filterAndSortCentres } from "@/lib/centres";
import { DEMO_CENTRES, isPubliclyVisible } from "@/lib/demo-data";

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
      DEMO_CENTRES,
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
      DEMO_CENTRES,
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
      DEMO_CENTRES,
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
