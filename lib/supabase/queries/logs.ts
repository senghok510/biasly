import "server-only";
import { getSupabase, queryError } from "@/lib/supabase/server";
import type { Insert, Row } from "@/lib/supabase/types";

const DEFAULT_LOG_LIMIT = 50;

/** Never throws, so a logging problem cannot stop the pipeline. */
export async function writeLog(
  entry: Omit<Insert<"logs">, "created_at">,
): Promise<void> {
  try {
    const { error } = await getSupabase().from("logs").insert(entry);
    if (error) throw queryError("write log", error);
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Could not write log");
  }
}

export async function getRecentLogs(
  limit = DEFAULT_LOG_LIMIT,
): Promise<Row<"logs">[]> {
  const { data, error } = await getSupabase()
    .from("logs")
    .select("*")
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit);

  if (error) throw queryError("load logs", error);
  return data;
}
