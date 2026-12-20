import "server-only";
import { APICallError, RetryError } from "ai";
import { z } from "zod";

/** Problems that would make every later call fail too. */
export type OpenAIStopReason = "unauthorized" | "out_of_quota";

/**
 * OpenAI's own messages are left out, because they can include part of the key.
 */
export function describeOpenAIError(
  error: unknown,
  task: "Analysis" | "Embedding",
): {
  message: string;
  stopReason: OpenAIStopReason | null;
} {
  const cause = RetryError.isInstance(error) ? error.lastError : error;

  if (APICallError.isInstance(cause)) {
    if (cause.statusCode === 401) {
      return { message: "OpenAI rejected the API key", stopReason: "unauthorized" };
    }
    if (errorCode(cause.data) === "insufficient_quota") {
      return { message: "The OpenAI quota is used up", stopReason: "out_of_quota" };
    }
    return {
      message: `OpenAI request failed (status ${cause.statusCode ?? "unknown"})`,
      stopReason: null,
    };
  }

  const name = cause instanceof Error ? cause.name : "unknown error";
  if (name === "AI_LoadAPIKeyError") {
    return { message: "OPENAI_API_KEY is not set", stopReason: "unauthorized" };
  }
  if (name === "TimeoutError" || name === "AbortError") {
    return { message: "OpenAI took too long to respond", stopReason: null };
  }
  return { message: `${task} failed (${name})`, stopReason: null };
}

const errorData = z.object({ error: z.object({ code: z.string() }) });

function errorCode(data: unknown): string | undefined {
  return errorData.safeParse(data).data?.error.code;
}
