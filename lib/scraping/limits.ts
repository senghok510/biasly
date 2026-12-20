/** Firecrawl's free plan has 1,000 credits a month; see AGENTS.md section 9. */
export const DEFAULT_ARTICLES_PER_SOURCE = 5;
export const MAX_ARTICLES_PER_SOURCE = 10;

/** Article pages fetched per source, including ones that are then rejected. */
export const MANUAL_PAGES_PER_SOURCE = 10;
export const DAILY_PAGES_PER_SOURCE = 5;

/**
 * Time between the start of requests. Global Voices asks crawlers for 10
 * seconds, and Firecrawl's free plan allows 10 requests a minute.
 */
export const REQUEST_INTERVAL_MS = 10_000;

/** No page is started after this, so a run ends within Vercel's 300 seconds. */
export const RUN_TIME_LIMIT_MS = 225_000;

export const PAGE_TIMEOUT_MS = 30_000;
/** Used when a 429 response has no Retry-After header. */
export const DEFAULT_RETRY_WAIT_MS = 30_000;
