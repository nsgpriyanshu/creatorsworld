import { WEB_CARE_PLANS, WEB_DEVELOPMENT_PLANS } from "./pricing";

type PricingPlan =
  | (typeof WEB_DEVELOPMENT_PLANS)[number]
  | (typeof WEB_CARE_PLANS)[number];

export type PricingSearchResult = {
  category: "Web Development" | "Web Care";
  plan: PricingPlan;
  matchingValues: string[];
  targetId: string;
};

function getPlanSearchValues(
  plan: PricingPlan,
  inheritedFeatures: readonly string[] = [],
) {
  return [
    plan.name,
    plan.price,
    plan.usdEstimate,
    plan.description,
    ...plan.features,
    ...inheritedFeatures,
    ...("payment" in plan ? [plan.payment] : []),
    ...("limitations" in plan
      ? plan.limitations
      : ["Scope is defined with the custom quote."]),
    ...("optionalAddons" in plan ? plan.optionalAddons : []),
    ...("bestFor" in plan ? plan.bestFor : []),
    ...("notes" in plan ? plan.notes : []),
  ];
}

export function searchPricingPlans(query: string): PricingSearchResult[] {
  const searchTerm = query.trim().toLocaleLowerCase();
  if (!searchTerm) return [];

  const matches = (value: string) =>
    value.toLocaleLowerCase().includes(searchTerm);

  const developmentResults = WEB_DEVELOPMENT_PLANS.map((plan) => ({
    category: "Web Development" as const,
    plan,
    matchingValues: getPlanSearchValues(plan).filter(matches),
    targetId: `web-development-plan-${plan.id}`,
  })).filter((result) => result.matchingValues.length > 0);

  const careResults = WEB_CARE_PLANS.map((plan, index) => {
    const inheritedFeatures = WEB_CARE_PLANS.slice(0, index).flatMap(
      (includedPlan) =>
        includedPlan.features.filter(
          (feature) => !feature.startsWith("Everything included in "),
        ),
    );

    return {
      category: "Web Care" as const,
      plan,
      matchingValues: getPlanSearchValues(plan, inheritedFeatures).filter(
        matches,
      ),
      targetId: `web-care-plan-${plan.id}`,
    };
  }).filter((result) => result.matchingValues.length > 0);

  return [...developmentResults, ...careResults];
}
