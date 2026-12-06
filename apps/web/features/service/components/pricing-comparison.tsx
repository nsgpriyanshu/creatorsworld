"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Minus,
  Search,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import Link from "next/link";

import AnimationContainer from "../../../components/global/animation-container";
import Wrapper from "../../../components/global/wrapper";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import { searchPricingPlans } from "../data/pricing-search";
import { WEB_CARE_PLANS, WEB_DEVELOPMENT_PLANS } from "../data/pricing";

function ComparisonList({
  items,
  muted = false,
  query,
}: {
  items: readonly string[];
  muted?: boolean;
  query: string;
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
            {highlightText(item, query)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function highlightText(text: string, query: string) {
  const searchTerm = query.trim();
  if (!searchTerm) return text;

  const escapedTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.split(new RegExp(`(${escapedTerm})`, "gi")).map((part, index) =>
    part.toLocaleLowerCase() === searchTerm.toLocaleLowerCase() ? (
      <mark
        key={index}
        className="rounded-sm bg-primary/15 px-0.5 text-foreground"
      >
        {part}
      </mark>
    ) : (
      part
    ),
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
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchTerm = query.trim();
  const searchResults = searchPricingPlans(searchTerm);
  const searchDialogRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const matchedDevelopmentPlanIds = new Set(
    searchResults
      .filter(({ category }) => category === "Web Development")
      .map(({ plan }) => plan.id),
  );
  const matchedCarePlanIds = new Set(
    searchResults
      .filter(({ category }) => category === "Web Care")
      .map(({ plan }) => plan.id),
  );

  useEffect(() => {
    if (!searchOpen) return;

    const previousOverflow = document.body.style.overflow;
    const previouslyFocusedElement =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    document.body.style.overflow = "hidden";
    searchInputRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
      } else if (event.key === "Tab") {
        const focusableElements =
          searchDialogRef.current?.querySelectorAll<HTMLElement>(
            "input:not([disabled]), button:not([disabled])",
          );
        if (!focusableElements?.length) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        if (!firstElement || !lastElement) return;

        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocusedElement?.focus();
    };
  }, [searchOpen]);

  const showSearchResult = (targetId?: string) => {
    setSearchOpen(false);
    if (targetId) {
      requestAnimationFrame(() => {
        document.getElementById(targetId)?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      });
    }
  };

  return (
    <Wrapper className="relative flex w-full flex-col gap-36 pt-24 pb-12 md:gap-40 md:pt-24 md:pb-16">
      <div className="sticky top-20 z-40 -mb-28 flex h-12 w-full max-w-6xl shrink-0 self-center rounded-md border border-border/40 bg-background/50 px-3 shadow-sm backdrop-blur-xl md:-mb-32">
        <button
          type="button"
          aria-label="Search features, limitations, and add-ons"
          aria-haspopup="dialog"
          aria-expanded={searchOpen}
          aria-pressed={Boolean(searchTerm)}
          onClick={() => setSearchOpen(true)}
          className="inline-flex h-full max-w-full items-center gap-2.5 text-left text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          <Search aria-hidden="true" className="size-4 shrink-0" />
          <span className="truncate">
            Search features, limits &amp; add-ons
          </span>
        </button>
      </div>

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
                    id={`web-development-plan-${plan.id}`}
                    scope="col"
                    className={comparisonCellClass(plan.id)}
                  >
                    <div className="flex min-h-7 flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-foreground md:text-base">
                        {plan.name}
                      </span>
                      {matchedDevelopmentPlanIds.has(plan.id) && (
                        <Badge
                          variant="outline"
                          className="border-primary/30 bg-primary/5 text-[10px] text-primary"
                        >
                          Match
                        </Badge>
                      )}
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
                      {highlightText(plan.price, searchTerm)}
                    </p>
                    {plan.usdEstimate && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {highlightText(plan.usdEstimate, searchTerm)}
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
                    {highlightText(plan.payment, searchTerm)}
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
                    {highlightText(plan.description, searchTerm)}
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
                    <ComparisonList items={plan.features} query={searchTerm} />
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
                      <ComparisonList
                        items={plan.limitations}
                        muted
                        query={searchTerm}
                      />
                    ) : (
                      <p className="text-xs leading-relaxed text-muted-foreground md:text-sm">
                        {highlightText(
                          "Scope is defined with the custom quote.",
                          searchTerm,
                        )}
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
                    <ComparisonList
                      items={plan.optionalAddons}
                      query={searchTerm}
                    />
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
                      <ComparisonList items={plan.bestFor} query={searchTerm} />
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
                      <ComparisonList
                        items={plan.notes}
                        muted
                        query={searchTerm}
                      />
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
                    id={`web-care-plan-${plan.id}`}
                    scope="col"
                    className={comparisonCellClass(plan.id)}
                  >
                    <div className="flex min-h-7 flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-foreground md:text-base">
                        {plan.name}
                      </span>
                      {matchedCarePlanIds.has(plan.id) && (
                        <Badge
                          variant="outline"
                          className="border-primary/30 bg-primary/5 text-[10px] text-primary"
                        >
                          Match
                        </Badge>
                      )}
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
                      {highlightText(plan.price, searchTerm)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {highlightText(plan.usdEstimate, searchTerm)}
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
                    {highlightText(plan.description, searchTerm)}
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
                    <ComparisonList items={plan.features} query={searchTerm} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <AnimatePresence>
        {searchOpen && (
          <motion.div
            key="pricing-search-dialog"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setSearchOpen(false);
              }
            }}
            className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-background/70 px-4 pb-8 pt-[12vh] backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="pricing-search-title"
              ref={searchDialogRef}
              className="w-full max-w-xl overflow-hidden rounded-xl border border-border bg-background shadow-2xl"
            >
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  showSearchResult(searchResults[0]?.targetId);
                }}
              >
                <div className="flex items-center gap-3 border-b border-dashed border-border px-4">
                  <Search
                    aria-hidden="true"
                    className="size-5 shrink-0 text-muted-foreground"
                  />
                  <label
                    id="pricing-search-title"
                    htmlFor="pricing-search-input"
                    className="sr-only"
                  >
                    Search pricing plans and features
                  </label>
                  <input
                    ref={searchInputRef}
                    id="pricing-search-input"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search features or services..."
                    autoComplete="off"
                    className="h-14 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                  />
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    aria-label="Close pricing search"
                    className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X aria-hidden="true" className="size-4" />
                  </button>
                </div>
              </form>

              <div className="max-h-[55vh] overflow-y-auto p-3">
                {!searchTerm ? (
                  <p className="px-3 py-8 text-center text-sm text-muted-foreground">
                    Search features, add-ons, limitations, and plan details
                    across Web Development and Web Care.
                  </p>
                ) : searchResults.length ? (
                  <div className="space-y-1">
                    <p
                      aria-live="polite"
                      className="px-3 pb-2 text-xs text-muted-foreground"
                    >
                      {searchResults.length} matching{" "}
                      {searchResults.length === 1 ? "plan" : "plans"}
                    </p>
                    {searchResults.map((result) => (
                      <button
                        key={`${result.category}-${result.plan.id}`}
                        type="button"
                        onClick={() => showSearchResult(result.targetId)}
                        className="group flex w-full items-start justify-between gap-4 rounded-lg px-3 py-3 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-foreground">
                            {result.category} · {result.plan.name}
                          </span>
                          <span className="mt-1 block line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                            {result.matchingValues.slice(0, 2).join(" · ")}
                            {result.matchingValues.length > 2
                              ? ` · +${result.matchingValues.length - 2} more`
                              : ""}
                          </span>
                        </span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                      </button>
                    ))}
                  </div>
                ) : (
                  <p
                    aria-live="polite"
                    className="px-3 py-8 text-center text-sm text-muted-foreground"
                  >
                    No matching plans or features found. Try a broader search.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-dashed border-border px-4 py-3">
                <span className="text-xs text-muted-foreground">
                  Enter to view · Esc to close
                </span>
                <button
                  type="button"
                  disabled={!searchResults.length}
                  onClick={() => showSearchResult(searchResults[0]?.targetId)}
                  className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  View matches
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Wrapper>
  );
}
