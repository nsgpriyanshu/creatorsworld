import Link from "next/link";
import {
  ArrowUpRight,
  ExternalLink,
  Settings,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { Badge } from "@repo/ui/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import type { DashboardRole } from "../../accounts/lib/account-schema";
import { AccountRoleBadge } from "../../accounts/components/account-role-badge";
import { QUICK_SITE_ROUTES, WEB_APP_URL } from "../data/company-modules";
import type { AccountSummaryRecord } from "../lib/company-schema";

type AccountsSummaryCardProps = {
  role: DashboardRole;
  accounts: AccountSummaryRecord[];
  activeClients: number;
  staffMembers: number;
  suspendedAccounts: number;
  errorMessage?: string;
};

export function AccountsSummaryCard({
  role,
  accounts,
  activeClients,
  staffMembers,
  suspendedAccounts,
  errorMessage,
}: AccountsSummaryCardProps) {
  return (
    <div className="space-y-6" id="accounts">
      <Card className="border border-dashed border-border shadow-none">
        <CardHeader className="border-b border-dashed border-border">
          <div className="flex items-center gap-2">
            <UsersRound
              aria-hidden="true"
              className="size-4 text-muted-foreground"
            />
            <CardTitle>Team &amp; client accounts</CardTitle>
          </div>
          <CardDescription>
            Access roles across owners, admins, and registered clients.
          </CardDescription>
          <CardAction>
            <Badge variant="outline">{accounts.length} total</Badge>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-4">
          {errorMessage ? (
            <div className="rounded-xl border border-dashed border-destructive/40 bg-destructive/5 p-4 text-xs text-destructive">
              Unable to load workspace accounts: {errorMessage}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-dashed border-border bg-muted/20 p-3">
                  <p className="text-xs text-muted-foreground">Staff</p>
                  <p className="mt-1 font-mono text-lg font-semibold">
                    {staffMembers}
                  </p>
                </div>
                <div className="rounded-xl border border-dashed border-border bg-muted/20 p-3">
                  <p className="text-xs text-muted-foreground">Clients</p>
                  <p className="mt-1 font-mono text-lg font-semibold">
                    {activeClients}
                  </p>
                </div>
                <div className="rounded-xl border border-dashed border-border bg-muted/20 p-3">
                  <p className="text-xs text-muted-foreground">Suspended</p>
                  <p className="mt-1 font-mono text-lg font-semibold">
                    {suspendedAccounts}
                  </p>
                </div>
              </div>

              {accounts.length > 0 && (
                <div className="divide-y divide-dashed divide-border rounded-xl border border-dashed border-border">
                  {accounts.slice(0, 4).map((account) => (
                    <div
                      className="flex items-center justify-between gap-2 px-3 py-2.5"
                      key={account.user_id}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium">
                          {account.full_name || account.email || "Member"}
                        </p>
                        {account.email && (
                          <p className="truncate text-[11px] text-muted-foreground">
                            {account.email}
                          </p>
                        )}
                      </div>
                      <AccountRoleBadge role={account.account_type} />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          <div className="space-y-2 pt-1">
            {role === "owner" ? (
              <Link
                className="inline-flex h-9 w-full items-center justify-between rounded-4xl border border-border bg-input/30 px-4 text-xs font-medium transition-colors hover:bg-input/50"
                href="/dashboard/team"
              >
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck aria-hidden="true" className="size-3.5" />
                  Manage roles &amp; access
                </span>
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </Link>
            ) : (
              <p className="rounded-xl border border-dashed border-border p-3 text-xs text-muted-foreground">
                Role assignments are restricted to Owner accounts.
              </p>
            )}
            <Link
              className="inline-flex h-9 w-full items-center justify-between rounded-4xl border border-border bg-input/30 px-4 text-xs font-medium transition-colors hover:bg-input/50"
              href="/dashboard/settings"
            >
              <span className="inline-flex items-center gap-2">
                <Settings aria-hidden="true" className="size-3.5" />
                Account settings
              </span>
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-dashed border-border shadow-none">
        <CardHeader>
          <CardTitle className="text-sm">Public web company</CardTitle>
          <CardDescription className="text-xs">
            Jump straight to live Creator&apos;s World pages.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-1.5">
          {QUICK_SITE_ROUTES.map((route) => (
            <a
              className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-border px-3 py-2 text-xs transition-colors hover:bg-muted/40"
              href={`${WEB_APP_URL}${route.path}`}
              key={route.path}
              rel="noreferrer"
              target="_blank"
            >
              <div className="min-w-0">
                <p className="font-medium text-foreground">{route.label}</p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {route.description}
                </p>
              </div>
              <ExternalLink
                aria-hidden="true"
                className="size-3.5 shrink-0 text-muted-foreground"
              />
            </a>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
