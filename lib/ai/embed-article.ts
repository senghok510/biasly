import "server-only";
import { openai } from "@ai-sdk/openai";
import { embed } from "ai";
import {
  EMBEDDING_DIMENSIONS,
  EMBEDDING_MODEL,
  EMBEDDING_TIMEOUT_MS,
} from "@/lib/ai/limits";
import { describeOpenAIError, type OpenAIStopReason } from "@/lib/ai/openai-errors";

export type EmbedArticleResult =
  /** `embedding` is in pgvector's text format. */
  | { ok: true; embedding: string; tokens: number }
  | {
      ok: false;
      message: string;
      stopReason: OpenAIStopReason | null;
      tokens: number;
    };

/**
 * Uses the summary rather than the full text, which could be too long for the
 * model. Never throws.
 */
export async function embedArticle(article: {
  title: string;
  summary: string;
}): Promise<EmbedArticleResult> {
  try {
    const { embedding, usage } = await embed({
      model: openai.embedding(EMBEDDING_MODEL),
      value: `${article.title}\n\n${article.summary}`,
      abortSignal: AbortSignal.timeout(EMBEDDING_TIMEOUT_MS),
      telemetry: { functionId: "embed-article" },
    });
    // The provider reports NaN when the response has no usage.
    const tokens = usage.tokens || 0;

    if (
      embedding.length !== EMBEDDING_DIMENSIONS ||
      !embedding.every(Number.isFinite)
    ) {
      return { ok: false, message: "Invalid embedding", stopReason: null, tokens };
    }
    return { ok: true, embedding: JSON.stringify(embedding), tokens };
  } catch (error) {
    return { ok: false, tokens: 0, ...describeOpenAIError(error, "Embedding") };
  }
}
