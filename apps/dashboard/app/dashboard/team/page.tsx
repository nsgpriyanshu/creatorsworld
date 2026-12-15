import { Suspense } from "react";
import { redirect } from "next/navigation";
import { UsersRound } from "lucide-react";
import { Badge } from "@repo/ui/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { DashboardShell } from "../../../features/dashboard/components/dashboard-shell";
import {
  getDashboardAccount,
  getDashboardAccounts,
} from "../../../features/accounts/server/accounts";
import { getDashboardAvatarUrl } from "../../../features/accounts/server/profile";
import { getDashboardUser } from "../../../features/auth/server/supabase";
import { StaffAccessManager } from "../../../features/staff/components/staff-access-manager";
import { AuthLoading } from "../../../features/auth/components/auth-loading";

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

  const accounts = await getDashboardAccounts();
  const avatarUrl = await getDashboardAvatarUrl(
    user.id,
    user.user_metadata.avatar_path,
  );

  return (
    <DashboardShell
      avatarUrl={avatarUrl}
      email={ownerAccount.email ?? user.email ?? ""}
      name={ownerAccount.full_name}
      pageTitle="Accounts"
      role="owner"
    >
      <div className="space-y-6">
        <div>
          <Badge className="mb-3" variant="outline">
            <UsersRound aria-hidden="true" />
            Owner controls
          </Badge>
          <h1 className="text-3xl font-semibold tracking-tight">
            Manage accounts
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
            New registrations are clients by default. Assign Owner or Admin
            access here; only an Owner can change another account&apos;s role or
            status.
          </p>
        </div>
        <Card className="border border-border/70 shadow-sm">
          <CardHeader>
            <CardTitle>Workspace accounts</CardTitle>
            <CardDescription>
              Change account roles and access status.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StaffAccessManager accounts={accounts} ownerId={user.id} />
          </CardContent>
        </Card>
      </div>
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
