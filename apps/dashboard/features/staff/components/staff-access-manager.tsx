"use client";

import { z } from "zod";
import { useState } from "react";
import { LoaderCircle, Save } from "lucide-react";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import { toast } from "@repo/ui/components/ui/sonner";
import {
  DASHBOARD_ACCOUNT_TYPES,
  dashboardAccountSchema,
  type DashboardAccount,
  type DashboardAccountType,
} from "../../accounts/lib/account-schema";
import { createDashboardSupabaseBrowser } from "../../auth/lib/supabase-browser";

const staffAccessSchema = z.object({
  account_type: z.enum(DASHBOARD_ACCOUNT_TYPES),
  status: z.enum(["active", "suspended"]),
});

type StaffAccessDraft = z.infer<typeof staffAccessSchema>;

type StaffAccessManagerProps = {
  accounts: DashboardAccount[];
  ownerId: string;
};

function accountLabel(account: DashboardAccount) {
  return account.full_name || account.email || "Unnamed account";
}

function accountTypeLabel(accountType: DashboardAccountType) {
  return accountType.charAt(0).toUpperCase() + accountType.slice(1);
}

export function StaffAccessManager({
  accounts: initialAccounts,
  ownerId,
}: StaffAccessManagerProps) {
  const [accounts, setAccounts] = useState(initialAccounts);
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

  async function saveAccount(userId: string) {
    const parsedDraft = staffAccessSchema.safeParse(drafts[userId]);

    if (!parsedDraft.success) {
      toast.error(
        parsedDraft.error.issues[0]?.message ?? "Invalid account role.",
      );
      return;
    }

    setSavingUserId(userId);

    try {
      const supabase = createDashboardSupabaseBrowser();
      const { data, error } = await supabase
        .from("dashboard_accounts")
        .update({
          ...parsedDraft.data,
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
    <div className="overflow-x-auto rounded-md border border-dashed border-border">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="border-b border-dashed border-border bg-muted/40 text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-medium">Account</th>
            <th className="px-4 py-3 font-medium">Role</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 text-right font-medium">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-dashed divide-border">
          {accounts.map((account) => {
            const draft = drafts[account.user_id];
            if (!draft) return null;

            const isSelf = account.user_id === ownerId;
            const isSaving = savingUserId === account.user_id;
            const isChanged =
              draft.account_type !== account.account_type ||
              draft.status !== account.status;

            return (
              <tr key={account.user_id}>
                <td className="px-4 py-4">
                  <p className="font-medium">{accountLabel(account)}</p>
                  {account.email && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {account.email}
                    </p>
                  )}
                  {isSelf && (
                    <Badge className="mt-2" variant="outline">
                      You
                    </Badge>
                  )}
                </td>
                <td className="px-4 py-4">
                  <select
                    aria-label={`Role for ${accountLabel(account)}`}
                    className="h-9 rounded-md border border-input bg-background px-2"
                    disabled={isSelf || isSaving}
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
                </td>
                <td className="px-4 py-4">
                  <select
                    aria-label={`Account status for ${accountLabel(account)}`}
                    className="h-9 rounded-md border border-input bg-background px-2"
                    disabled={isSelf || isSaving}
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
                </td>
                <td className="px-4 py-4 text-right">
                  <Button
                    disabled={!isChanged || isSelf || isSaving}
                    onClick={() => void saveAccount(account.user_id)}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    {isSaving ? (
                      <LoaderCircle
                        aria-hidden="true"
                        className="size-4 animate-spin"
                      />
                    ) : (
                      <Save aria-hidden="true" className="size-4" />
                    )}
                    Save
                  </Button>
                </td>
              </tr>
            );
          })}
          {accounts.length === 0 && (
            <tr>
              <td
                className="px-4 py-8 text-center text-muted-foreground"
                colSpan={4}
              >
                No accounts have registered yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
