import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LogOut, Mail, Settings, ShieldCheck, UserRound } from "lucide-react";
import { Badge } from "@repo/ui/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { DashboardShell } from "../../../features/dashboard/components/dashboard-shell";
import { getDashboardAccount } from "../../../features/accounts/server/accounts";
import { getDashboardAvatarUrl } from "../../../features/accounts/server/profile";
import { getDashboardUser } from "../../../features/auth/server/supabase";
import { ProfileEditor } from "../../../features/accounts/components/profile-editor";
import { AccountRoleBadge } from "../../../features/accounts/components/account-role-badge";
import { SignOutButton } from "../../../features/auth/components/sign-out-button";
import { AuthLoading } from "../../../features/auth/components/auth-loading";

async function AccountSettingsPageContent() {
  const user = await getDashboardUser();

  if (!user) {
    redirect("/sign-in");
  }

  const account = await getDashboardAccount(user.id);

  if (!account || account.status !== "active") {
    redirect("/access-denied");
  }

  const email = account.email ?? user.email ?? "";
  const avatarUrl = await getDashboardAvatarUrl(
    user.id,
    user.user_metadata.avatar_path,
  );

  return (
    <DashboardShell
      avatarUrl={avatarUrl}
      email={email}
      name={account.full_name}
      pageTitle="Account settings"
      role={account.account_type}
    >
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <div>
          <Badge className="mb-3" variant="outline">
            <Settings aria-hidden="true" />
            Personal settings
          </Badge>
          <h1 className="text-3xl font-semibold tracking-tight">
            Account settings
          </h1>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Review your profile and account access.
          </p>
        </div>

        <Card className="border border-dashed border-border shadow-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserRound
                aria-hidden="true"
                className="size-4 text-muted-foreground"
              />
              Profile
            </CardTitle>
            <CardDescription>
              Your profile information from Creator&apos;s World.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileEditor
              avatarUrl={avatarUrl}
              email={email}
              initialName={account.full_name ?? ""}
              userId={user.id}
            />
          </CardContent>
        </Card>

        <Card className="border border-dashed border-border shadow-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck
                aria-hidden="true"
                className="size-4 text-muted-foreground"
              />
              Access
            </CardTitle>
            <CardDescription>
              Your workspace role and account status.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-dashed border-border p-4">
              <Mail
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              />
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Email address</p>
                <p className="mt-1 break-all text-sm font-medium">{email}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <AccountRoleBadge role={account.account_type} />
              <Badge
                className={
                  account.status === "active"
                    ? "border-emerald-600/20 bg-emerald-600/5 text-emerald-700 dark:text-emerald-300"
                    : "border-amber-600/20 bg-amber-600/5 text-amber-700 dark:text-amber-300"
                }
                variant="outline"
              >
                {account.status}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-dashed border-border shadow-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LogOut
                aria-hidden="true"
                className="size-4 text-muted-foreground"
              />
              Sign out
            </CardTitle>
            <CardDescription>
              Sign out of this Creator&apos;s World account on this device.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-end border-t border-dashed border-border pt-5">
            <SignOutButton />
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}

export default function AccountSettingsPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <AccountSettingsPageContent />
    </Suspense>
  );
}
