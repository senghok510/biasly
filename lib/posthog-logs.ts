import "server-only";
import { SeverityNumber, type AnyValueMap } from "@opentelemetry/api-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";

// Dedicated logger for PostHog Logs. It is deliberately not registered as the global
// OpenTelemetry logger provider, so only lines emitted through `logPostHog` are exported.
// The provider is held on globalThis because Next.js can load this module from several bundles.
const globalForPostHogLogs = globalThis as typeof globalThis & {
  posthogLoggerProvider?: LoggerProvider | null;
};

function setup(): LoggerProvider | null {
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();
  const missing = !token
    ? "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN"
    : !host
      ? "NEXT_PUBLIC_POSTHOG_HOST"
      : null;
  if (missing || !token || !host) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`,
      );
    }
    return null;
  }

  return new LoggerProvider({
    resource: resourceFromAttributes({ "service.name": "skew-news" }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host.replace(/\/+$/, "")}/i/v1/logs`,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }),
      }),
    ],
  });
}

if (globalForPostHogLogs.posthogLoggerProvider === undefined) {
  globalForPostHogLogs.posthogLoggerProvider = setup();
}

const logger = globalForPostHogLogs.posthogLoggerProvider?.getLogger("skew-news");

type LogLevel = "info" | "warn" | "error";

const SEVERITY: Record<LogLevel, SeverityNumber> = {
  info: SeverityNumber.INFO,
  warn: SeverityNumber.WARN,
  error: SeverityNumber.ERROR,
};

/**
 * Sends one line to PostHog Logs. It never throws and never waits on delivery: the batch
 * processor sends in the background. Keep attributes to counts and ids, never secrets,
 * request bodies or user data.
 */
export function logPostHog(
  level: LogLevel,
  body: string,
  attributes?: AnyValueMap,
): void {
  try {
    logger?.emit({
      body,
      severityNumber: SEVERITY[level],
      severityText: level.toUpperCase(),
      attributes,
    });
  } catch {
    // Logging must never break the app.
  }
}

/** Sends queued log lines. Route handlers are torn down early, so await this before responding. */
export async function flushPostHogLogs(): Promise<void> {
  const provider = globalForPostHogLogs.posthogLoggerProvider;
  if (!provider) return;
  // Bounded wait so a slow PostHog host cannot hold up the response.
  await Promise.race([
    provider.forceFlush().catch(() => {}),
    new Promise<void>((resolve) => setTimeout(resolve, 2000)),
  ]);
}
