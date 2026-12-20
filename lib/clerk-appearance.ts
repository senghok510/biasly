import type { ClerkProvider } from "@clerk/nextjs";
import type { ComponentProps } from "react";

type Appearance = ComponentProps<typeof ClerkProvider>["appearance"];

/** Maps the design tokens in app/globals.css to Clerk's prebuilt components. */
export const clerkAppearance: Appearance = {
  variables: {
    colorPrimary: "var(--color-ink)",
    colorPrimaryForeground: "var(--color-raised)",
    colorForeground: "var(--color-ink)",
    colorMutedForeground: "var(--color-muted)",
    colorBackground: "var(--color-raised)",
    colorMuted: "var(--color-surface)",
    colorInput: "var(--color-raised)",
    colorInputForeground: "var(--color-ink)",
    colorDanger: "var(--color-bias-left)",
    colorRing: "var(--color-bias-right)",
    borderRadius: "var(--radius-sm)",
    fontFamily: "var(--font-poppins), ui-sans-serif, system-ui, sans-serif",
    fontSize: "0.875rem",
  },
};

/** Sign-in and sign-up forms: a flat bordered card that fits narrow screens. */
export const authFormAppearance: Appearance = {
  elements: {
    rootBox: { width: "100%", maxWidth: "25rem" },
    cardBox: {
      width: "100%",
      border: "1px solid var(--color-line)",
      borderRadius: "var(--radius-md)",
      boxShadow: "var(--shadow-sm)",
    },
  },
};
