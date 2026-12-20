import "server-only";
import { cacheLife } from "next/cache";
import type { ArticleSummary } from "@/components/news/article-card";
import { toArticleSummary } from "@/lib/article-summary";
import {
  getArticleEmbedding,
  getRelatedArticles,
} from "@/lib/supabase/queries/articles";

/** Closest in meaning first. Empty when the article has no embedding. */
export async function getRelatedArticleSummaries(
  articleId: string,
): Promise<(ArticleSummary & { id: string })[]> {
  "use cache";
  cacheLife("minutes");

  const embedding = await getArticleEmbedding(articleId);
  if (!embedding) return [];
  return (await getRelatedArticles(articleId, embedding)).map(toArticleSummary);
}
