import "server-only";

export const ANALYSIS_MODEL = "gpt-6.1-terra";

export const EMBEDDING_MODEL = "text-embedding-3-small";
/** Must match the `embedding` column in supabase/schema.sql. */
export const EMBEDDING_DIMENSIONS = 1536;
/** Includes the SDK's own retries. */
export const EMBEDDING_TIMEOUT_MS = 15_000;

const DEFAULT_BATCH_SIZE = 5;
const MAX_BATCH_SIZE = 10;

/** Longer text is cut, to limit the cost of one article. */
export const MAX_TEXT_LENGTH = 40_000;

/** Each article gets a second attempt only when the first output is invalid. */
export const MAX_ATTEMPTS = 2;
/** Includes the SDK's own retries. */
export const ATTEMPT_TIMEOUT_MS = 45_000;

/** No batch is started after this, so a run ends within Vercel's 300 seconds. */
export const ANALYSIS_TIME_LIMIT_MS = 175_000;

/** Articles analyzed at the same time. */
export function getBatchSize(): number {
  const size = Number(process.env.ANALYSIS_BATCH_SIZE || DEFAULT_BATCH_SIZE);
  if (!Number.isInteger(size) || size < 1) return DEFAULT_BATCH_SIZE;
  return Math.min(size, MAX_BATCH_SIZE);
}
