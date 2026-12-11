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
