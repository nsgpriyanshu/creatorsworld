import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthLoading } from "../../features/auth/components/auth-loading";
import { getDashboardUser } from "../../features/auth/server/supabase";
import { getDashboardAccount } from "../../features/accounts/server/accounts";
import { getDashboardAvatarUrl } from "../../features/accounts/server/profile";
import { DashboardShell } from "../../features/dashboard/components/dashboard-shell";
import { getCompanyOverviewData } from "../../features/dashboard/server/company-overview";
import ClientHome from "../../features/clients/components/client-home";
import DashboardHome from "../../features/dashboard/components/dashboard-home";

async function DashboardPageContent() {
  const user = await getDashboardUser();

  if (!user) {
    redirect("/sign-in");
  }

  const account = await getDashboardAccount(user.id);

  if (!account || account.status !== "active") {
    redirect("/access-denied");
  }

  const avatarUrl = await getDashboardAvatarUrl(
    user.id,
    user.user_metadata.avatar_path,
  );

  if (account.account_type === "client") {
    return (
      <DashboardShell
        avatarUrl={avatarUrl}
        email={account.email ?? user.email ?? ""}
        name={account.full_name}
        pageTitle="Overview"
        role="client"
      >
        <ClientHome
          email={account.email ?? user.email ?? ""}
          name={account.full_name}
        />
      </DashboardShell>
    );
  }

  const companyData = await getCompanyOverviewData();

  return (
    <DashboardShell
      avatarUrl={avatarUrl}
      email={account.email ?? user.email ?? ""}
      name={account.full_name}
      pageTitle="Overview"
      role={account.account_type}
    >
      <DashboardHome
        data={companyData}
        name={account.full_name}
        role={account.account_type}
      />
    </DashboardShell>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <DashboardPageContent />
    </Suspense>
  );
}
