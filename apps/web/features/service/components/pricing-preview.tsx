import Link from "next/link";
import { ArrowRight, Sparkles, Tag } from "lucide-react";

import AnimationContainer from "../../../components/global/animation-container";
import Wrapper from "../../../components/global/wrapper";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import { WEB_DEVELOPMENT_PLANS } from "../data/pricing";

export default function PricingPreview() {
  return (
    <Wrapper className="relative w-full pt-24 pb-12 md:pt-24 md:pb-16">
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
                Pricing
              </span>
            </span>
          </Badge>
        </div>

        <AnimationContainer animation="fadeUp">
          <div className="border-b border-dashed border-border px-6 py-10 text-center">
            <h2 className="text-balance text-5xl font-semibold leading-tight tracking-tight md:text-6xl">
              Clear options for your next project
            </h2>
          </div>
          <div className="border-b border-dashed border-border px-6 py-8 text-center">
            <p className="mx-auto mt-3 max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg">
              Choose a starting point. We&apos;ll confirm the final scope and
              quote with you before work begins.
            </p>
          </div>
        </AnimationContainer>

        <div className="grid gap-4 p-4 sm:p-6 md:grid-cols-3 md:gap-6 md:p-8">
          {WEB_DEVELOPMENT_PLANS.map((plan, index) => (
            <AnimationContainer
              key={plan.id}
              animation="fadeUp"
              delay={0.1 + index * 0.08}
            >
              <article
                className={`flex h-full flex-col rounded-2xl border border-dashed p-4 transition-colors md:p-5 ${
                  plan.id === "pro"
                    ? "border-blue-500/40 bg-blue-500/5 dark:border-blue-400/30 dark:bg-blue-400/10"
                    : "border-border bg-background/70 hover:bg-muted/30"
                }`}
              >
                <div className="flex min-h-7 items-center justify-between gap-2">
                  <h3 className="text-base font-semibold md:text-lg">
                    {plan.name}
                  </h3>
                  {plan.id === "pro" && (
                    <Badge
                      variant="outline"
                      className="border-blue-500/30 bg-blue-500/5 text-[10px] text-blue-700 dark:border-blue-400/30 dark:bg-blue-400/10 dark:text-blue-300 md:text-xs"
                    >
                      <Sparkles aria-hidden="true" className="mr-1 size-3" />
                      Recommended
                    </Badge>
                  )}
                </div>

                <p className="mt-3 line-clamp-3 min-h-[3.75rem] text-xs leading-relaxed text-muted-foreground md:text-sm">
                  {plan.description}
                </p>

                <div className="mt-5 border-t border-dashed border-border pt-4">
                  <p className="text-xs text-muted-foreground">
                    Estimated project price
                  </p>
                  <p className="mt-1 text-lg font-semibold tracking-tight md:text-xl">
                    {plan.price}
                  </p>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-muted-foreground md:text-sm">
                  {plan.payment}
                </p>

                <div className="mt-auto pt-5">
                  <Button
                    nativeButton={false}
                    variant="outline"
                    className="w-full rounded-md border-border"
                    render={<Link href={`/contact?plan=${plan.id}`} />}
                  >
                    Discuss {plan.name}
                    <ArrowRight aria-hidden="true" className="ml-2 size-4" />
                  </Button>
                </div>
              </article>
            </AnimationContainer>
          ))}
        </div>

        <div className="border-t border-dashed border-border px-5 py-5 text-center sm:px-8">
          <Button
            nativeButton={false}
            size="lg"
            className="gap-2 rounded-md"
            render={<Link href="/service/pricing" />}
          >
            Detailed breakdown
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </section>
    </Wrapper>
  );
}
