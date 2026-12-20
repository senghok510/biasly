import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

let client: SupabaseClient<Database> | undefined;

/** Bypasses row level security. Never return its raw results to the browser. */
export function getSupabase(): SupabaseClient<Database> {
  client ??= createClient<Database>(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
    requireEnv(
      "SUPABASE_SERVICE_ROLE_KEY",
      process.env.SUPABASE_SERVICE_ROLE_KEY,
    ),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  return client;
}

/** Names the failed operation, without row contents. */
export function queryError(operation: string, error: { message: string }) {
  return new Error(`Supabase: could not ${operation}: ${error.message}`);
}

function requireEnv(name: string, value: string | undefined): string {
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}
