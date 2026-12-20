import { en, type Text } from "@/lib/i18n/en";
import { fr } from "@/lib/i18n/fr";
import type { Language } from "@/lib/supabase/types";

export type { Language };

const texts: Record<Language, Text> = { en, fr };
const locales: Record<Language, string> = { en: "en-US", fr: "fr-FR" };

/** Interface text. Article text and analysis are stored in their own language. */
export function getText(language: Language): Text {
  return texts[language];
}

export function homePath(language: Language) {
  return language === "fr" ? "/fr" : "/";
}

/** UTC, so the label is the same wherever it is rendered. */
export function formatDate(
  date: string | Date,
  language: Language,
  dateStyle: "medium" | "full" = "medium",
) {
  return new Intl.DateTimeFormat(locales[language], {
    dateStyle,
    timeZone: "UTC",
  }).format(new Date(date));
}

/** Rounds a value from 0 to 100. French puts a non-breaking space before "%". */
export function formatPercentage(value: number, language: Language) {
  return `${Math.round(value)}${language === "fr" ? "\u00a0" : ""}%`;
}
