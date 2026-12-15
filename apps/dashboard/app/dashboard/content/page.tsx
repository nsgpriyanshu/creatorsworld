import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthLoading } from "../../../features/auth/components/auth-loading";
import { getDashboardUser } from "../../../features/auth/server/supabase";
import { getDashboardAccount } from "../../../features/accounts/server/accounts";
import { getDashboardAvatarUrl } from "../../../features/accounts/server/profile";
import { DashboardShell } from "../../../features/dashboard/components/dashboard-shell";
import { getContentStudioData } from "../../../features/content/server/content-queries";
import { ContentStudio } from "../../../features/content/components/content-studio";

async function ContentManagementPageContent() {
  const user = await getDashboardUser();

  if (!user) {
    redirect("/sign-in");
  }

  const account = await getDashboardAccount(user.id);

  if (!account || account.status !== "active") {
    redirect("/access-denied");
  }

  if (account.account_type !== "owner" && account.account_type !== "admin") {
    redirect("/dashboard");
  }

  const [avatarUrl, studioData] = await Promise.all([
    getDashboardAvatarUrl(user.id, user.user_metadata.avatar_path),
    getContentStudioData(),
  ]);

  return (
    <DashboardShell
      avatarUrl={avatarUrl}
      email={account.email ?? user.email ?? ""}
      name={account.full_name}
      pageTitle="Content"
      role={account.account_type}
    >
      <ContentStudio
        initialAuthors={studioData.authors}
        initialError={studioData.error}
        initialPosts={studioData.posts}
        serviceRoleConfigured={studioData.serviceRoleConfigured}
      />
    </DashboardShell>
  );
}

export default function ContentManagementPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <ContentManagementPageContent />
    </Suspense>
  );
}
