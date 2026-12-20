import "server-only";
import { OpenTelemetry } from "@ai-sdk/otel";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { NodeSDK } from "@opentelemetry/sdk-node";
import { PostHogSpanProcessor } from "@posthog/ai/otel";
import { registerTelemetry } from "ai";

// Next.js can load this module from more than one bundle (instrumentation and route handlers).
// The OpenTelemetry SDK must start once per process, so the processor is shared through globalThis.
const globalForPostHog = globalThis as typeof globalThis & {
  posthogSpanProcessor?: PostHogSpanProcessor | null;
};

function setup(): PostHogSpanProcessor | null {
  // A real tracer makes random span ids, which Next.js rejects while prerendering. No AI calls run at build time.
  if (process.env.NEXT_PHASE === "phase-production-build") return null;

  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  if (!token) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
      );
    }
    return null;
  }

  const processor = new PostHogSpanProcessor({
    projectToken: token,
    host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
  });

  new NodeSDK({
    resource: resourceFromAttributes({ "service.name": "skew-news" }),
    spanProcessors: [processor],
  }).start();

  registerTelemetry(
    new OpenTelemetry({
      enrichSpan: ({ runtimeContext }) => ({
        "posthog.distinct_id":
          typeof runtimeContext?.distinctId === "string"
            ? runtimeContext.distinctId
            : undefined,
        $ai_session_id:
          typeof runtimeContext?.sessionId === "string"
            ? runtimeContext.sessionId
            : undefined,
      }),
    }),
  );

  return processor;
}

if (globalForPostHog.posthogSpanProcessor === undefined) {
  globalForPostHog.posthogSpanProcessor = setup();
}

/** Sends queued AI spans. Request handlers are torn down early, so await this before responding. */
export async function flushPostHogTraces(): Promise<void> {
  await globalForPostHog.posthogSpanProcessor?.forceFlush().catch(() => {});
}
