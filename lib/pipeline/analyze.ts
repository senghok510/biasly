import "server-only";
import { randomUUID } from "node:crypto";
import { analyzeArticle } from "@/lib/ai/analyze-article";
import { embedArticle } from "@/lib/ai/embed-article";
import {
  ANALYSIS_MODEL,
  ANALYSIS_TIME_LIMIT_MS,
  EMBEDDING_MODEL,
  getBatchSize,
  MAX_TEXT_LENGTH,
} from "@/lib/ai/limits";
import type { OpenAIStopReason } from "@/lib/ai/openai-errors";
import { saveAnalysis, saveEmbedding } from "@/lib/supabase/queries/analyses";
import {
  getPendingArticleIds,
  getPendingArticles,
  type PendingArticle,
} from "@/lib/supabase/queries/articles";
import { writeLog } from "@/lib/supabase/queries/logs";
import type { LogLevel } from "@/lib/supabase/types";

export type AnalysisOptions = {
  /** Defaults to every pending article. */
  articleIds?: string[];
  /** Defaults to no limit. */
  limit?: number;
};

export type AnalysisSummary = {
  /** `partial` means there were errors or the run stopped early. */
  status: "completed" | "partial" | "failed";
  model: string;
  embeddingModel: string;
  articlesSelected: number;
  /** New analyses, saved with their embeddings. */
  articlesAnalyzed: number;
  /** Already analyzed, and only missing an embedding. */
  articlesBackfilled: number;
  /** Selected, but missing or already complete. */
  articlesSkipped: number;
  articlesFailed: number;
  /** Not attempted, because the run stopped early. */
  articlesRemaining: number;
  batches: number;
  inputTokens: number;
  outputTokens: number;
  embeddingTokens: number;
  durationMs: number;
  errors: { articleId: string; message: string }[];
  stoppedEarly: OpenAIStopReason | "time_limit" | null;
};

const LOG_LEVELS = {
  completed: "info",
  partial: "warn",
  failed: "error",
} as const satisfies Record<AnalysisSummary["status"], LogLevel>;

/**
 * Analyzes and embeds stored articles that have no analysis, and adds missing
 * embeddings to saved analyses. Never replaces an analysis.
 */
export async function runAnalysis({
  articleIds,
  limit,
}: AnalysisOptions = {}): Promise<AnalysisSummary> {
  const startedAt = Date.now();
  // One AI Observability session per analysis run.
  const sessionId = `analysis-${randomUUID()}`;
  const batchSize = getBatchSize();
  const requestedIds = articleIds && [
    ...new Set(articleIds.map((id) => id.toLowerCase())),
  ];
  const pendingIds = await getPendingArticleIds(requestedIds);
  const ids = pendingIds.slice(0, limit);
  const notPending = requestedIds ? requestedIds.length - pendingIds.length : 0;

  const summary: AnalysisSummary = {
    status: "completed",
    model: ANALYSIS_MODEL,
    embeddingModel: EMBEDDING_MODEL,
    articlesSelected: ids.length + notPending,
    articlesAnalyzed: 0,
    articlesBackfilled: 0,
    articlesSkipped: notPending,
    articlesFailed: 0,
    articlesRemaining: ids.length,
    batches: 0,
    inputTokens: 0,
    outputTokens: 0,
    embeddingTokens: 0,
    durationMs: 0,
    errors: [],
    stoppedEarly: null,
  };
  log(
    `Started with ${ANALYSIS_MODEL} and ${EMBEDDING_MODEL}. ${ids.length} pending articles, ${batchSize} per batch`,
  );

  for (let i = 0; i < ids.length && !summary.stoppedEarly; i += batchSize) {
    if (Date.now() - startedAt >= ANALYSIS_TIME_LIMIT_MS) {
      summary.stoppedEarly = "time_limit";
      break;
    }
    await analyzeBatch(summary, ids.slice(i, i + batchSize), sessionId);
  }

  summary.durationMs = Date.now() - startedAt;
  const succeeded = summary.articlesAnalyzed + summary.articlesBackfilled;
  if (summary.articlesFailed > 0 && succeeded === 0) {
    summary.status = "failed";
  } else if (summary.articlesFailed > 0 || summary.stoppedEarly) {
    summary.status = "partial";
  }

  const message = `Analysis ${summary.status}`;
  log(message, summary);
  await writeLog({
    pipeline: "analyze",
    level: LOG_LEVELS[summary.status],
    message,
    details: summary,
  });
  return summary;
}

async function analyzeBatch(
  summary: AnalysisSummary,
  ids: string[],
  sessionId: string,
) {
  const before = { ...summary };
  summary.batches += 1;
  summary.articlesRemaining -= ids.length;
  log(`Batch ${summary.batches}: started with ${ids.length} articles`);

  try {
    // Checked again, in case another run has completed some of them.
    const articles = await getPendingArticles(ids);
    summary.articlesSkipped += ids.length - articles.length;
    await Promise.all(
      articles.map((article) =>
        article.summary === null
          ? analyzeOne(summary, article, sessionId)
          : backfillOne(summary, article.id, article.title, article.summary),
      ),
    );
  } catch (error) {
    // Only loading can throw, so none of this batch was attempted.
    for (const id of ids) await recordFailure(summary, id, errorMessage(error));
  }

  const analyzed = summary.articlesAnalyzed - before.articlesAnalyzed;
  const backfilled = summary.articlesBackfilled - before.articlesBackfilled;
  const skipped = summary.articlesSkipped - before.articlesSkipped;
  const failed = summary.articlesFailed - before.articlesFailed;
  log(
    `Batch ${summary.batches}: ${analyzed} analyzed, ${backfilled} backfilled, ${skipped} skipped, ${failed} failed`,
  );
}

async function analyzeOne(
  summary: AnalysisSummary,
  { id, title, raw_text, language }: PendingArticle,
  sessionId: string,
) {
  if (raw_text.length > MAX_TEXT_LENGTH) {
    console.warn(`[analyze] ${id}: text cut to ${MAX_TEXT_LENGTH} characters`);
  }

  const result = await analyzeArticle(
    { title, raw_text, language },
    sessionId,
  );
  summary.inputTokens += result.usage.inputTokens;
  summary.outputTokens += result.usage.outputTokens;

  if (!result.ok) {
    summary.stoppedEarly ??= result.stopReason;
    await recordFailure(summary, id, result.message);
    return;
  }

  const embedded = await embedArticle({
    title,
    summary: result.analysis.summary,
  });
  summary.embeddingTokens += embedded.tokens;

  // Without an embedding, the analysis is still saved so it is not paid for
  // twice. The article stays unpublished until a later run adds the embedding.
  if (!embedded.ok) summary.stoppedEarly ??= embedded.stopReason;
  try {
    await saveAnalysis({
      ...result.analysis,
      article_id: id,
      ...(embedded.ok && { embedding: embedded.embedding }),
    });
  } catch (error) {
    await recordFailure(summary, id, errorMessage(error));
    return;
  }
  if (!embedded.ok) {
    await recordFailure(
      summary,
      id,
      `Analysis saved without an embedding: ${embedded.message}`,
    );
    return;
  }

  summary.articlesAnalyzed += 1;
  const { sentiment_label, bias_label, confidence } = result.analysis;
  log(
    `${id}: analyzed (sentiment ${sentiment_label}, framing ${bias_label}, confidence ${confidence})`,
  );
}

async function backfillOne(
  summary: AnalysisSummary,
  id: string,
  title: string,
  articleSummary: string,
) {
  const embedded = await embedArticle({ title, summary: articleSummary });
  summary.embeddingTokens += embedded.tokens;

  if (!embedded.ok) {
    summary.stoppedEarly ??= embedded.stopReason;
    await recordFailure(summary, id, embedded.message);
    return;
  }

  try {
    await saveEmbedding(id, embedded.embedding);
  } catch (error) {
    await recordFailure(summary, id, errorMessage(error));
    return;
  }
  summary.articlesBackfilled += 1;
  log(`${id}: embedding added`);
}

async function recordFailure(
  summary: AnalysisSummary,
  articleId: string,
  message: string,
) {
  summary.articlesFailed += 1;
  summary.errors.push({ articleId, message });
  console.error(`[analyze] ${articleId}: ${message}`);
  await writeLog({
    pipeline: "analyze",
    level: "error",
    message,
    details: { articleId },
  });
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unknown error";
}

function log(message: string, details?: AnalysisSummary) {
  console.log(`[analyze] ${message}`, ...(details ? [details] : []));
}
