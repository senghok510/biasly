"use client";

import Link from "next/link";
import posthog from "posthog-js";
import type { ComponentProps } from "react";

type TrackedLinkProps = ComponentProps<typeof Link> & {
  /** snake_case PostHog event name, captured when the link is clicked. */
  event: string;
  /** Plain, serializable, non-PII properties for the event. */
  eventProperties?: Record<string, string | number | boolean | null>;
};

/** A next/link that captures a PostHog event on click. */
export function TrackedLink({
  event,
  eventProperties,
  onClick,
  ...props
}: TrackedLinkProps) {
  return (
    <Link
      {...props}
      onClick={(clickEvent) => {
        if (posthog.__loaded) posthog.capture(event, eventProperties);
        onClick?.(clickEvent);
      }}
    />
  );
}
