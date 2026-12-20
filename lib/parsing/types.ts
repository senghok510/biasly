export type RejectionReason =
  | "not_article_url"
  | "missing_title"
  | "generic_title"
  | "invalid_image_url"
  | "invalid_published_date"
  | "invalid_canonical_url"
  | "license_not_cc_by"
  | "body_too_short";

export type ParsedArticle = {
  canonicalUrl: string;
  title: string;
  imageUrl: string;
  /** ISO date. */
  publishedAt: string;
  /** Plain text, with a blank line between paragraphs. */
  text: string;
};

export type ArticleResult =
  | { ok: true; article: ParsedArticle }
  | { ok: false; reason: RejectionReason };

export type StoryLinks = {
  /** Article URLs in page order, without repeats. */
  articleUrls: string[];
  rejectedUrls: string[];
};

/** What each supported source must provide. */
export type SourceParser = {
  findStoryLinks(html: string, pageUrl: string): StoryLinks;
  parseArticle(html: string, pageUrl: string): ArticleResult;
};
