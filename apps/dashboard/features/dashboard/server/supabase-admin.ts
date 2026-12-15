import { createServerClient } from "@supabase/ssr";
import { getSupabaseConfig } from "../../auth/lib/supabase-config";
import { getDashboardUser } from "../../auth/server/supabase";
import { getDashboardAccount } from "../../accounts/server/accounts";
import type {
  DashboardAccount,
  DashboardRole,
} from "../../accounts/lib/account-schema";

export type VerifiedStaffSession = {
  userId: string;
  email: string;
  role: DashboardRole;
  account: DashboardAccount;
};

export function isServiceRoleConfigured(): boolean {
  return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
}

/**
 * Creates a server-only Supabase client using the service-role key.
 * Callers must verify staff authorization via `requireStaffSession()` first.
 */
export function createDashboardSupabaseAdmin() {
  const { url } = getSupabaseConfig();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!serviceRoleKey) {
    return null;
  }

  return createServerClient(url, serviceRoleKey, {
    cookies: {
      getAll: () => [],
      setAll: () => {},
    },
  });
}

export async function requireStaffSession(): Promise<VerifiedStaffSession> {
  const user = await getDashboardUser();
  if (!user) {
    throw new Error("You must be signed in to perform this action.");
  }

  const account = await getDashboardAccount(user.id);
  if (
    !account ||
    account.status !== "active" ||
    (account.account_type !== "owner" && account.account_type !== "admin")
  ) {
    throw new Error(
      "Only active Owner or Admin accounts can manage company data.",
    );
  }

  return {
    userId: user.id,
    email: account.email ?? user.email ?? "",
    role: account.account_type,
    account,
  };
}
