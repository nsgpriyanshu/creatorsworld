import {
  dashboardAccountSchema,
  type DashboardAccount,
} from "../lib/account-schema";
import { createDashboardSupabaseServer } from "../../auth/server/supabase";

const ACCOUNT_FIELDS =
  "user_id,email,full_name,account_type,status,assigned_by,created_at,updated_at";

export async function getDashboardAccount(
  userId: string,
): Promise<DashboardAccount | null> {
  const supabase = await createDashboardSupabaseServer();
  const { data, error } = await supabase
    .from("dashboard_accounts")
    .select(ACCOUNT_FIELDS)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to load dashboard access: ${error.message}`);
  }

  if (!data) {
    return null;
  }

  const account = dashboardAccountSchema.safeParse(data);

  if (!account.success) {
    throw new Error("The dashboard account record is invalid.");
  }

  return account.data;
}

export async function getDashboardAccounts(): Promise<DashboardAccount[]> {
  const supabase = await createDashboardSupabaseServer();
  const { data, error } = await supabase
    .from("dashboard_accounts")
    .select(ACCOUNT_FIELDS)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Unable to load dashboard accounts: ${error.message}`);
  }

  const accounts = dashboardAccountSchema.array().safeParse(data);

  if (!accounts.success) {
    throw new Error("One or more dashboard account records are invalid.");
  }

  return accounts.data;
}
