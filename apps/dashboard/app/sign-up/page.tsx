import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthLoading } from "../../features/auth/components/auth-loading";
import { AuthForm } from "../../features/auth/components/auth-form";
import { AccessDenied } from "../../features/auth/components/access-denied";
import { getDashboardUser } from "../../features/auth/server/supabase";
import { getDashboardAccount } from "../../features/accounts/server/accounts";

async function SignUpPageContent() {
  const user = await getDashboardUser();
  if (user) {
    const account = await getDashboardAccount(user.id);

    if (account?.status === "active") {
      redirect("/dashboard");
    }

    return <AccessDenied />;
  }

  return <AuthForm mode="sign-up" />;
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <SignUpPageContent />
    </Suspense>
  );
}
