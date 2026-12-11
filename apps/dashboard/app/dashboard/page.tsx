import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthLoading } from "../../features/auth/components/auth-loading";
import {
  getDashboardRole,
  getDashboardUser,
} from "../../features/auth/server/supabase";
import DashboardHome from "../../features/dashboard/components/dashboard-home";

async function DashboardPageContent() {
  const user = await getDashboardUser();

  if (!user) {
    redirect("/sign-in");
  }

  if (!getDashboardRole(user)) {
    redirect("/access-denied");
  }

  const metadataName = user.user_metadata.name;

  return (
    <DashboardHome
      email={user.email ?? ""}
      name={typeof metadataName === "string" ? metadataName : null}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <DashboardPageContent />
    </Suspense>
  );
}
