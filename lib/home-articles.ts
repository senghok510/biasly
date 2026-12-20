import "server-only";
import { cacheLife } from "next/cache";
import type { ArticleSummary } from "@/components/news/article-card";
import { toArticleSummary } from "@/lib/article-summary";
import type { Language } from "@/lib/i18n";
import { getAnalyzedArticles } from "@/lib/supabase/queries/articles";

export async function getHomeArticles(
  language: Language,
): Promise<(ArticleSummary & { id: string })[]> {
  "use cache";
  cacheLife("minutes");

  return (await getAnalyzedArticles(language)).map(toArticleSummary);
}
