import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthLoading } from "../../features/auth/components/auth-loading";
import { AccessDenied } from "../../features/auth/components/access-denied";
import {
  getDashboardRole,
  getDashboardUser,
} from "../../features/auth/server/supabase";

async function AccessDeniedPageContent() {
  const user = await getDashboardUser();

  if (!user) {
    redirect("/sign-in");
  }

  if (getDashboardRole(user)) {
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
