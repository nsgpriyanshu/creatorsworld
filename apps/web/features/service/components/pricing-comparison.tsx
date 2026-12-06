import { ArrowRight, Check, Minus, Sparkles, Tag } from "lucide-react";
import Link from "next/link";

import AnimationContainer from "../../../components/global/animation-container";
import Wrapper from "../../../components/global/wrapper";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import { WEB_CARE_PLANS, WEB_DEVELOPMENT_PLANS } from "../data/pricing";

function ComparisonList({
  items,
  muted = false,
}: {
  items: readonly string[];
  muted?: boolean;
}) {
  return (
    <ul className="space-y-2 text-xs leading-relaxed md:text-sm">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2">
          {muted ? (
            <Minus
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            />
          ) : (
            <Check
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-foreground"
            />
          )}
          <span className={muted ? "text-muted-foreground" : "text-foreground"}>
            {item}
          </span>
        </li>
      ))}
    </ul>
  );
}

function comparisonCellClass(planId: string) {
  return `border-l border-dashed p-4 ${
    planId === "pro"
      ? "border-blue-500/30 bg-blue-500/5 dark:border-blue-400/30 dark:bg-blue-400/10"
      : "border-border"
  }`;
}

export default function PricingComparison() {
  return (
    <Wrapper className="relative flex w-full flex-col gap-36 pt-24 pb-12 md:gap-40 md:pt-24 md:pb-16">
      <section className="mx-auto w-full max-w-6xl overflow-hidden rounded-md border border-border">
        <div className="flex justify-center border-b border-dashed border-border p-4">
          <Badge
            variant="outline"
            className="group relative overflow-hidden border-border bg-background/70 px-3 py-1 text-xs backdrop-blur-md md:px-4 md:py-1.5 md:text-sm"
          >
            <span className="pointer-events-none absolute inset-0 translate-x-[-120%] bg-linear-to-r from-transparent via-muted/40 to-transparent transition-transform duration-700 group-hover:translate-x-[120%]" />
            <span className="flex items-center gap-2">
              <Tag
                aria-hidden="true"
                className="size-4 text-muted-foreground transition-transform duration-300 group-hover:rotate-12"
              />
              <span className="bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
                Web Development
              </span>
            </span>
          </Badge>
        </div>

        <AnimationContainer animation="fadeUp">
          <div className="border-b border-dashed border-border px-6 py-10 text-center">
            <h1 className="text-balance text-5xl font-semibold leading-tight tracking-tight md:text-6xl">
              Web Development Plans
            </h1>
          </div>
          <div className="border-b border-dashed border-border px-6 py-8 text-center">
            <p className="mx-auto max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg">
              Compare the scope and pricing for each plan. We&apos;ll confirm
              your requirements and final quote before work begins.
            </p>
          </div>
        </AnimationContainer>

        <div
          className="overflow-x-auto"
          tabIndex={0}
          aria-label="Scrollable web development plan comparison"
        >
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <caption className="sr-only">
              Comparison of Base, Pro, and Pro Max web development plans
            </caption>
            <colgroup>
              <col className="w-40" />
              <col />
              <col />
              <col />
            </colgroup>
            <thead>
              <tr className="border-b border-dashed border-border">
                <th
                  scope="col"
                  className="p-4 font-medium text-muted-foreground"
                >
                  Plan
                </th>
                {WEB_DEVELOPMENT_PLANS.map((plan) => (
                  <th
                    key={plan.id}
                    scope="col"
                    className={comparisonCellClass(plan.id)}
                  >
                    <div className="flex min-h-7 flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-foreground md:text-base">
                        {plan.name}
                      </span>
                      {plan.id === "pro" && (
                        <Badge
                          variant="outline"
                          className="border-blue-500/30 bg-blue-500/5 text-[10px] text-blue-700 dark:border-blue-400/30 dark:bg-blue-400/10 dark:text-blue-300"
                        >
                          <Sparkles
                            aria-hidden="true"
                            className="mr-1 size-3"
                          />
                          Recommended
                        </Badge>
                      )}
                    </div>
                    <Button
                      nativeButton={false}
                      size="sm"
                      variant="outline"
                      className={`mt-3 rounded-md ${
                        plan.id === "pro"
                          ? "border-blue-500/40 bg-blue-500/5 dark:border-blue-400/30 dark:bg-blue-400/10"
                          : "border-border"
                      }`}
                      render={<Link href={`/contact?plan=${plan.id}`} />}
                    >
                      Discuss plan
                      <ArrowRight
                        aria-hidden="true"
                        className="ml-1.5 size-3.5"
                      />
                    </Button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-dashed border-border">
                <th
                  scope="row"
                  className="p-4 font-medium text-muted-foreground"
                >
                  Estimated price
                </th>
                {WEB_DEVELOPMENT_PLANS.map((plan) => (
                  <td key={plan.id} className={comparisonCellClass(plan.id)}>
                    <p className="font-semibold text-foreground">
                      {plan.price}
                    </p>
                    {plan.usdEstimate && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {plan.usdEstimate}
                      </p>
                    )}
                  </td>
                ))}
              </tr>

              <tr className="border-b border-dashed border-border">
                <th
                  scope="row"
                  className="p-4 font-medium text-muted-foreground"
                >
                  Payment
                </th>
                {WEB_DEVELOPMENT_PLANS.map((plan) => (
                  <td
                    key={plan.id}
                    className={`${comparisonCellClass(plan.id)} text-xs leading-relaxed text-muted-foreground md:text-sm`}
                  >
                    {plan.payment}
                  </td>
                ))}
              </tr>

              <tr className="border-b border-dashed border-border">
                <th
                  scope="row"
                  className="p-4 font-medium text-muted-foreground"
                >
                  Overview
                </th>
                {WEB_DEVELOPMENT_PLANS.map((plan) => (
                  <td
                    key={plan.id}
                    className={`${comparisonCellClass(plan.id)} text-xs leading-relaxed text-muted-foreground md:text-sm`}
                  >
                    {plan.description}
                  </td>
                ))}
              </tr>

              <tr className="border-b border-dashed border-border">
                <th
                  scope="row"
                  className="p-4 font-medium text-muted-foreground"
                >
                  Included features
                </th>
                {WEB_DEVELOPMENT_PLANS.map((plan) => (
                  <td key={plan.id} className={comparisonCellClass(plan.id)}>
                    <ComparisonList items={plan.features} />
                  </td>
                ))}
              </tr>

              <tr className="border-b border-dashed border-border">
                <th
                  scope="row"
                  className="p-4 font-medium text-muted-foreground"
                >
                  Limitations
                </th>
                {WEB_DEVELOPMENT_PLANS.map((plan) => (
                  <td key={plan.id} className={comparisonCellClass(plan.id)}>
                    {"limitations" in plan ? (
                      <ComparisonList items={plan.limitations} muted />
                    ) : (
                      <p className="text-xs leading-relaxed text-muted-foreground md:text-sm">
                        Scope is defined with the custom quote.
                      </p>
                    )}
                  </td>
                ))}
              </tr>

              <tr className="border-b border-dashed border-border">
                <th
                  scope="row"
                  className="p-4 font-medium text-muted-foreground"
                >
                  Optional add-ons
                </th>
                {WEB_DEVELOPMENT_PLANS.map((plan) => (
                  <td key={plan.id} className={comparisonCellClass(plan.id)}>
                    <ComparisonList items={plan.optionalAddons} />
                  </td>
                ))}
              </tr>

              <tr className="border-b border-dashed border-border">
                <th
                  scope="row"
                  className="p-4 font-medium text-muted-foreground"
                >
                  Best for
                </th>
                {WEB_DEVELOPMENT_PLANS.map((plan) => (
                  <td key={plan.id} className={comparisonCellClass(plan.id)}>
                    {"bestFor" in plan && (
                      <ComparisonList items={plan.bestFor} />
                    )}
                  </td>
                ))}
              </tr>

              <tr className="border-b border-dashed border-border">
                <th
                  scope="row"
                  className="p-4 font-medium text-muted-foreground"
                >
                  Notes
                </th>
                {WEB_DEVELOPMENT_PLANS.map((plan) => (
                  <td key={plan.id} className={comparisonCellClass(plan.id)}>
                    {"notes" in plan && (
                      <ComparisonList items={plan.notes} muted />
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl overflow-hidden rounded-md border border-border">
        <div className="flex justify-center border-b border-dashed border-border p-4">
          <Badge
            variant="outline"
            className="group relative overflow-hidden border-border bg-background/70 px-3 py-1 text-xs backdrop-blur-md md:px-4 md:py-1.5 md:text-sm"
          >
            <span className="pointer-events-none absolute inset-0 translate-x-[-120%] bg-linear-to-r from-transparent via-muted/40 to-transparent transition-transform duration-700 group-hover:translate-x-[120%]" />
            <span className="flex items-center gap-2">
              <Tag
                aria-hidden="true"
                className="size-4 text-muted-foreground transition-transform duration-300 group-hover:rotate-12"
              />
              <span className="bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
                Web care
              </span>
            </span>
          </Badge>
        </div>

        <AnimationContainer animation="fadeUp">
          <div className="border-b border-dashed border-border px-6 py-10 text-center">
            <h2 className="text-balance text-5xl font-semibold leading-tight tracking-tight md:text-6xl">
              Web Care Plans
            </h2>
          </div>
          <div className="border-b border-dashed border-border px-6 py-8 text-center">
            <p className="mx-auto max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg">
              Ongoing monitoring and maintenance to keep your website reliable,
              secure, and up to date.
            </p>
          </div>
        </AnimationContainer>

        <div
          className="overflow-x-auto"
          tabIndex={0}
          aria-label="Scrollable web care plan comparison"
        >
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <caption className="sr-only">
              Comparison of Base, Pro, and Pro Max web care plans
            </caption>
            <colgroup>
              <col className="w-40" />
              <col />
              <col />
              <col />
            </colgroup>
            <thead>
              <tr className="border-b border-dashed border-border">
                <th
                  scope="col"
                  className="p-4 font-medium text-muted-foreground"
                >
                  Plan
                </th>
                {WEB_CARE_PLANS.map((plan) => (
                  <th
                    key={plan.id}
                    scope="col"
                    className={comparisonCellClass(plan.id)}
                  >
                    <div className="flex min-h-7 flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-foreground md:text-base">
                        {plan.name}
                      </span>
                      {"recommended" in plan && plan.recommended && (
                        <Badge
                          variant="outline"
                          className="border-blue-500/30 bg-blue-500/5 text-[10px] text-blue-700 dark:border-blue-400/30 dark:bg-blue-400/10 dark:text-blue-300"
                        >
                          <Sparkles
                            aria-hidden="true"
                            className="mr-1 size-3"
                          />
                          Recommended
                        </Badge>
                      )}
                    </div>
                    <Button
                      nativeButton={false}
                      size="sm"
                      variant="outline"
                      className={`mt-3 rounded-md ${
                        plan.id === "pro"
                          ? "border-blue-500/40 bg-blue-500/5 dark:border-blue-400/30 dark:bg-blue-400/10"
                          : "border-border"
                      }`}
                      render={
                        <Link href={`/contact?plan=web-care-${plan.id}`} />
                      }
                    >
                      Discuss plan
                      <ArrowRight
                        aria-hidden="true"
                        className="ml-1.5 size-3.5"
                      />
                    </Button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-dashed border-border">
                <th
                  scope="row"
                  className="p-4 font-medium text-muted-foreground"
                >
                  Monthly price
                </th>
                {WEB_CARE_PLANS.map((plan) => (
                  <td key={plan.id} className={comparisonCellClass(plan.id)}>
                    <p className="font-semibold text-foreground">
                      {plan.price}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {plan.usdEstimate}
                    </p>
                  </td>
                ))}
              </tr>
              <tr className="border-b border-dashed border-border">
                <th
                  scope="row"
                  className="p-4 font-medium text-muted-foreground"
                >
                  Overview
                </th>
                {WEB_CARE_PLANS.map((plan) => (
                  <td
                    key={plan.id}
                    className={`${comparisonCellClass(plan.id)} text-xs leading-relaxed text-muted-foreground md:text-sm`}
                  >
                    {plan.description}
                  </td>
                ))}
              </tr>
              <tr>
                <th
                  scope="row"
                  className="p-4 font-medium text-muted-foreground"
                >
                  Included features
                </th>
                {WEB_CARE_PLANS.map((plan) => (
                  <td key={plan.id} className={comparisonCellClass(plan.id)}>
                    <ComparisonList items={plan.features} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </Wrapper>
  );
}
