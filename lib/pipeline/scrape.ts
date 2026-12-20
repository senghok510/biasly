import "server-only";
import { getParser } from "@/lib/parsing";
import type { RejectionReason } from "@/lib/parsing/types";
import {
  createFirecrawlClient,
  StopRunError,
  type FirecrawlClient,
  type StopReason,
} from "@/lib/scraping/firecrawl";
import { RUN_TIME_LIMIT_MS } from "@/lib/scraping/limits";
import { getExistingUrls, insertArticle } from "@/lib/supabase/queries/articles";
import { writeLog } from "@/lib/supabase/queries/logs";
import { getActiveSources } from "@/lib/supabase/queries/sources";
import type { LogLevel, Row } from "@/lib/supabase/types";

type Source = Row<"sources">;

export type ScrapeOptions = {
  /** Defaults to every active source. */
  sourceNames?: string[];
  /** Valid new articles to save for each source. */
  articlesPerSource: number;
  maxPagesPerSource: number;
};

export type ScrapeSummary = {
  /** `partial` means there were errors or the run stopped early. */
  status: "completed" | "partial" | "failed";
  sourcesChecked: number;
  candidatesFound: number;
  candidatesRejected: number;
  duplicatesSkipped: number;
  detailPagesScraped: number;
  articlesInserted: number;
  articlesRejected: number;
  articlesFailed: number;
  estimatedCreditsUsed: number;
  durationMs: number;
  rejectionReasons: Partial<Record<RejectionReason, number>>;
  errors: { source: string; message: string }[];
  stoppedEarly: StopReason | null;
};

export class UnknownSourceError extends Error {}

const LOG_LEVELS = {
  completed: "info",
  partial: "warn",
  failed: "error",
} as const satisfies Record<ScrapeSummary["status"], LogLevel>;

type Run = {
  options: ScrapeOptions;
  firecrawl: FirecrawlClient;
  summary: ScrapeSummary;
};

/** Adds new articles from source homepages. Never changes stored articles. */
export async function runScrape(
  options: ScrapeOptions,
): Promise<ScrapeSummary> {
  const startedAt = Date.now();
  const sources = selectSources(await getActiveSources(), options.sourceNames);
  const firecrawl = createFirecrawlClient(startedAt + RUN_TIME_LIMIT_MS);
  const summary = emptySummary();
  const run: Run = { options, firecrawl, summary };

  log(`Started. Sources: ${sources.map(({ name }) => name).join(", ") || "none"}`);
  if (sources.length === 0) {
    await recordError(run, "all", "There are no active sources");
  }

  for (const source of sources) {
    try {
      await scrapeSource(run, source);
    } catch (error) {
      await recordError(run, source.name, errorMessage(error));
      if (error instanceof StopRunError) {
        summary.stoppedEarly = error.reason;
        break;
      }
    }
  }

  summary.estimatedCreditsUsed = firecrawl.creditsUsed();
  summary.durationMs = Date.now() - startedAt;
  if (summary.sourcesChecked === 0) summary.status = "failed";
  else if (summary.errors.length > 0) summary.status = "partial";

  const message = `Scrape ${summary.status}`;
  log(message, summary);
  await writeLog({
    pipeline: "scrape",
    level: LOG_LEVELS[summary.status],
    message,
    details: summary,
  });
  return summary;
}

async function scrapeSource(run: Run, source: Source) {
  const { options, firecrawl, summary } = run;
  log(`${source.name}: started`);

  // Checked first, so an unsupported source costs no credits.
  const parser = getParser(source.parser_strategy);
  if (!parser) {
    throw new Error(`No parser for strategy "${source.parser_strategy}"`);
  }

  const homepage = await firecrawl.fetchHtml(source.listing_url, {
    fresh: true,
  });
  summary.sourcesChecked += 1;
  log(`${source.name}: homepage fetched`);

  const { articleUrls, rejectedUrls } = parser.findStoryLinks(
    homepage,
    source.listing_url,
  );
  summary.candidatesFound += articleUrls.length + rejectedUrls.length;
  summary.candidatesRejected += rejectedUrls.length;
  countRejections(summary, "not_article_url", rejectedUrls.length);
  log(
    `${source.name}: ${articleUrls.length} article links found, ${rejectedUrls.length} other links rejected`,
  );
  if (articleUrls.length === 0) {
    throw new Error("No article links found; the homepage may have changed");
  }

  const existing = await getExistingUrls(articleUrls);
  const newUrls = articleUrls.filter((url) => !existing.has(url));
  const duplicates = articleUrls.length - newUrls.length;
  summary.duplicatesSkipped += duplicates;
  log(`${source.name}: ${duplicates} already stored, ${newUrls.length} new`);

  let inserted = 0;
  for (const url of newUrls.slice(0, options.maxPagesPerSource)) {
    if (inserted >= options.articlesPerSource) break;

    try {
      const html = await firecrawl.fetchHtml(url);
      summary.detailPagesScraped += 1;

      const result = parser.parseArticle(html, url);
      if (!result.ok) {
        summary.articlesRejected += 1;
        countRejections(summary, result.reason, 1);
        log(`${source.name}: rejected ${url} (${result.reason})`);
        continue;
      }

      const { article } = result;
      if (await isStoredElsewhere(url, article.canonicalUrl)) {
        summary.duplicatesSkipped += 1;
        log(`${source.name}: already stored ${url}`);
        continue;
      }

      const { status } = await insertArticle({
        source_id: source.id,
        original_url: url,
        canonical_url: article.canonicalUrl,
        title: article.title,
        image_url: article.imageUrl,
        published_at: article.publishedAt,
        raw_text: article.text,
      });
      if (status === "duplicate") {
        summary.duplicatesSkipped += 1;
        log(`${source.name}: already stored ${url}`);
        continue;
      }

      inserted += 1;
      summary.articlesInserted += 1;
      log(`${source.name}: inserted ${url}`);
    } catch (error) {
      if (error instanceof StopRunError) throw error;
      summary.articlesFailed += 1;
      await recordError(run, source.name, `${url}: ${errorMessage(error)}`);
    }
  }
  log(`${source.name}: finished with ${inserted} new articles`);
}

/** The page's own URL was already checked before it was fetched. */
async function isStoredElsewhere(url: string, canonicalUrl: string) {
  if (canonicalUrl === url) return false;
  return (await getExistingUrls([canonicalUrl])).size > 0;
}

function selectSources(active: Source[], names?: string[]): Source[] {
  if (!names) return active;

  const key = (name: string) => name.trim().normalize().toLowerCase();
  const wanted = new Set(names.map(key));
  const selected = active.filter(({ name }) => wanted.has(key(name)));
  const found = new Set(selected.map(({ name }) => key(name)));
  const unknown = names.filter((name) => !found.has(key(name)));

  if (unknown.length > 0) {
    const available = active.map(({ name }) => name).join(", ") || "none";
    throw new UnknownSourceError(
      `Not an active source: ${unknown.join(", ")}. Available: ${available}`,
    );
  }
  return selected;
}

function emptySummary(): ScrapeSummary {
  return {
    status: "completed",
    sourcesChecked: 0,
    candidatesFound: 0,
    candidatesRejected: 0,
    duplicatesSkipped: 0,
    detailPagesScraped: 0,
    articlesInserted: 0,
    articlesRejected: 0,
    articlesFailed: 0,
    estimatedCreditsUsed: 0,
    durationMs: 0,
    rejectionReasons: {},
    errors: [],
    stoppedEarly: null,
  };
}

function countRejections(
  { rejectionReasons }: ScrapeSummary,
  reason: RejectionReason,
  count: number,
) {
  if (count === 0) return;
  rejectionReasons[reason] = (rejectionReasons[reason] ?? 0) + count;
}

async function recordError({ summary }: Run, source: string, message: string) {
  summary.errors.push({ source, message });
  console.error(`[scrape] ${source}: ${message}`);
  await writeLog({
    pipeline: "scrape",
    level: "error",
    message,
    details: { source },
  });
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unknown error";
}

function log(message: string, details?: ScrapeSummary) {
  console.log(`[scrape] ${message}`, ...(details ? [details] : []));
}
