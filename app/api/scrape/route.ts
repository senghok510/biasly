import { randomUUID } from "node:crypto";
import { z } from "zod";
import { getPostHogClient } from "@/lib/posthog-server";
import { flushPostHogLogs, logPostHog } from "@/lib/posthog-logs";
import { hasAdminSecret } from "@/lib/admin-auth";
import { runScrape, UnknownSourceError } from "@/lib/pipeline/scrape";
import { parseJson } from "@/lib/request-json";
import {
  DEFAULT_ARTICLES_PER_SOURCE,
  MANUAL_PAGES_PER_SOURCE,
  MAX_ARTICLES_PER_SOURCE,
} from "@/lib/scraping/limits";

// Vercel's Hobby limit, in seconds. Next.js needs a literal value here.
export const maxDuration = 300;

const scrapeRequest = z.strictObject({
  sources: z.array(z.string().trim().min(1)).min(1).optional(),
  articlesPerSource: z
    .int()
    .min(1)
    .max(MAX_ARTICLES_PER_SOURCE)
    .default(DEFAULT_ARTICLES_PER_SOURCE),
});

export async function POST(request: Request) {
  if (!hasAdminSecret(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = scrapeRequest.safeParse(parseJson(await request.text()));
  if (!body.success) {
    return Response.json(
      { error: "Invalid request", details: z.prettifyError(body.error) },
      { status: 400 },
    );
  }

  try {
    const summary = await runScrape({
      sourceNames: body.data.sources,
      articlesPerSource: body.data.articlesPerSource,
      maxPagesPerSource: MANUAL_PAGES_PER_SOURCE,
    });
    logPostHog(
      summary.status === "failed" ? "error" : "info",
      "Scrape run finished",
      {
        status: summary.status,
        sources_checked: summary.sourcesChecked,
        articles_inserted: summary.articlesInserted,
        articles_failed: summary.articlesFailed,
        duration_ms: summary.durationMs,
      },
    );
    await flushPostHogLogs();
    // Admin-triggered, so there is no end user: the event is personless.
    const posthog = getPostHogClient();
    posthog?.capture({
      distinctId: randomUUID(),
      event: "scrape_run_completed",
      properties: {
        $process_person_profile: false,
        status: summary.status,
        sources_checked: summary.sourcesChecked,
        articles_inserted: summary.articlesInserted,
        articles_rejected: summary.articlesRejected,
        articles_failed: summary.articlesFailed,
        duplicates_skipped: summary.duplicatesSkipped,
        estimated_credits_used: summary.estimatedCreditsUsed,
        duration_ms: summary.durationMs,
        stopped_early: summary.stoppedEarly,
      },
    });
    await posthog?.flush().catch(() => {});
    return Response.json(summary, {
      status: summary.status === "failed" ? 502 : 200,
    });
  } catch (error) {
    if (error instanceof UnknownSourceError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    console.error("[scrape] Failed:", error);
    logPostHog("error", "Scrape run crashed", {
      error_type: error instanceof Error ? error.name : "unknown",
    });
    await flushPostHogLogs();
    return Response.json({ error: "Scrape failed" }, { status: 500 });
  }
}
