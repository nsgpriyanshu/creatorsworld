import {
  CalendarClock,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Globe2,
  Layers,
  ReceiptText,
} from "lucide-react";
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
import { STUDIO_RETAINER_PLANS, WEB_APP_URL } from "../data/company-modules";
import type { AccountSummaryRecord } from "../lib/company-schema";
import { formatInr, formatShortDate } from "../lib/formatters";

type ClientsBillingSectionProps = {
  accounts: AccountSummaryRecord[];
  verifiedRevenueInr: number;
  pendingReviewAmountInr: number;
  paidOrdersCount: number;
  pendingReviewCount: number;
};

export function ClientsBillingSection({
  accounts,
  verifiedRevenueInr,
  pendingReviewAmountInr,
  paidOrdersCount,
  pendingReviewCount,
}: ClientsBillingSectionProps) {
  const clientAccounts = accounts.filter(
    (account) => account.account_type === "client",
  );
  const activeClients = clientAccounts.filter(
    (account) => account.status === "active",
  );

  return (
    <section
      aria-label="Client websites and billing"
      className="grid gap-6 lg:grid-cols-2"
    >
      <Card
        className="border border-dashed border-border shadow-none"
        id="clients"
      >
        <CardHeader className="border-b border-dashed border-border">
          <div className="flex items-center gap-2">
            <Globe2
              aria-hidden="true"
              className="size-4 text-muted-foreground"
            />
            <CardTitle>Client websites &amp; retainers</CardTitle>
          </div>
          <CardDescription>
            Registered client accounts and studio website delivery tiers.
          </CardDescription>
          <CardAction>
            <Badge variant="outline">{activeClients.length} active</Badge>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-medium text-foreground">
                Registered client accounts
              </span>
              <span>Live from dashboard_accounts</span>
            </div>

            {clientAccounts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-muted/20 p-4 text-xs text-muted-foreground">
                No client accounts have signed up yet. New sign-ups appear here
                automatically as clients.
              </div>
            ) : (
              <div className="divide-y divide-dashed divide-border rounded-xl border border-dashed border-border">
                {clientAccounts.slice(0, 4).map((client) => (
                  <div
                    className="flex items-center justify-between gap-3 px-4 py-3"
                    key={client.user_id}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {client.full_name || client.email || "Client account"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {client.email ?? "No email"} · Joined{" "}
                        {formatShortDate(client.created_at)}
                      </p>
                    </div>
                    <Badge
                      className={
                        client.status === "active"
                          ? "h-6 border-emerald-600/30 bg-emerald-600/10 px-2.5 text-xs text-emerald-700 dark:text-emerald-300"
                          : "h-6 border-amber-600/30 bg-amber-600/10 px-2.5 text-xs text-amber-700 dark:text-amber-300"
                      }
                      variant="outline"
                    >
                      {client.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <Layers aria-hidden="true" className="size-3.5" />
                Studio website packages
              </span>
              <Badge className="h-5 px-2 text-[11px]" variant="outline">
                Schema ready
              </Badge>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {STUDIO_RETAINER_PLANS.map((plan) => (
                <div
                  className="rounded-xl border border-dashed border-border bg-muted/20 p-3"
                  key={plan.id}
                >
                  <p className="text-xs font-semibold">{plan.name}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                    {plan.cadence}
                  </p>
                  <p className="mt-1.5 text-xs leading-4 text-muted-foreground">
                    {plan.scope}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>

        <CardFooter className="justify-between border-t border-dashed border-border text-xs text-muted-foreground">
          <span>
            Per-client domain &amp; milestone tracking ready for a{" "}
            <code className="font-mono text-foreground">client_projects</code>{" "}
            table.
          </span>
          <a
            className="inline-flex shrink-0 items-center gap-1 font-medium text-foreground hover:underline"
            href={`${WEB_APP_URL}/service`}
            rel="noreferrer"
            target="_blank"
          >
            Services
            <ExternalLink aria-hidden="true" className="size-3" />
          </a>
        </CardFooter>
      </Card>

      <Card
        className="border border-dashed border-border shadow-none"
        id="billing"
      >
        <CardHeader className="border-b border-dashed border-border">
          <div className="flex items-center gap-2">
            <CreditCard
              aria-hidden="true"
              className="size-4 text-muted-foreground"
            />
            <CardTitle>Invoices, revenue &amp; billing</CardTitle>
          </div>
          <CardDescription>
            Live product checkout revenue and studio retainer billing overview.
          </CardDescription>
          <CardAction>
            <Badge variant="outline">INR</Badge>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-dashed border-border bg-muted/20 p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  Verified product revenue
                </p>
                <CheckCircle2
                  aria-hidden="true"
                  className="size-4 text-emerald-600 dark:text-emerald-400"
                />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight">
                {formatInr(verifiedRevenueInr)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Across {paidOrdersCount} verified{" "}
                {paidOrdersCount === 1 ? "order" : "orders"}
              </p>
            </div>

            <div className="rounded-xl border border-dashed border-border bg-muted/20 p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  Pending UPI verification
                </p>
                <CalendarClock
                  aria-hidden="true"
                  className="size-4 text-amber-600 dark:text-amber-400"
                />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight">
                {formatInr(pendingReviewAmountInr)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {pendingReviewCount} awaiting owner/admin confirmation
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-dashed border-border p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ReceiptText
                    aria-hidden="true"
                    className="size-4 text-muted-foreground"
                  />
                  <p className="text-sm font-medium">
                    Client invoices &amp; retainers
                  </p>
                </div>
                <p className="text-xs leading-5 text-muted-foreground">
                  Product checkout orders are tracked live above. Add a{" "}
                  <code className="font-mono text-foreground">
                    client_invoices
                  </code>{" "}
                  migration to issue recurring agency invoices directly to
                  client workspaces.
                </p>
              </div>
              <Badge
                className="h-5 shrink-0 px-2 text-[11px]"
                variant="outline"
              >
                Next module
              </Badge>
            </div>
          </div>
        </CardContent>

        <CardFooter className="justify-between border-t border-dashed border-border text-xs text-muted-foreground">
          <span>Synced with product_orders checkout records.</span>
          <a
            className="inline-flex shrink-0 items-center gap-1 font-medium text-foreground hover:underline"
            href={`${WEB_APP_URL}/service/pricing`}
            rel="noreferrer"
            target="_blank"
          >
            Pricing page
            <ExternalLink aria-hidden="true" className="size-3" />
          </a>
        </CardFooter>
      </Card>
    </section>
  );
}
