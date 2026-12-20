import type { Instrumentation } from "next";

export async function register() {
  // Starts AI Observability tracing for the Vercel AI SDK calls. Node only: it needs the OpenTelemetry Node SDK.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("@/lib/posthog-otel");
  }
}

// Next.js calls this for every error thrown while rendering or handling a request on the server
// (server components, route handlers, server actions, proxy), so it is the single server-side hook.
export const onRequestError: Instrumentation.onRequestError = async (
  err,
  request,
  context,
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") {
    return;
  }

  try {
    const { getPostHogClient } = await import("@/lib/posthog-server");
    const posthog = getPostHogClient();
    if (!posthog) {
      return;
    }

    // Tie the error to the browser's PostHog identity when its cookie is present.
    let distinctId: string | undefined;
    const cookieHeader = request.headers.cookie;
    const cookieString = Array.isArray(cookieHeader)
      ? cookieHeader.join("; ")
      : cookieHeader;
    const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
    if (cookieString && token) {
      const match = cookieString.match(
        new RegExp(`ph_${token}_posthog=([^;]+)`),
      );
      if (match) {
        try {
          const parsed = JSON.parse(decodeURIComponent(match[1]));
          if (typeof parsed?.distinct_id === "string") {
            distinctId = parsed.distinct_id;
          }
        } catch {
          // Malformed cookie: fall back to an anonymous id.
        }
      }
    }

    posthog.captureException(err, {
      distinctId,
      properties: {
        $current_url: request.path,
        request_method: request.method,
        router_kind: context.routerKind,
        route_path: context.routePath,
        route_type: context.routeType,
      },
    });
    await posthog.flush().catch(() => {});
  } catch {
    // Error reporting must never break the app.
  }
};
