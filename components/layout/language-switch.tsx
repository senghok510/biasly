import { TrackedLink } from "@/components/analytics/tracked-link";
import { getText, homePath, type Language } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const languages = [
  { code: "en", name: "English" },
  { code: "fr", name: "Français" },
] as const;

/** Each language leads to its own home page. */
export function LanguageSwitch({ language }: { language: Language }) {
  return (
    <nav aria-label={getText(language).languageSwitch}>
      <ul className="flex divide-x divide-raised/40">
        {languages.map(({ code, name }) => {
          const isCurrent = code === language;
          return (
            <li key={code} className="px-2 first:pl-0 last:pr-0">
              <TrackedLink
                event="language_switched"
                eventProperties={{ from_language: language, to_language: code }}
                href={homePath(code)}
                lang={code}
                hrefLang={code}
                aria-current={isCurrent ? "true" : undefined}
                className={cn(
                  "rounded-sm py-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-raised",
                  isCurrent && "font-semibold",
                )}
              >
                {name}
              </TrackedLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
