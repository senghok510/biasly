import "server-only";
import { getSupabase, queryError } from "@/lib/supabase/server";
import type { Insert, Language, Row } from "@/lib/supabase/types";

type ArticleSource = Pick<Row<"sources">, "id" | "name" | "logo_url" | "language">;

export type AnalyzedArticle = Row<"articles"> & {
  source: ArticleSource;
  analysis: Omit<Row<"article_analyses">, "embedding">;
};

/** For lists. Full text is for signed-in readers, so it is left out. */
export type AnalyzedArticleSummary = Omit<AnalyzedArticle, "raw_text">;

export type PendingArticle = Pick<
  Row<"articles">,
  "id" | "title" | "raw_text"
> & {
  language: Language;
  /** Set when the analysis is saved and only the embedding is missing. */
  summary: string | null;
};

/** More URLs than this in one filter can make the request too long. */
const URLS_PER_QUERY = 15;
const DEFAULT_LIST_LIMIT = 12;
/** Cosine similarity. Weaker matches are not shown as related. */
const MIN_SIMILARITY = 0.25;
const IDS_PER_PAGE = 1000;
const UNIQUE_VIOLATION = "23505";
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// Inner joins drop articles whose analysis was deleted. Columns are listed to
// leave out `embedding`, which is large and never displayed.
const SOURCE_AND_ANALYSIS =
  "source:sources!inner(id, name, logo_url, language), analysis:article_analyses!inner(id, article_id, summary, sentiment_score, sentiment_label, bias_label, left_percentage, center_percentage, right_percentage, bias_score, confidence, framing_notes, loaded_terms, disclaimer, model, created_at)";
const ARTICLE_SUMMARY =
  `id, source_id, original_url, canonical_url, title, image_url, published_at, scraped_at, analyzed_at, ${SOURCE_AND_ANALYSIS}` as const;

/** The newest articles in one language. */
export async function getAnalyzedArticles(
  language: Language,
  limit = DEFAULT_LIST_LIMIT,
): Promise<AnalyzedArticleSummary[]> {
  const sources = await getSupabase()
    .from("sources")
    .select("id")
    .eq("language", language);
  if (sources.error) throw queryError("load sources", sources.error);

  const { data, error } = await getSupabase()
    .from("articles")
    .select(ARTICLE_SUMMARY)
    .in(
      "source_id",
      sources.data.map(({ id }) => id),
    )
    .not("analyzed_at", "is", null)
    .order("published_at", { ascending: false })
    .limit(limit);

  if (error) throw queryError("load analyzed articles", error);
  return data;
}

export async function getAnalyzedArticle(
  id: string,
): Promise<AnalyzedArticle | null> {
  if (!UUID.test(id)) return null;

  const { data, error } = await getSupabase()
    .from("articles")
    .select(`*, ${SOURCE_AND_ANALYSIS}`)
    .eq("id", id)
    .not("analyzed_at", "is", null)
    .maybeSingle();

  if (error) throw queryError("load article", error);
  return data;
}

/** A light check that loads no article content. */
export async function isAnalyzedArticle(id: string): Promise<boolean> {
  if (!UUID.test(id)) return false;

  const { data, error } = await getSupabase()
    .from("articles")
    .select("id, article_analyses!inner(id)")
    .eq("id", id)
    .not("analyzed_at", "is", null)
    .maybeSingle();

  if (error) throw queryError("check article", error);
  return data !== null;
}

/** Returns the given URLs that are stored as an original or canonical URL. */
export async function getExistingUrls(urls: string[]): Promise<Set<string>> {
  const uniqueUrls = [...new Set(urls)];
  const existing = new Set<string>();

  for (let i = 0; i < uniqueUrls.length; i += URLS_PER_QUERY) {
    const chunk = uniqueUrls.slice(i, i + URLS_PER_QUERY);
    const matches = await Promise.all([
      findUrls("original_url", chunk),
      findUrls("canonical_url", chunk),
    ]);
    for (const url of matches.flat()) existing.add(url);
  }

  return existing;
}

async function findUrls(
  column: "original_url" | "canonical_url",
  urls: string[],
): Promise<string[]> {
  const { data, error } = await getSupabase()
    .from("articles")
    .select("original_url, canonical_url")
    .filter(column, "in", `(${urls.map(quoteFilterValue).join(",")})`);

  if (error) throw queryError("check existing URLs", error);
  return data.flatMap((row) => row[column] ?? []);
}

/** `.in()` does not escape quotes, so one odd URL would break its whole chunk. */
function quoteFilterValue(value: string) {
  return `"${value.replace(/["\\]/g, "\\$&")}"`;
}

export type InsertArticleResult =
  | { status: "inserted"; id: string }
  | { status: "duplicate" };

export async function insertArticle(
  article: Omit<Insert<"articles">, "id" | "analyzed_at">,
): Promise<InsertArticleResult> {
  const { data, error } = await getSupabase()
    .from("articles")
    .insert(article)
    .select("id")
    .single();

  if (error?.code === UNIQUE_VIOLATION) return { status: "duplicate" };
  if (error) throw queryError("insert article", error);
  return { status: "inserted", id: data.id };
}

/** Returns the given articles that still need an analysis or an embedding. */
export async function getPendingArticles(
  articleIds: string[],
): Promise<PendingArticle[]> {
  const { data, error } = await getSupabase()
    .from("articles")
    .select(
      "id, title, raw_text, source:sources!inner(language), analysis:article_analyses(summary, embedding)",
    )
    .in("id", articleIds);

  if (error) throw queryError("load pending articles", error);
  return data
    .filter(({ analysis }) => !analysis?.embedding)
    .map(({ id, title, raw_text, source, analysis }) => ({
      id,
      title,
      raw_text,
      language: source.language,
      summary: analysis?.summary ?? null,
    }));
}

/**
 * IDs of every article without an embedding or without an analysis row, in that
 * order, oldest first. Does not use `analyzed_at`, which stays set when an
 * analysis is deleted by hand.
 */
export async function getPendingArticleIds(
  articleIds?: string[],
): Promise<string[]> {
  const missingEmbedding = await readAllPages(async (from, to) => {
    let query = getSupabase()
      .from("article_analyses")
      .select("article_id")
      .is("embedding", null)
      .order("created_at")
      .order("article_id")
      .range(from, to);
    if (articleIds) query = query.in("article_id", articleIds);

    const { data, error } = await query;
    if (error) throw queryError("load articles without an embedding", error);
    return data.map(({ article_id }) => article_id);
  });

  const missingAnalysis = await readAllPages(async (from, to) => {
    let query = getSupabase()
      .from("articles")
      .select("id, article_analyses(id)")
      .is("article_analyses", null)
      .order("scraped_at")
      .order("id")
      .range(from, to);
    if (articleIds) query = query.in("id", articleIds);

    const { data, error } = await query;
    if (error) throw queryError("load pending article IDs", error);
    return data.map(({ id }) => id);
  });

  return [...new Set([...missingEmbedding, ...missingAnalysis])];
}

/** Supabase limits how many rows one request returns. */
async function readAllPages(
  readPage: (from: number, to: number) => Promise<string[]>,
): Promise<string[]> {
  const ids: string[] = [];
  while (true) {
    const page = await readPage(ids.length, ids.length + IDS_PER_PAGE - 1);
    if (page.length === 0) return ids;
    ids.push(...page);
  }
}

/** In pgvector's text format, or null if there is none yet. */
export async function getArticleEmbedding(
  articleId: string,
): Promise<string | null> {
  const { data, error } = await getSupabase()
    .from("article_analyses")
    .select("embedding")
    .eq("article_id", articleId)
    .maybeSingle();

  if (error) throw queryError("load embedding", error);
  return data?.embedding ?? null;
}

/** Up to five other articles in the same language, closest in meaning first. */
export async function getRelatedArticles(
  articleId: string,
  embedding: string,
): Promise<AnalyzedArticleSummary[]> {
  const matches = await getSupabase().rpc("match_related_articles", {
    current_article_id: articleId,
    query_embedding: embedding,
  });
  if (matches.error) throw queryError("find related articles", matches.error);

  const ids = matches.data
    .filter(({ distance }) => 1 - distance >= MIN_SIMILARITY)
    .map(({ article_id }) => article_id);
  if (ids.length === 0) return [];

  const { data, error } = await getSupabase()
    .from("articles")
    .select(ARTICLE_SUMMARY)
    .in("id", ids);

  if (error) throw queryError("load related articles", error);
  return data.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}
