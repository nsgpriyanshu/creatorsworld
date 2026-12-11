import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthLoading } from "../../features/auth/components/auth-loading";
import { AuthForm } from "../../features/auth/components/auth-form";
import { AccessDenied } from "../../features/auth/components/access-denied";
import { getDashboardUser } from "../../features/auth/server/supabase";
import { getDashboardAccount } from "../../features/accounts/server/accounts";

type SignInPageProps = {
  searchParams: Promise<{ error?: string }>;
};

async function SignInPageContent({ searchParams }: SignInPageProps) {
  const user = await getDashboardUser();
  if (user) {
    const account = await getDashboardAccount(user.id);

    if (account?.status === "active") {
      redirect("/dashboard");
    }

    return <AccessDenied />;
  }

  const { error } = await searchParams;

  return <AuthForm initialError={error} mode="sign-in" />;
}

export default function SignInPage(props: SignInPageProps) {
  return (
    <Suspense fallback={<AuthLoading />}>
      <SignInPageContent {...props} />
    </Suspense>
  );
}
