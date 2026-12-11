import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthLoading } from "../../features/auth/components/auth-loading";
import { AuthForm } from "../../features/auth/components/auth-form";
import { AccessDenied } from "../../features/auth/components/access-denied";
import {
  getDashboardRole,
  getDashboardUser,
} from "../../features/auth/server/supabase";

async function SignUpPageContent() {
  const user = await getDashboardUser();
  if (user) {
    if (getDashboardRole(user)) {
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
