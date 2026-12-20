import { ChevronRight } from "lucide-react";
import { ChipLabel } from "@/components/ui/chip";
import { getText, type Language } from "@/lib/i18n";

export function TopicBar({ language }: { language: Language }) {
  const text = getText(language).topics;

  return (
    <div className="border-b border-line">
      <div className="page-container">
        <div className="relative">
          <div
            role="region"
            aria-label={text.label}
            tabIndex={0}
            className="overflow-x-auto [scrollbar-width:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-bias-right"
          >
            <ul className="flex h-14 w-max items-center gap-2 pr-12">
              {text.items.map((topic) => (
                <li key={topic}>
                  <ChipLabel>{topic}</ChipLabel>
                </li>
              ))}
            </ul>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 flex w-12 items-center justify-end bg-linear-to-l from-surface from-40% to-transparent text-muted"
          >
            <ChevronRight size={16} />
          </div>
        </div>
      </div>
    </div>
  );
}
