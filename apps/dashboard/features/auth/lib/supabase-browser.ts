"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "./supabase-config";

export function createDashboardSupabaseBrowser() {
  const { url, anonKey } = getSupabaseConfig();
  return createBrowserClient(url, anonKey);
}
