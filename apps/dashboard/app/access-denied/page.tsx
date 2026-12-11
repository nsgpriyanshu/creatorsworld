import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthLoading } from "../../features/auth/components/auth-loading";
import { AccessDenied } from "../../features/auth/components/access-denied";
import { getDashboardUser } from "../../features/auth/server/supabase";
import { getDashboardAccount } from "../../features/accounts/server/accounts";

async function AccessDeniedPageContent() {
  const user = await getDashboardUser();

  if (!user) {
    redirect("/sign-in");
  }

  const account = await getDashboardAccount(user.id);

  if (account?.status === "active") {
    redirect("/dashboard");
  }

  return <AccessDenied />;
}

export default function AccessDeniedPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <AccessDeniedPageContent />
    </Suspense>
  );
}
