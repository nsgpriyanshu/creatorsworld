import { z } from "zod";

export const DASHBOARD_ROLES = [
  "owner",
  "admin",
] as const;

export const DASHBOARD_ACCOUNT_TYPES = [
  ...DASHBOARD_ROLES,
  "client",
] as const;

export const dashboardAccountSchema = z.object({
  user_id: z.string().uuid(),
  email: z.string().email().nullable(),
  full_name: z.string().nullable(),
  account_type: z.enum(DASHBOARD_ACCOUNT_TYPES),
  status: z.enum(["active", "suspended"]),
  assigned_by: z.string().uuid().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type DashboardRole = (typeof DASHBOARD_ROLES)[number];
export type DashboardAccountType =
  (typeof DASHBOARD_ACCOUNT_TYPES)[number];
export type DashboardAccount = z.infer<typeof dashboardAccountSchema>;
