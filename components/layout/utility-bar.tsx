import { Globe } from "lucide-react";
import { cacheLife } from "next/cache";
import { LanguageSwitch } from "@/components/layout/language-switch";
import { formatDate, getText, type Language } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Dark bar above the header. Only the date and language switch work so far. */
export function UtilityBar({ language = "en" }: { language?: Language }) {
  const text = getText(language).utilityBar;

  return (
    <div className="bg-ink text-caption text-raised">
      <div className="page-container flex min-h-8.5 items-center justify-between gap-4">
        <div className="hidden items-center gap-4 sm:flex">
          <span
            className={cn(
              "hidden border-r border-raised/20 pr-4",
              // French labels are longer, so this one waits for more room.
              language === "fr" ? "lg:inline" : "md:inline",
            )}
          >
            {text.extension}
          </span>
          <span className="flex gap-2">
            <span>{text.theme}</span>
            <span className="font-semibold">{text.light}</span>
            <span>{text.dark}</span>
            <span>{text.auto}</span>
          </span>
        </div>
        <div className="flex flex-1 items-center justify-between gap-4 sm:flex-none">
          <Today language={language} />
          <span className="hidden border-l border-raised/20 pl-4 md:inline">
            {text.setLocation}
          </span>
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <Globe size={12} />
            <LanguageSwitch language={language} />
          </div>
        </div>
      </div>
    </div>
  );
}

async function Today({ language }: { language: Language }) {
  "use cache";
  cacheLife("hours");

  const now = new Date();

  return (
    <time
      dateTime={now.toISOString().slice(0, 10)}
      className="whitespace-nowrap"
    >
      {formatDate(now, language, "full")}
    </time>
  );
}
