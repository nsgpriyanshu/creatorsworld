import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthLoading } from "../../../features/auth/components/auth-loading";
import { getDashboardUser } from "../../../features/auth/server/supabase";
import {
  getDashboardAccount,
  getDashboardAccounts,
} from "../../../features/accounts/server/accounts";
import { getDashboardAvatarUrl } from "../../../features/accounts/server/profile";
import { DashboardShell } from "../../../features/dashboard/components/dashboard-shell";
import { StaffAccessManager } from "../../../features/staff/components/staff-access-manager";

async function TeamManagementPageContent() {
  const user = await getDashboardUser();

  if (!user) {
    redirect("/sign-in");
  }

  const ownerAccount = await getDashboardAccount(user.id);

  if (
    !ownerAccount ||
    ownerAccount.status !== "active" ||
    ownerAccount.account_type !== "owner"
  ) {
    redirect("/dashboard");
  }

  const [accounts, avatarUrl] = await Promise.all([
    getDashboardAccounts(),
    getDashboardAvatarUrl(user.id, user.user_metadata.avatar_path),
  ]);

  return (
    <DashboardShell
      avatarUrl={avatarUrl}
      email={ownerAccount.email ?? user.email ?? ""}
      name={ownerAccount.full_name}
      pageTitle="Accounts"
      role="owner"
    >
      <StaffAccessManager accounts={accounts} ownerId={user.id} />
    </DashboardShell>
  );
}

export default function TeamManagementPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <TeamManagementPageContent />
    </Suspense>
  );
}
