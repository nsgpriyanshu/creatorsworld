import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  SparklesIcon,
} from "lucide-react";
import GradientASCII from "@repo/ui/components/ui/gradient-ascii";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import { ThemeToggle } from "../../../components/global/theme-toggle";

export function WelcomePage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-4 py-10 text-foreground sm:px-6 md:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-25"
      >
        <div className="h-full w-full bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:64px_64px]" />
      </div>

      <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      <section className="mx-auto mt-10 w-full max-w-6xl overflow-hidden rounded-md border border-border sm:mt-8">
        <div className="flex justify-center border-b border-dashed border-border p-4">
          <Badge
            className="group relative overflow-hidden border-border bg-background/70 px-3 py-1 text-xs backdrop-blur-md md:px-4 md:py-1.5 md:text-sm"
            variant="outline"
          >
            <span className="pointer-events-none absolute inset-0 translate-x-[-120%] bg-linear-to-r from-transparent via-muted/40 to-transparent transition-transform duration-700 group-hover:translate-x-[120%]" />
            <span className="relative flex items-center gap-2">
              <SparklesIcon className="size-4 text-muted-foreground transition-transform duration-300 group-hover:rotate-12" />
              <span className="bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
                Creator&apos;s World
              </span>
            </span>
          </Badge>
        </div>

        <div className="grid md:grid-cols-2">
          {/* Left: ASCII panel */}
          <div className="relative flex min-h-[400px] items-center justify-center overflow-hidden border-b border-dashed border-border md:min-h-[600px] md:border-b-0 md:border-r">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-80"
            >
              <GradientASCII
                className="h-full w-full"
                colors={["#9f1239", "#f43f5e", "#fda4af", "#fff1f2"]}
                shape="horizon"
                characters=" =+xX0S8#@"
                cellSize={18}
                density={0.65}
                speed={0.5}
                mouseInteraction={false}
                clickEffect="none"
              />
            </div>
            <div className="relative z-10 flex flex-col items-center gap-5 px-5 py-12 text-center">
              <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                Creator&apos;s World
              </h2>
              <ul
                aria-label="Build, manage, and ship"
                className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2"
              >
                {["Build", "Manage", "Ship"].map((label, index) => (
                  <li key={label} className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-muted-foreground">
                      0{index + 1}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
                      {label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: content */}
          <div className="flex flex-col">
            {/* Title + description together, tight spacing */}
            <div className="flex flex-col gap-3 border-b border-dashed border-border px-6 py-8 text-left sm:px-8 sm:py-10">
              <h1 className="text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Dashboard
              </h1>
              <p className="max-w-xl text-base leading-7 text-muted-foreground md:text-lg">
                A home for creators and brands to connect, collaborate, and
                manage their business together.
              </p>
            </div>

            {/* Buttons centered in the remaining space of the card */}
            <div className="flex flex-1 items-center justify-center px-6 py-8 sm:px-8 sm:py-10">
              <div className="flex w-full max-w-sm flex-col gap-4">
                <Button
                  className="w-full justify-between rounded-4xl"
                  nativeButton={false}
                  render={<Link href="/sign-up" />}
                  size="lg"
                >
                  Sign up
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </Button>
                <Button
                  className="w-full justify-between rounded-4xl"
                  nativeButton={false}
                  render={<Link href="/sign-in" />}
                  size="lg"
                  variant="outline"
                >
                  Sign in
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Button>

                <div className="mt-4 flex items-center justify-center gap-2 border-t border-dashed border-border pt-5 text-sm text-muted-foreground">
                  <BadgeCheck aria-hidden="true" className="size-4 shrink-0" />A
                  place for creators world&apos;s members!
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
