import type { ArticleResult } from "@/lib/parsing/types";

const MIN_PARAGRAPHS = 3;
const MIN_PARAGRAPH_LENGTH = 60;
const MIN_BODY_LENGTH = 900;
const MIN_TITLE_LENGTH = 10;

const GENERIC_TITLES = new Set([
  "global voices",
  "global voices en français",
  "page not found",
  "page non trouvée",
  "page introuvable",
]);

type ArticleFields = {
  title: string | undefined;
  imageUrl: string | undefined;
  publishedAt: string | undefined;
  /** Null when it is missing or is not an article URL for this source. */
  canonicalUrl: string | null;
  paragraphs: string[];
};

/** The article content gate in AGENTS.md section 9. */
export function validateArticle(fields: ArticleFields): ArticleResult {
  const title = cleanText(fields.title ?? "");
  if (!title) return { ok: false, reason: "missing_title" };
  if (
    title.length < MIN_TITLE_LENGTH ||
    GENERIC_TITLES.has(title.toLowerCase())
  ) {
    return { ok: false, reason: "generic_title" };
  }

  const imageUrl = fields.imageUrl?.trim() ?? "";
  if (!/^https?:\/\//i.test(imageUrl) || !URL.canParse(imageUrl)) {
    return { ok: false, reason: "invalid_image_url" };
  }

  const publishedAt = new Date(fields.publishedAt ?? "");
  if (Number.isNaN(publishedAt.getTime())) {
    return { ok: false, reason: "invalid_published_date" };
  }

  if (!fields.canonicalUrl) {
    return { ok: false, reason: "invalid_canonical_url" };
  }

  const paragraphs = fields.paragraphs.map(cleanText).filter(Boolean);
  const text = paragraphs.join("\n\n");
  const meaningful = paragraphs.filter(
    (paragraph) => paragraph.length >= MIN_PARAGRAPH_LENGTH,
  );
  if (meaningful.length < MIN_PARAGRAPHS && text.length < MIN_BODY_LENGTH) {
    return { ok: false, reason: "body_too_short" };
  }

  return {
    ok: true,
    article: {
      canonicalUrl: fields.canonicalUrl,
      title,
      imageUrl,
      publishedAt: publishedAt.toISOString(),
      text,
    },
  };
}

function cleanText(text: string) {
  return text
    .replace(/[\u200B\u2060\uFEFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
