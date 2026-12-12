import Link from "next/link";
import { ArrowUpRight, CircleHelp, UsersRound } from "lucide-react";
import { Badge } from "@repo/ui/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import type { DashboardRole } from "../../accounts/lib/account-schema";

type DashboardHomeProps = {
  name: string | null;
  role: DashboardRole;
};

export default function DashboardHome({ name, role }: DashboardHomeProps) {
  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              Welcome{name ? `, ${name}` : " back"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Here&apos;s your Creator&apos;s World workspace at a glance.
            </p>
          </div>
        </div>
        {role === "owner" && (
          <Link
            className="inline-flex h-10 items-center gap-2 rounded-4xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
            href="/dashboard/team"
          >
            <UsersRound aria-hidden="true" />
            Manage accounts
            <ArrowUpRight aria-hidden="true" />
          </Link>
        )}
      </section>

      <section
        aria-label="Workspace summary"
        className="grid gap-4 sm:grid-cols-2"
      >
        <Card className="border border-dashed border-border shadow-none">
          <CardHeader>
            <CardDescription>Team accounts</CardDescription>
            <CardTitle className="text-2xl">Account access</CardTitle>
            <CardAction>
              <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
                <UsersRound
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
              </span>
            </CardAction>
          </CardHeader>
          <CardFooter className="border-t border-dashed border-border pt-4 text-xs text-muted-foreground">
            {role === "owner"
              ? "Review and update account roles."
              : "Contact an Owner to update your access."}
          </CardFooter>
        </Card>

        <Card className="border border-dashed border-border shadow-none">
          <CardHeader>
            <CardDescription>Workspace status</CardDescription>
            <CardTitle className="text-2xl">Connected</CardTitle>
            <CardAction>
              <Badge variant="outline">Active</Badge>
            </CardAction>
          </CardHeader>
          <CardFooter className="border-t border-dashed border-border pt-4 text-xs text-muted-foreground">
            Your account is active and ready to use.
          </CardFooter>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)]">
        <Card className="border border-dashed border-border shadow-none">
          <CardHeader>
            <CardTitle>Workspace activity</CardTitle>
            <CardDescription>
              Updates and activity for your workspace will show up here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-6 text-center">
              <span className="mb-3 flex size-10 items-center justify-center rounded-full bg-background ring-1 ring-border">
                <CircleHelp
                  aria-hidden="true"
                  className="size-5 text-muted-foreground"
                />
              </span>
              <p className="text-sm font-medium">Nothing to show yet</p>
              <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                Activity will appear when there are workspace updates to share.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-dashed border-border shadow-none">
          <CardHeader>
            <CardTitle>Quick links</CardTitle>
            <CardDescription>Jump to a workspace task.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {role === "owner" ? (
              <Link
                className="inline-flex h-10 w-full items-center justify-between rounded-4xl border border-border bg-input/30 px-4 text-sm font-medium hover:bg-input/50"
                href="/dashboard/team"
              >
                Manage accounts
                <ArrowUpRight aria-hidden="true" />
              </Link>
            ) : (
              <p className="rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">
                Your Owner can help with account access and workspace setup.
              </p>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
