import "server-only";
import { getSupabase, queryError } from "@/lib/supabase/server";
import type { Row } from "@/lib/supabase/types";

export async function getActiveSources(): Promise<Row<"sources">[]> {
  const { data, error } = await getSupabase()
    .from("sources")
    .select("*")
    .eq("is_active", true)
    .order("name");

  if (error) throw queryError("load active sources", error);
  return data;
}
