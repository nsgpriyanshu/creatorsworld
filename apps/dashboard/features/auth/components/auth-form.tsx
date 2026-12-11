"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { Input } from "@repo/ui/components/ui/input";
import { createDashboardSupabaseBrowser } from "../lib/supabase-browser";
import { ThemeToggle } from "./theme-toggle";

type AuthMode = "sign-in" | "sign-up";
type RegistrationRole = "creator" | "brand";

type AuthFormProps = {
  mode: AuthMode;
  initialError?: string;
};

export function AuthForm({ mode, initialError }: AuthFormProps) {
  const router = useRouter();
  const isSignUp = mode === "sign-up";
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState<{
    kind: "error" | "success";
    message: string;
  } | null>(
    initialError
      ? {
          kind: "error",
          message:
            "That confirmation link is invalid or has expired. Try signing in again.",
        }
      : null,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      const supabase = createDashboardSupabaseBrowser();

      if (isSignUp) {
        const name = String(formData.get("name") ?? "").trim();
        const role = String(formData.get("role") ?? "");

        if (name.length < 2) {
          setNotice({ kind: "error", message: "Enter your name to continue." });
          return;
        }

        if (role !== "creator" && role !== "brand") {
          setNotice({ kind: "error", message: "Choose a role to continue." });
          return;
        }

        const registrationRole: RegistrationRole = role;
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name, role: registrationRole },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (error) {
          setNotice({ kind: "error", message: error.message });
          return;
        }

        if (data.session) {
          router.replace("/dashboard");
          router.refresh();
          return;
        }

        setNotice({
          kind: "success",
          message:
            "Check your inbox for a confirmation link to finish creating your account.",
        });
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setNotice({ kind: "error", message: error.message });
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      setNotice({
        kind: "error",
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 lg:px-8">
      <div className="absolute right-4 top-4 z-10 sm:right-6 lg:right-8">
        <ThemeToggle />
      </div>
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center gap-8 lg:grid-cols-[1fr_0.85fr] lg:gap-16">
        <section className="hidden min-h-[620px] flex-col justify-between rounded-3xl bg-primary p-10 text-primary-foreground lg:flex">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-primary-foreground/10">
              <Sparkles aria-hidden="true" className="size-5" />
            </div>
            <span className="text-sm font-semibold tracking-wide">
              Creator&apos;s World
            </span>
          </div>

          <div className="max-w-lg space-y-6">
            <Badge
              className="border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground"
              variant="outline"
            >
              <Sparkles aria-hidden="true" />
              Made for the people who make
            </Badge>
            <h1 className="font-sans text-5xl font-semibold leading-[1.08] tracking-tight">
              Make room for
              <br />
              what you create.
            </h1>
            <p className="max-w-md text-base leading-7 text-primary-foreground/70">
              One thoughtful workspace to bring your creative work and
              collaborations together.
            </p>
          </div>

          <div className="flex items-center gap-3 border-t border-dashed border-primary-foreground/20 pt-6 text-sm text-primary-foreground/70">
            <ShieldCheck aria-hidden="true" className="size-4" />
            Secure access to your Creator&apos;s World workspace
          </div>
        </section>

        <section className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <Sparkles aria-hidden="true" className="size-5" />
            </span>
            <span className="font-semibold">Creator&apos;s World</span>
          </div>

          <Card className="border border-border/70 shadow-xl shadow-foreground/[0.03]">
            <CardHeader className="space-y-3 px-6 pb-2 pt-7 sm:px-8">
              <Badge className="w-fit" variant="outline">
                <KeyRound aria-hidden="true" />
                Dashboard access
              </Badge>
              <div className="space-y-1.5">
                <CardTitle className="font-sans text-2xl font-semibold tracking-tight">
                  {isSignUp ? "Create your account" : "Welcome back"}
                </CardTitle>
                <CardDescription className="text-sm leading-6">
                  {isSignUp
                    ? "Start building your workspace. It only takes a minute."
                    : "Sign in to pick up where you left off."}
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="px-6 pb-7 sm:px-8">
              <form className="space-y-4" onSubmit={handleSubmit}>
                {isSignUp && (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium" htmlFor="name">
                        Your name
                      </label>
                      <div className="relative">
                        <UserRound
                          aria-hidden="true"
                          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                        />
                        <Input
                          autoComplete="name"
                          className="h-11 pl-10"
                          id="name"
                          maxLength={80}
                          minLength={2}
                          name="name"
                          placeholder="Alex Morgan"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium" htmlFor="role">
                        I&apos;m joining as
                      </label>
                      <select
                        className="h-11 w-full rounded-4xl border border-input bg-input/30 px-3.5 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        defaultValue=""
                        id="role"
                        name="role"
                        required
                      >
                        <option disabled value="">
                          Choose your role
                        </option>
                        <option value="creator">Creator</option>
                        <option value="brand">Brand or business</option>
                      </select>
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="email">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                      autoComplete="email"
                      className="h-11 pl-10"
                      id="email"
                      name="email"
                      placeholder="you@example.com"
                      required
                      type="email"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="password">
                    Password
                  </label>
                  <div className="relative">
                    <KeyRound
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                      autoComplete={
                        isSignUp ? "new-password" : "current-password"
                      }
                      className="h-11 pl-10 pr-12"
                      id="password"
                      minLength={isSignUp ? 8 : undefined}
                      name="password"
                      placeholder={
                        isSignUp ? "At least 8 characters" : "Your password"
                      }
                      required
                      type={showPassword ? "text" : "password"}
                    />
                    <button
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      onClick={() => setShowPassword((visible) => !visible)}
                      type="button"
                    >
                      {showPassword ? (
                        <EyeOff aria-hidden="true" className="size-4" />
                      ) : (
                        <Eye aria-hidden="true" className="size-4" />
                      )}
                    </button>
                  </div>
                  {isSignUp && (
                    <p className="text-xs text-muted-foreground">
                      Use at least 8 characters.
                    </p>
                  )}
                </div>

                {notice && (
                  <div
                    aria-live="polite"
                    className={
                      notice.kind === "error"
                        ? "rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-3 text-sm text-destructive"
                        : "flex gap-2 rounded-xl border border-border bg-muted/50 px-3.5 py-3 text-sm text-foreground"
                    }
                    role={notice.kind === "error" ? "alert" : "status"}
                  >
                    {notice.kind === "success" && (
                      <Check
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                      />
                    )}
                    <span>{notice.message}</span>
                  </div>
                )}

                <Button
                  className="h-11 w-full rounded-4xl text-sm"
                  disabled={isSubmitting}
                  type="submit"
                >
                  {isSubmitting ? (
                    <>
                      <LoaderCircle
                        aria-hidden="true"
                        className="size-4 animate-spin"
                      />
                      {isSignUp ? "Creating account..." : "Signing in..."}
                    </>
                  ) : (
                    <>
                      {isSignUp ? "Create account" : "Sign in"}
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </>
                  )}
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-muted-foreground">
                {isSignUp
                  ? "Already have an account?"
                  : "New to Creator's World?"}{" "}
                <Link
                  className="font-medium text-foreground underline-offset-4 hover:underline"
                  href={isSignUp ? "/sign-in" : "/sign-up"}
                >
                  {isSignUp ? "Sign in" : "Create an account"}
                </Link>
              </p>
            </CardContent>
          </Card>

          <p className="mt-6 text-center text-xs leading-5 text-muted-foreground">
            By continuing, you agree to use your workspace responsibly. Your
            account details are protected by Supabase authentication.
          </p>
        </section>
      </div>
    </main>
  );
}
