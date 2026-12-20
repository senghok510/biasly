"use client";

import { Show, UserButton, useUser } from "@clerk/nextjs";
import Link from "next/link";
import posthog from "posthog-js";
import { Suspense, useEffect } from "react";
import { buttonVariants } from "@/components/ui/button";
import { getText, homePath, type Language } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// "Connexion" needs more room than "Login" on phones.
const slotWidths: Record<Language, string> = {
  en: "w-20 sm:w-28 lg:w-32",
  fr: "w-24 sm:w-28 lg:w-32",
};

/**
 * Ties PostHog to the Clerk session. Identifies with the Clerk user id (never an
 * email) once a session is present, including on a refresh of a signed-in page,
 * and resets when the user signs out. The header is on every page, so this runs
 * wherever a session can be seen.
 */
function usePostHogIdentity() {
  const { isLoaded, isSignedIn, user } = useUser();

  const userId = isSignedIn ? user.id : null;
  const email = isSignedIn ? user.primaryEmailAddress?.emailAddress : undefined;
  const name = isSignedIn ? user.fullName : null;

  // Syncs an external system (the PostHog SDK) with Clerk's session state.
  useEffect(() => {
    // Nothing to do until Clerk has loaded and PostHog is configured.
    if (!isLoaded || !posthog.__loaded) return;

    // The SDK persists identity, so its own state tells whether this page load
    // still has to identify (the header remounts on every navigation).
    const isIdentified = posthog.get_property("$user_state") === "identified";

    if (userId) {
      if (isIdentified && posthog.get_distinct_id() === userId) return;
      // Switching directly between accounts starts from a clean identity.
      if (isIdentified) posthog.reset();
      // Email and name are person properties, never event properties.
      posthog.identify(userId, {
        ...(email ? { email } : {}),
        ...(name ? { name } : {}),
      });
    } else if (isIdentified) {
      // Only the transition out of an identified session resets; an anonymous
      // page load keeps its anonymous id and history.
      posthog.reset();
    }
  }, [isLoaded, userId, email, name]);
}

/** Login link or user menu. The slot keeps its size while the session loads. */
export function HeaderAuth({ language }: { language: Language }) {
  usePostHogIdentity();

  return (
    <div className={cn("flex h-10.5 items-center justify-end", slotWidths[language])}>
      <Suspense>
        <Show when="signed-out">
          <Link
            href={{
              pathname: "/sign-in",
              // Returns French readers to their own home page.
              query:
                language === "fr" ? { redirect_url: homePath("fr") } : undefined,
            }}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-10.5 w-full border-muted px-2 text-body-sm hover:border-ink",
            )}
          >
            {getText(language).header.login}
          </Link>
        </Show>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </Suspense>
    </div>
  );
}
