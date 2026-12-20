import "server-only";
import { cacheLife } from "next/cache";
import type { ArticleSummary } from "@/components/news/article-card";
import { toArticleSummary } from "@/lib/article-summary";
import { formatDate } from "@/lib/i18n";
import { getAnalyzedArticle } from "@/lib/supabase/queries/articles";

export type ArticleDetails = ArticleSummary & {
  id: string;
  author?: string;
  imageCaption?: string;
  /** Plain text, with a blank line between paragraphs. */
  body: string;
  readingMinutes: number;
  /** One point per line. */
  summary: string;
  framingNotes?: string;
  loadedTerms?: string[];
  disclaimer: string;
  /** ISO date, with a display label. */
  analyzedAt: string;
  analyzedLabel: string;
};

const WORDS_PER_MINUTE = 200;

/** Full text: call only after checking that the reader is signed in. */
export async function getArticle(id: string): Promise<ArticleDetails | null> {
  "use cache";
  cacheLife("minutes");

  const article = await getAnalyzedArticle(id);
  if (!article) return null;

  const { raw_text, analysis } = article;
  const analyzedAt = article.analyzed_at ?? analysis.created_at;

  return {
    ...toArticleSummary(article),
    body: raw_text,
    readingMinutes: readingMinutes(raw_text),
    summary: analysis.summary,
    framingNotes: analysis.framing_notes,
    loadedTerms: analysis.loaded_terms,
    disclaimer: analysis.disclaimer,
    analyzedAt,
    analyzedLabel: formatDate(analyzedAt, article.source.language),
  };
}

function readingMinutes(body: string) {
  const words = body.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
