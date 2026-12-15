import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  ExternalLink,
  FileText,
  Inbox,
  IndianRupee,
  ShoppingBag,
  UsersRound,
} from "lucide-react";
import { Badge } from "@repo/ui/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { AccountRoleBadge } from "../../accounts/components/account-role-badge";
import type { DashboardRole } from "../../accounts/lib/account-schema";
import { WEB_APP_URL } from "../data/company-modules";
import type { CompanyOverviewData } from "../lib/company-schema";
import { formatInr } from "../lib/formatters";
import { AccountsSummaryCard } from "./accounts-summary-card";
import { ClientsBillingSection } from "./clients-billing-section";
import { ContentManager } from "./content-manager";
import { LeadsInbox } from "./leads-inbox";
import { OrdersManager } from "./orders-manager";

type DashboardHomeProps = {
  name: string | null;
  role: DashboardRole;
  data: CompanyOverviewData;
};

export default function DashboardHome({
  name,
  role,
  data,
}: DashboardHomeProps) {
  const { kpis } = data;

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <AccountRoleBadge role={role} />
            <Badge variant="outline">Company control center</Badge>
          </div>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              Welcome{name ? `, ${name}` : " back"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage orders, leads, client operations, content, and team access
              for Creator&apos;s World.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            className="inline-flex h-10 items-center gap-2 rounded-4xl border border-border bg-input/30 px-4 text-sm font-medium transition-colors hover:bg-input/50"
            href={WEB_APP_URL}
            rel="noreferrer"
            target="_blank"
          >
            Open live site
            <ExternalLink aria-hidden="true" className="size-4" />
          </a>
          {role === "owner" && (
            <Link
              className="inline-flex h-10 items-center gap-2 rounded-4xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
              href="/dashboard/team"
            >
              <UsersRound aria-hidden="true" className="size-4" />
              Manage accounts
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          )}
        </div>
      </section>

      {!data.serviceRoleConfigured && (
        <section
          aria-label="Configuration notice"
          className="flex items-start gap-3 rounded-2xl border border-dashed border-amber-600/40 bg-amber-600/5 p-4 text-sm"
        >
          <AlertTriangle
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400"
          />
          <div className="space-y-1 text-xs leading-5">
            <p className="font-medium text-foreground">
              Service-role key required for company operations
            </p>
            <p className="text-muted-foreground">
              Add{" "}
              <code className="font-mono text-foreground">
                SUPABASE_SERVICE_ROLE_KEY
              </code>{" "}
              to your dashboard environment to load and manage{" "}
              <code className="font-mono text-foreground">product_orders</code>,{" "}
              <code className="font-mono text-foreground">
                contact_submissions
              </code>
              , and <code className="font-mono text-foreground">blogs</code>.
            </p>
          </div>
        </section>
      )}

      <section
        aria-label="Company KPIs"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <Card className="border border-dashed border-border shadow-none">
          <CardHeader>
            <CardDescription>Verified revenue</CardDescription>
            <CardTitle className="font-mono text-2xl">
              {formatInr(kpis.verifiedRevenueInr)}
            </CardTitle>
            <CardAction>
              <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
                <IndianRupee
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
              </span>
            </CardAction>
          </CardHeader>
          <CardFooter className="border-t border-dashed border-border pt-4 text-xs text-muted-foreground">
            {kpis.paidOrders} paid {kpis.paidOrders === 1 ? "order" : "orders"}{" "}
            · {formatInr(kpis.pendingReviewAmountInr)} in review
          </CardFooter>
        </Card>

        <Card className="border border-dashed border-border shadow-none">
          <CardHeader>
            <CardDescription>Pending order reviews</CardDescription>
            <CardTitle className="font-mono text-2xl">
              {kpis.pendingReviewOrders}
            </CardTitle>
            <CardAction>
              {kpis.pendingReviewOrders > 0 ? (
                <Badge
                  className="border-amber-600/30 bg-amber-600/10 text-amber-700 dark:text-amber-300"
                  variant="outline"
                >
                  Action needed
                </Badge>
              ) : (
                <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
                  <ShoppingBag
                    aria-hidden="true"
                    className="size-4 text-muted-foreground"
                  />
                </span>
              )}
            </CardAction>
          </CardHeader>
          <CardFooter className="border-t border-dashed border-border pt-4 text-xs text-muted-foreground">
            {kpis.totalOrders} total storefront{" "}
            {kpis.totalOrders === 1 ? "order" : "orders"}
          </CardFooter>
        </Card>

        <Card className="border border-dashed border-border shadow-none">
          <CardHeader>
            <CardDescription>New leads</CardDescription>
            <CardTitle className="font-mono text-2xl">
              {kpis.newLeads}
            </CardTitle>
            <CardAction>
              <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
                <Inbox
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
              </span>
            </CardAction>
          </CardHeader>
          <CardFooter className="border-t border-dashed border-border pt-4 text-xs text-muted-foreground">
            {kpis.totalLeads} total contact{" "}
            {kpis.totalLeads === 1 ? "submission" : "submissions"}
          </CardFooter>
        </Card>

        <Card className="border border-dashed border-border shadow-none">
          <CardHeader>
            <CardDescription>Clients &amp; content</CardDescription>
            <CardTitle className="font-mono text-2xl">
              {kpis.activeClients}
              <span className="ml-1.5 font-sans text-sm font-normal text-muted-foreground">
                clients
              </span>
            </CardTitle>
            <CardAction>
              <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
                <FileText
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
              </span>
            </CardAction>
          </CardHeader>
          <CardFooter className="border-t border-dashed border-border pt-4 text-xs text-muted-foreground">
            {kpis.publishedPosts} published posts · {kpis.staffMembers} active
            staff
          </CardFooter>
        </Card>
      </section>

      <section
        aria-label="Orders and leads queue"
        className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"
      >
        <OrdersManager
          errorMessage={data.errors.orders}
          initialOrders={data.orders}
        />
        <LeadsInbox
          errorMessage={data.errors.leads}
          initialLeads={data.leads}
        />
      </section>

      <ClientsBillingSection
        accounts={data.accounts}
        paidOrdersCount={kpis.paidOrders}
        pendingReviewAmountInr={kpis.pendingReviewAmountInr}
        pendingReviewCount={kpis.pendingReviewOrders}
        verifiedRevenueInr={kpis.verifiedRevenueInr}
      />

      <section
        aria-label="Content and accounts"
        className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,1fr)]"
      >
        <ContentManager
          authors={data.authors}
          errorMessage={data.errors.content}
          initialPosts={data.posts}
        />
        <AccountsSummaryCard
          accounts={data.accounts}
          activeClients={kpis.activeClients}
          errorMessage={data.errors.accounts}
          role={role}
          staffMembers={kpis.staffMembers}
          suspendedAccounts={kpis.suspendedAccounts}
        />
      </section>
    </div>
  );
}
