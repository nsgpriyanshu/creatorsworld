"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@repo/ui/components/ui/button";
import { createDashboardSupabaseBrowser } from "../lib/supabase-browser";

export function SignOutButton() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function signOut() {
    setError(null);
    setIsSigningOut(true);

    try {
      const { error: signOutError } =
        await createDashboardSupabaseBrowser().auth.signOut();

      if (signOutError) {
        setError(signOutError.message);
        return;
      }

      router.replace("/sign-in");
      router.refresh();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to sign out. Please try again.",
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <Button
        disabled={isSigningOut}
        onClick={signOut}
        type="button"
        variant="outline"
      >
        <LogOut aria-hidden="true" />
        {isSigningOut ? "Signing out..." : "Sign out"}
      </Button>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
