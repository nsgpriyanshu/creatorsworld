"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  LayoutDashboard,
  LoaderCircle,
  Mail,
  ShieldCheck,
  UserRound,
  UserRoundPlus,
} from "lucide-react";
import GradientASCII from "@repo/ui/components/ui/gradient-ascii";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import { toast } from "@repo/ui/components/ui/sonner";
import { signInSchema, signUpSchema } from "../lib/auth-schema";
import { createDashboardSupabaseBrowser } from "../lib/supabase-browser";
import { ThemeToggle } from "../../../components/global/theme-toggle";

type AuthMode = "sign-in" | "sign-up";

type AuthFormProps = {
  mode: AuthMode;
  initialError?: string;
};

export function AuthForm({ mode, initialError }: AuthFormProps) {
  const router = useRouter();
  const isSignUp = mode === "sign-up";
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<"name" | "email" | "password", string>>
  >({});

  useEffect(() => {
    if (initialError) {
      toast.error(
        "That confirmation link is invalid or has expired. Try signing in again.",
      );
    }
  }, [initialError]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      const supabase = createDashboardSupabaseBrowser();

      if (isSignUp) {
        const name = String(formData.get("name") ?? "").trim();
        const validation = signUpSchema.safeParse({
          name,
          email,
          password,
        });

        if (!validation.success) {
          const errors = validation.error.flatten().fieldErrors;
          setFieldErrors({
            name: errors.name?.[0],
            email: errors.email?.[0],
            password: errors.password?.[0],
          });
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email: validation.data.email,
          password: validation.data.password,
          options: {
            data: {
              name: validation.data.name,
            },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (error) {
          toast.error(error.message);
          return;
        }

        if (data.session) {
          toast.success("Your account is ready.");
          router.replace("/dashboard");
          router.refresh();
          return;
        }

        toast.success(
          "Check your inbox for a confirmation link. After confirming, ask the workspace owner to assign your staff role before signing in.",
        );
        return;
      }

      const validation = signInSchema.safeParse({ email, password });

      if (!validation.success) {
        const errors = validation.error.flatten().fieldErrors;
        setFieldErrors({
          email: errors.email?.[0],
          password: errors.password?.[0],
        });
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: validation.data.email,
        password: validation.data.password,
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success("Welcome back.");
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-4 py-10 text-foreground sm:px-6 md:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-25"
      >
        <div className="h-full w-full bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:64px_64px]" />
      </div>
      <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>
      <section className="mx-auto mt-10 w-full max-w-6xl overflow-hidden rounded-md border border-border sm:mt-8">
        <div className="flex justify-center border-b border-dashed border-border p-4">
          <Badge
            className="group relative overflow-hidden border-border bg-background/70 px-3 py-1 text-xs backdrop-blur-md md:px-4 md:py-1.5 md:text-sm"
            variant="outline"
          >
            <span className="pointer-events-none absolute inset-0 translate-x-[-120%] bg-linear-to-r from-transparent via-muted/40 to-transparent transition-transform duration-700 group-hover:translate-x-[120%]" />
            <span className="relative flex items-center gap-2">
              {isSignUp ? (
                <UserRoundPlus
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
              ) : (
                <LayoutDashboard
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
              )}
              <span className="bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
                {isSignUp ? "Create an account" : "Dashboard access"}
              </span>
            </span>
          </Badge>
        </div>

        <div className="grid md:grid-cols-2">
          <section className="relative flex min-h-[360px] flex-col justify-between overflow-hidden border-b border-dashed border-border px-6 py-8 sm:px-8 sm:py-10 md:min-h-[620px] md:border-b-0 md:border-r">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-80"
            >
              <GradientASCII
                className="h-full w-full"
                colors={["#1e3fd8", "#f6f8ff", "#a5d8ff", "#38bdf8"]}
                shape="horizon"
                characters=" =+xX0S8#@"
                cellSize={18}
                density={0.65}
                speed={0.5}
                mouseInteraction={false}
                clickEffect="none"
              />
            </div>
            <div className="relative z-10 flex items-center gap-2">
              <Badge
                className="group relative overflow-hidden border-border bg-background/70 px-3 py-1 text-xs backdrop-blur-md"
                variant="outline"
              >
                <span className="pointer-events-none absolute inset-0 translate-x-[-120%] bg-linear-to-r from-transparent via-muted/40 to-transparent transition-transform duration-700 group-hover:translate-x-[120%]" />
                <span className="relative flex items-center gap-2">
                  <ShieldCheck className="size-4 text-muted-foreground" />
                  <span className="bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
                    Made for the people who make
                  </span>
                </span>
              </Badge>
            </div>
            <div className="relative z-10 my-10 max-w-lg space-y-5">
              <h1 className="text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Make room for
                <span className="block text-muted-foreground">
                  what you create.
                </span>
              </h1>
              <p className="max-w-md text-base leading-7 text-muted-foreground md:text-lg">
                One thoughtful workspace to bring your creative work and
                collaborations together.
              </p>
            </div>
            <div className="relative z-10 flex items-center gap-2 border-t border-dashed border-border pt-5 text-sm text-muted-foreground">
              <KeyRound aria-hidden="true" className="size-4 shrink-0" />
              Secure access to your creative workspace
            </div>
          </section>

          <section className="flex flex-col">
            <div className="border-b border-dashed border-border px-6 py-7 sm:px-8 sm:py-8">
              <h2 className="font-sans text-2xl font-semibold tracking-tight sm:text-3xl">
                {isSignUp ? "Join Creator's World" : "Welcome back"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {isSignUp
                  ? "Create your account. A workspace owner assigns staff access."
                  : "Sign in to pick up where you left off."}
              </p>
            </div>

            <form
              className="flex flex-1 flex-col gap-5 px-6 py-6 sm:px-8 sm:py-8"
              noValidate
              onSubmit={handleSubmit}
            >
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
                          aria-describedby={
                            fieldErrors.name ? "name-error" : undefined
                          }
                          aria-invalid={Boolean(fieldErrors.name)}
                          autoComplete="name"
                          className="h-11 pl-10"
                          id="name"
                          name="name"
                          placeholder="Prakriti Lisaa"
                        />
                      </div>
                      {fieldErrors.name && (
                        <p
                          className="text-xs text-destructive"
                          id="name-error"
                        >
                          {fieldErrors.name}
                        </p>
                      )}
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
                      aria-describedby={
                        fieldErrors.email ? "email-error" : undefined
                      }
                      aria-invalid={Boolean(fieldErrors.email)}
                      autoComplete="email"
                      className="h-11 pl-10"
                      id="email"
                      name="email"
                      placeholder="prakritilisa@cw.com"
                      type="email"
                    />
                  </div>
                  {fieldErrors.email && (
                    <p className="text-xs text-destructive" id="email-error">
                      {fieldErrors.email}
                    </p>
                  )}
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
                      aria-describedby={
                        fieldErrors.password
                          ? "password-error"
                          : isSignUp
                            ? "password-hint"
                            : undefined
                      }
                      aria-invalid={Boolean(fieldErrors.password)}
                      autoComplete={
                        isSignUp ? "new-password" : "current-password"
                      }
                      className="h-11 pl-10 pr-12"
                      id="password"
                      name="password"
                      placeholder={
                        isSignUp ? "At least 8 characters" : "Your password"
                      }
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
                    <p className="text-xs text-muted-foreground" id="password-hint">
                      Use at least 8 characters.
                    </p>
                  )}
                  {fieldErrors.password && (
                    <p
                      className="text-xs text-destructive"
                      id="password-error"
                    >
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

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

              <div className="border-t border-dashed border-border px-6 py-5 text-center sm:px-8">
                <p className="text-sm text-muted-foreground">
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
                <p className="mt-3 text-xs leading-5 text-muted-foreground">
                  Your account details are protected by Supabase authentication.
                </p>
              </div>
          </section>
        </div>
      </section>
    </main>
  );
}
