import "server-only";
import { getSupabase, queryError } from "@/lib/supabase/server";
import type { Insert } from "@/lib/supabase/types";

/**
 * Saves or replaces an article's analysis. If it includes an embedding, a
 * database trigger sets the article's `analyzed_at` in the same transaction.
 */
export async function saveAnalysis(
  analysis: Omit<Insert<"article_analyses">, "id" | "created_at">,
): Promise<void> {
  const { error } = await getSupabase()
    .from("article_analyses")
    .upsert(analysis, { onConflict: "article_id" });

  if (error) throw queryError("save analysis", error);
}

/** Completes an analysis that was saved without an embedding. */
export async function saveEmbedding(
  articleId: string,
  embedding: string,
): Promise<void> {
  const { error } = await getSupabase()
    .from("article_analyses")
    .update({ embedding })
    .eq("article_id", articleId);

  if (error) throw queryError("save embedding", error);
}
