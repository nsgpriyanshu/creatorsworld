import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseConfig } from "../lib/supabase-config";

export const DASHBOARD_ROLES = [
  "owner",
  "admin",
  "engineer",
  "support",
  "viewer",
] as const;

export type DashboardRole = (typeof DASHBOARD_ROLES)[number];

export async function createDashboardSupabaseServer() {
  const cookieStore = await cookies();
  const { url, anonKey } = getSupabaseConfig();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value, options }) =>
          cookieStore.set(name, value, options),
        );
      },
    },
  });
}

export async function getDashboardUser() {
  const supabase = await createDashboardSupabaseServer();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error && error.name !== "AuthSessionMissingError") {
    throw new Error(
      `Unable to verify your dashboard session: ${error.message}`,
    );
  }

  return user;
}

export function getDashboardRole(
  user: { app_metadata: Record<string, unknown> } | null,
): DashboardRole | null {
  const role = user?.app_metadata.dashboard_role;

  if (typeof role !== "string") {
    return null;
  }

  return DASHBOARD_ROLES.find((allowedRole) => allowedRole === role) ?? null;
}
