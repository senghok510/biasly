import { randomUUID } from "node:crypto";
import { z } from "zod";
import { getPostHogClient } from "@/lib/posthog-server";
import { flushPostHogTraces } from "@/lib/posthog-otel";
import { flushPostHogLogs, logPostHog } from "@/lib/posthog-logs";
import { hasAdminSecret } from "@/lib/admin-auth";
import { runAnalysis } from "@/lib/pipeline/analyze";
import { parseJson } from "@/lib/request-json";

// Vercel's Hobby limit, in seconds. Next.js needs a literal value here.
export const maxDuration = 300;

const MAX_SELECTED_ARTICLES = 50;

const analyzeRequest = z.strictObject({
  articleIds: z.array(z.guid()).min(1).max(MAX_SELECTED_ARTICLES).optional(),
  limit: z.int().min(1).optional(),
});

export async function POST(request: Request) {
  if (!hasAdminSecret(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = analyzeRequest.safeParse(parseJson(await request.text()));
  if (!body.success) {
    return Response.json(
      { error: "Invalid request", details: z.prettifyError(body.error) },
      { status: 400 },
    );
  }

  try {
    const summary = await runAnalysis(body.data);
    // Route handlers are torn down after responding, so send the queued AI spans first.
    await flushPostHogTraces();
    logPostHog(
      summary.status === "failed" ? "error" : "info",
      "Analysis run finished",
      {
        status: summary.status,
        articles_selected: summary.articlesSelected,
        articles_analyzed: summary.articlesAnalyzed,
        articles_failed: summary.articlesFailed,
        duration_ms: summary.durationMs,
      },
    );
    await flushPostHogLogs();
    // Admin-triggered, so there is no end user: the event is personless.
    const posthog = getPostHogClient();
    posthog?.capture({
      distinctId: randomUUID(),
      event: "analysis_run_completed",
      properties: {
        $process_person_profile: false,
        status: summary.status,
        model: summary.model,
        articles_selected: summary.articlesSelected,
        articles_analyzed: summary.articlesAnalyzed,
        articles_backfilled: summary.articlesBackfilled,
        articles_failed: summary.articlesFailed,
        input_tokens: summary.inputTokens,
        output_tokens: summary.outputTokens,
        embedding_tokens: summary.embeddingTokens,
        duration_ms: summary.durationMs,
        stopped_early: summary.stoppedEarly,
      },
    });
    await posthog?.flush().catch(() => {});
    return Response.json(summary, {
      status: summary.status === "failed" ? 502 : 200,
    });
  } catch (error) {
    console.error("[analyze] Failed:", error);
    logPostHog("error", "Analysis run crashed", {
      error_type: error instanceof Error ? error.name : "unknown",
    });
    await flushPostHogLogs();
    return Response.json({ error: "Analysis failed" }, { status: 500 });
  }
}
