"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@repo/ui/components/ui/button";
import { toast } from "@repo/ui/components/ui/sonner";
import { createDashboardSupabaseBrowser } from "../lib/supabase-browser";

export function SignOutButton() {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function signOut() {
    setIsSigningOut(true);

    try {
      const { error: signOutError } =
        await createDashboardSupabaseBrowser().auth.signOut();

      if (signOutError) {
        toast.error(signOutError.message);
        return;
      }

      toast.success("Signed out.");
      router.replace("/sign-in");
      router.refresh();
    } catch (caughtError) {
      toast.error(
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
        className="border-red-600/20 bg-red-600/5 text-red-700 hover:bg-red-600/10 hover:text-red-800 dark:text-red-300 dark:hover:text-red-200"
        disabled={isSigningOut}
        onClick={signOut}
        type="button"
        variant="outline"
      >
        <LogOut aria-hidden="true" />
        {isSigningOut ? "Signing out..." : "Sign out"}
      </Button>
    </div>
  );
}
