import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthLoading } from "../../features/auth/components/auth-loading";
import { AuthForm } from "../../features/auth/components/auth-form";
import { getDashboardUser } from "../../features/auth/server/supabase";

type SignInPageProps = {
  searchParams: Promise<{ error?: string }>;
};

async function SignInPageContent({ searchParams }: SignInPageProps) {
  const user = await getDashboardUser();
  if (user) {
    redirect("/dashboard");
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
