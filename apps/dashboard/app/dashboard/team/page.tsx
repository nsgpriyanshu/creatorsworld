import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, UsersRound } from "lucide-react";
import { Badge } from "@repo/ui/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import {
  getDashboardAccount,
  getDashboardAccounts,
} from "../../../features/accounts/server/accounts";
import { getDashboardUser } from "../../../features/auth/server/supabase";
import { SignOutButton } from "../../../features/auth/components/sign-out-button";
import { ThemeToggle } from "../../../components/global/theme-toggle";
import { StaffAccessManager } from "../../../features/staff/components/staff-access-manager";

export default async function TeamManagementPage() {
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

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-dashed border-border pb-6">
          <div>
            <p className="text-sm font-semibold">Creator&apos;s World</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Account access
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              className="inline-flex h-9 items-center gap-2 rounded-4xl border border-border bg-input/30 px-3 text-sm font-medium hover:bg-input/50"
              href="/dashboard"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Dashboard
            </Link>
            <SignOutButton />
          </div>
        </header>

        <Card className="border border-border/70 shadow-sm">
          <CardHeader>
            <Badge className="w-fit" variant="outline">
              <UsersRound aria-hidden="true" />
              Owner controls
            </Badge>
            <CardTitle className="font-sans text-3xl font-semibold tracking-tight">
              Manage accounts
            </CardTitle>
            <CardDescription>
              New registrations are clients by default. Assign Owner or Admin
              access here; only an Owner can change another account&apos;s role
              or status.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StaffAccessManager accounts={accounts} ownerId={user.id} />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
