"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Check,
  LoaderCircle,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UsersRound,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@repo/ui/components/ui/avatar";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { Input } from "@repo/ui/components/ui/input";
import { toast } from "@repo/ui/components/ui/sonner";
import { AccountRoleBadge } from "../../accounts/components/account-role-badge";
import {
  DASHBOARD_ACCOUNT_TYPES,
  dashboardAccountSchema,
  type DashboardAccount,
  type DashboardAccountType,
} from "../../accounts/lib/account-schema";
import { createDashboardSupabaseBrowser } from "../../auth/lib/supabase-browser";

const staffAccessSchema = {
  parse(draft: StaffAccessDraft | undefined): StaffAccessDraft | null {
    if (!draft) return null;
    const validType = DASHBOARD_ACCOUNT_TYPES.includes(draft.account_type);
    const validStatus =
      draft.status === "active" || draft.status === "suspended";
    if (!validType || !validStatus) return null;
    return draft;
  },
};

type StaffAccessDraft = {
  account_type: DashboardAccountType;
  status: "active" | "suspended";
};

type RoleFilter = "all" | DashboardAccountType;
type StatusFilter = "all" | "active" | "suspended";

type StaffAccessManagerProps = {
  accounts: DashboardAccount[];
  ownerId: string;
};

const shortDateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function formatDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";
  return shortDateFormatter.format(parsed);
}

function accountLabel(account: DashboardAccount) {
  return account.full_name || account.email || "Unnamed account";
}

function accountInitials(account: DashboardAccount) {
  const label = account.full_name?.trim() || account.email || "CW";
  return (
    label
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "CW"
  );
}

function accountTypeLabel(accountType: DashboardAccountType) {
  return accountType.charAt(0).toUpperCase() + accountType.slice(1);
}

export function StaffAccessManager({
  accounts: initialAccounts,
  ownerId,
}: StaffAccessManagerProps) {
  const router = useRouter();
  const [accounts, setAccounts] = useState(initialAccounts);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [drafts, setDrafts] = useState<Record<string, StaffAccessDraft>>(() =>
    Object.fromEntries(
      initialAccounts.map((account) => [
        account.user_id,
        {
          account_type: account.account_type,
          status: account.status,
        },
      ]),
    ),
  );
  const [savingUserId, setSavingUserId] = useState<string | null>(null);

  const summary = useMemo(() => {
    const owners = accounts.filter((a) => a.account_type === "owner").length;
    const admins = accounts.filter((a) => a.account_type === "admin").length;
    const clients = accounts.filter((a) => a.account_type === "client").length;
    const suspended = accounts.filter((a) => a.status === "suspended").length;

    return {
      total: accounts.length,
      staff: owners + admins,
      owners,
      admins,
      clients,
      suspended,
    };
  }, [accounts]);

  const filteredAccounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return accounts.filter((account) => {
      if (roleFilter !== "all" && account.account_type !== roleFilter) {
        return false;
      }
      if (statusFilter !== "all" && account.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (account.full_name ?? "").toLowerCase().includes(q) ||
        (account.email ?? "").toLowerCase().includes(q)
      );
    });
  }, [accounts, roleFilter, searchQuery, statusFilter]);

  function updateDraft(userId: string, changes: Partial<StaffAccessDraft>) {
    setDrafts((current) => {
      const currentDraft = current[userId];
      if (!currentDraft) return current;

      return {
        ...current,
        [userId]: { ...currentDraft, ...changes },
      };
    });
  }

  function resetDraft(account: DashboardAccount) {
    setDrafts((current) => ({
      ...current,
      [account.user_id]: {
        account_type: account.account_type,
        status: account.status,
      },
    }));
  }

  async function saveAccount(userId: string) {
    const parsedDraft = staffAccessSchema.parse(drafts[userId]);

    if (!parsedDraft) {
      toast.error("Invalid account role or status.");
      return;
    }

    setSavingUserId(userId);

    try {
      const supabase = createDashboardSupabaseBrowser();
      const { data, error } = await supabase
        .from("dashboard_accounts")
        .update({
          ...parsedDraft,
          assigned_by: ownerId,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", userId)
        .select(
          "user_id,email,full_name,account_type,status,assigned_by,created_at,updated_at",
        )
        .single();

      if (error) {
        throw new Error(error.message);
      }

      const account = dashboardAccountSchema.safeParse(data);

      if (!account.success) {
        throw new Error("The updated account record was invalid.");
      }

      setAccounts((current) =>
        current.map((item) => (item.user_id === userId ? account.data : item)),
      );
      setDrafts((current) => ({
        ...current,
        [userId]: {
          account_type: account.data.account_type,
          status: account.data.status,
        },
      }));
      toast.success(`Access updated for ${accountLabel(account.data)}.`);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update account access.",
      );
    } finally {
      setSavingUserId(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Badge variant="outline">
            <UsersRound aria-hidden="true" />
            Owner controls
          </Badge>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              Manage accounts
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
              New registrations start as clients by default. Promote trusted
              members to Owner or Admin, or suspend access at any time.
            </p>
          </div>
        </div>
        <Badge variant="outline">{summary.total} registered</Badge>
      </div>

      {/* KPI Summary Strip */}
      <section
        aria-label="Account summary"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <Card className="border border-dashed border-border shadow-none">
          <CardHeader>
            <CardDescription>Total accounts</CardDescription>
            <CardTitle className="font-mono text-2xl">
              {summary.total}
            </CardTitle>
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
            All users registered in workspace
          </CardFooter>
        </Card>

        <Card className="border border-dashed border-border shadow-none">
          <CardHeader>
            <CardDescription>Team staff</CardDescription>
            <CardTitle className="font-mono text-2xl">
              {summary.staff}
            </CardTitle>
            <CardAction>
              <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
                <ShieldCheck
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
              </span>
            </CardAction>
          </CardHeader>
          <CardFooter className="border-t border-dashed border-border pt-4 text-xs text-muted-foreground">
            {summary.owners} {summary.owners === 1 ? "owner" : "owners"} ·{" "}
            {summary.admins} {summary.admins === 1 ? "admin" : "admins"}
          </CardFooter>
        </Card>

        <Card className="border border-dashed border-border shadow-none">
          <CardHeader>
            <CardDescription>Clients</CardDescription>
            <CardTitle className="font-mono text-2xl">
              {summary.clients}
            </CardTitle>
            <CardAction>
              <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
                <UserCheck
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
              </span>
            </CardAction>
          </CardHeader>
          <CardFooter className="border-t border-dashed border-border pt-4 text-xs text-muted-foreground">
            Client portal accounts
          </CardFooter>
        </Card>

        <Card className="border border-dashed border-border shadow-none">
          <CardHeader>
            <CardDescription>Suspended</CardDescription>
            <CardTitle className="font-mono text-2xl">
              {summary.suspended}
            </CardTitle>
            <CardAction>
              <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
                <ShieldAlert
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
              </span>
            </CardAction>
          </CardHeader>
          <CardFooter className="border-t border-dashed border-border pt-4 text-xs text-muted-foreground">
            Blocked from dashboard access
          </CardFooter>
        </Card>
      </section>

      {/* Search & Filter Toolbar */}
      <Card className="border border-dashed border-border shadow-none">
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative w-full max-w-xs">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                aria-label="Search accounts"
                className="pl-10"
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search name or email..."
                value={searchQuery}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { value: "all", label: "All roles", count: summary.total },
                  { value: "owner", label: "Owners", count: summary.owners },
                  { value: "admin", label: "Admins", count: summary.admins },
                  { value: "client", label: "Clients", count: summary.clients },
                ] as const
              ).map((item) => (
                <Button
                  key={item.value}
                  onClick={() => setRoleFilter(item.value)}
                  size="sm"
                  type="button"
                  variant={roleFilter === item.value ? "default" : "outline"}
                >
                  {item.label}
                  <span className="font-mono text-xs opacity-75">
                    {item.count}
                  </span>
                </Button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { value: "all", label: "All status" },
                { value: "active", label: "Active" },
                { value: "suspended", label: "Suspended" },
              ] as const
            ).map((item) => (
              <Button
                key={item.value}
                onClick={() => setStatusFilter(item.value)}
                size="sm"
                type="button"
                variant={statusFilter === item.value ? "default" : "outline"}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Account Cards Grid */}
      {filteredAccounts.length === 0 ? (
        <Card className="border border-dashed border-border shadow-none">
          <CardContent className="flex min-h-48 flex-col items-center justify-center py-10 text-center">
            <UsersRound
              aria-hidden="true"
              className="mb-3 size-7 text-muted-foreground"
            />
            <p className="text-base font-medium">
              {accounts.length === 0
                ? "No accounts have registered yet"
                : "No matching accounts"}
            </p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {accounts.length === 0
                ? "New workspace members will appear here once they sign up."
                : "Try adjusting your search query or role/status filter."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredAccounts.map((account) => {
            const draft = drafts[account.user_id];
            if (!draft) return null;

            const isSelf = account.user_id === ownerId;
            const isSaving = savingUserId === account.user_id;
            const isChanged =
              draft.account_type !== account.account_type ||
              draft.status !== account.status;

            return (
              <Card
                className={`justify-between border shadow-none transition-colors ${
                  isChanged
                    ? "border-primary/60"
                    : "border-dashed border-border"
                }`}
                key={account.user_id}
              >
                <CardHeader className="border-b border-dashed border-border">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <Avatar className="size-11 shrink-0 border border-border">
                      <AvatarFallback>
                        {accountInitials(account)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <CardTitle className="truncate text-base">
                          {accountLabel(account)}
                        </CardTitle>
                        {isSelf && (
                          <Badge
                            className="h-5 px-2 text-[11px]"
                            variant="outline"
                          >
                            You
                          </Badge>
                        )}
                      </div>
                      {account.email && (
                        <CardDescription className="truncate text-xs">
                          {account.email}
                        </CardDescription>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <AccountRoleBadge role={account.account_type} />
                      <Badge
                        className={
                          account.status === "active"
                            ? "h-6 border-emerald-600/30 bg-emerald-600/10 px-2.5 text-xs text-emerald-700 dark:text-emerald-300"
                            : "h-6 border-amber-600/30 bg-amber-600/10 px-2.5 text-xs text-amber-700 dark:text-amber-300"
                        }
                        variant="outline"
                      >
                        {account.status === "active" ? "Active" : "Suspended"}
                      </Badge>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar aria-hidden="true" className="size-3.5" />
                      {formatDate(account.created_at)}
                    </span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-medium text-muted-foreground"
                        htmlFor={`role-${account.user_id}`}
                      >
                        Role
                      </label>
                      <select
                        aria-label={`Role for ${accountLabel(account)}`}
                        className="h-9 w-full rounded-4xl border border-input bg-input/30 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60"
                        disabled={isSelf || isSaving}
                        id={`role-${account.user_id}`}
                        onChange={(event) => {
                          const accountType = DASHBOARD_ACCOUNT_TYPES.find(
                            (candidate) => candidate === event.target.value,
                          );
                          if (accountType) {
                            updateDraft(account.user_id, {
                              account_type: accountType,
                            });
                          }
                        }}
                        value={draft.account_type}
                      >
                        {DASHBOARD_ACCOUNT_TYPES.map((accountType) => (
                          <option key={accountType} value={accountType}>
                            {accountTypeLabel(accountType)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-medium text-muted-foreground"
                        htmlFor={`status-${account.user_id}`}
                      >
                        Status
                      </label>
                      <select
                        aria-label={`Account status for ${accountLabel(account)}`}
                        className="h-9 w-full rounded-4xl border border-input bg-input/30 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60"
                        disabled={isSelf || isSaving}
                        id={`status-${account.user_id}`}
                        onChange={(event) => {
                          updateDraft(account.user_id, {
                            status:
                              event.target.value === "suspended"
                                ? "suspended"
                                : "active",
                          });
                        }}
                        value={draft.status}
                      >
                        <option value="active">Active</option>
                        <option value="suspended">Suspended</option>
                      </select>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="justify-between gap-2 border-t border-dashed border-border text-xs text-muted-foreground">
                  {isSelf ? (
                    <span>Own account locked for safety</span>
                  ) : isChanged ? (
                    <span className="font-medium text-foreground">
                      Unsaved changes
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <Check aria-hidden="true" className="size-3.5" />
                      Synced
                    </span>
                  )}

                  <div className="flex items-center gap-2">
                    {isChanged && !isSelf && (
                      <Button
                        disabled={isSaving}
                        onClick={() => resetDraft(account)}
                        size="xs"
                        type="button"
                        variant="ghost"
                      >
                        Reset
                      </Button>
                    )}
                    <Button
                      disabled={!isChanged || isSelf || isSaving}
                      onClick={() => void saveAccount(account.user_id)}
                      size="sm"
                      type="button"
                      variant={isChanged ? "default" : "outline"}
                    >
                      {isSaving ? (
                        <LoaderCircle
                          aria-hidden="true"
                          className="animate-spin"
                        />
                      ) : (
                        <Save aria-hidden="true" />
                      )}
                      Save
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
