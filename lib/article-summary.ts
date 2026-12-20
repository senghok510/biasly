import type { ArticleSummary } from "@/components/news/article-card";
import { formatDate } from "@/lib/i18n";
import type { AnalyzedArticleSummary } from "@/lib/supabase/queries/articles";

/** Converts a stored article to the shape the UI displays. */
export function toArticleSummary({
  id,
  title,
  image_url,
  published_at,
  source,
  analysis,
}: AnalyzedArticleSummary): ArticleSummary & { id: string } {
  return {
    id,
    title,
    language: source.language,
    source: source.name,
    // Stored articles have no image description, and the title is beside it.
    image: { src: image_url, alt: "" },
    publishedAt: published_at,
    publishedLabel: formatDate(published_at, source.language),
    sentiment: analysis.sentiment_label,
    framing: {
      label: analysis.bias_label,
      left: analysis.left_percentage,
      center: analysis.center_percentage,
      right: analysis.right_percentage,
      confidence: analysis.confidence,
    },
  };
}
