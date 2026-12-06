import { describe, expect, it } from "vitest";

import { searchPricingPlans } from "../features/service/data/pricing-search";

describe("pricing plan search", () => {
  it("searches feature and limitation details case-insensitively", () => {
    const results = searchPricingPlans("API INTEGRATIONS");

    expect(results).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          category: "Web Development",
          plan: expect.objectContaining({ id: "base" }),
          matchingValues: expect.arrayContaining(["No API integrations"]),
        }),
        expect.objectContaining({
          category: "Web Development",
          plan: expect.objectContaining({ id: "pro" }),
          matchingValues: expect.arrayContaining(["API integrations"]),
        }),
      ]),
    );
  });

  it("includes inherited care-plan features in search results", () => {
    const results = searchPricingPlans("uptime monitoring");
    const careResults = results.filter(
      ({ category }) => category === "Web Care",
    );

    expect(careResults).toHaveLength(3);
    expect(
      careResults.every(({ matchingValues }) =>
        matchingValues.includes("Automated website uptime monitoring"),
      ),
    ).toBe(true);
  });

  it("returns no matches for a blank query", () => {
    expect(searchPricingPlans("  ")).toEqual([]);
  });
});
