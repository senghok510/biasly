import "server-only";
import { setTimeout as sleep } from "node:timers/promises";
import { z } from "zod";
import {
  DEFAULT_RETRY_WAIT_MS,
  PAGE_TIMEOUT_MS,
  REQUEST_INTERVAL_MS,
} from "@/lib/scraping/limits";

const SCRAPE_URL = "https://api.firecrawl.dev/v2/scrape";
/** Lets Firecrawl report its own timeout before we give up on the request. */
const CLIENT_TIMEOUT_MS = PAGE_TIMEOUT_MS + 5_000;
/** Firecrawl does not charge for pages that blocked it. */
const UNBILLED_PAGE_STATUSES = [401, 403, 429];

const scrapeResponse = z.object({
  success: z.literal(true),
  data: z.object({
    rawHtml: z.string().nullish(),
    metadata: z.object({ statusCode: z.number() }),
  }),
});

export type StopReason = "out_of_credits" | "unauthorized" | "time_limit";

/** The whole run must stop. Any other error affects only one page. */
export class StopRunError extends Error {
  constructor(
    readonly reason: StopReason,
    message: string,
  ) {
    super(message);
  }
}

export type FirecrawlClient = {
  /** Returns the page's HTML. `fresh` skips Firecrawl's cached copy. */
  fetchHtml(url: string, options?: { fresh?: boolean }): Promise<string>;
  /** An estimate, because Firecrawl does not report the cost of a scrape. */
  creditsUsed(): number;
};

/** Use one client per run: it spaces out requests and counts credits. */
export function createFirecrawlClient(deadline: number): FirecrawlClient {
  const apiKey = process.env.FIRECRAWL_API_KEY;
  if (!apiKey) throw new Error("Missing environment variable: FIRECRAWL_API_KEY");

  let nextRequestAt = 0;
  let credits = 0;

  async function waitUntil(time: number) {
    if (Math.max(time, Date.now()) >= deadline) {
      throw new StopRunError("time_limit", "The run reached its time limit");
    }
    await sleep(Math.max(0, time - Date.now()));
  }

  async function request(url: string, fresh: boolean) {
    await waitUntil(nextRequestAt);
    nextRequestAt = Date.now() + REQUEST_INTERVAL_MS;

    return fetch(SCRAPE_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        url,
        formats: ["rawHtml"],
        proxy: "basic",
        timeout: PAGE_TIMEOUT_MS,
        ...(fresh && { maxAge: 0 }),
      }),
      signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
    });
  }

  return {
    async fetchHtml(url, { fresh = false } = {}) {
      let response = await request(url, fresh);
      if (response.status === 429) {
        const wait = retryWait(response);
        console.warn(`[scrape] Firecrawl rate limit: retrying in ${wait / 1000}s`);
        nextRequestAt = Math.max(nextRequestAt, Date.now() + wait);
        response = await request(url, fresh);
      }

      if (response.status === 402) {
        throw new StopRunError("out_of_credits", "Firecrawl is out of credits");
      }
      if (response.status === 401) {
        throw new StopRunError("unauthorized", "Firecrawl rejected the API key");
      }
      if (!response.ok) {
        throw new Error(`Firecrawl returned HTTP ${response.status}`);
      }

      const result = scrapeResponse.safeParse(await response.json());
      if (!result.success) {
        throw new Error("Firecrawl returned an unexpected response");
      }

      const { rawHtml, metadata } = result.data.data;
      const { statusCode } = metadata;
      if (!UNBILLED_PAGE_STATUSES.includes(statusCode)) credits += 1;

      if (statusCode < 200 || statusCode > 299) {
        throw new Error(`The page returned HTTP ${statusCode}`);
      }
      if (!rawHtml) throw new Error("The page was empty");
      return rawHtml;
    },
    creditsUsed: () => credits,
  };
}

/** Retry-After is either a number of seconds or a date. */
function retryWait(response: Response): number {
  const header = response.headers.get("retry-after")?.trim();
  if (!header) return DEFAULT_RETRY_WAIT_MS;

  const seconds = Number(header);
  const wait = Number.isNaN(seconds)
    ? Date.parse(header) - Date.now()
    : seconds * 1000;
  return Number.isNaN(wait) ? DEFAULT_RETRY_WAIT_MS : Math.max(0, wait);
}
