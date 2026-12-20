import type { ArticleSummary } from "@/components/news/article-card";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { formatPercentage, getText, type Language } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const sides = [
  { key: "left", text: "text-bias-left", bar: "bg-bias-left" },
  { key: "center", text: "text-ink", bar: "bg-bias-center" },
  {
    key: "right",
    text: "text-bias-right",
    bar: "bg-bias-right",
  },
] as const;

export function BiasAnalysis({
  language,
  framing,
}: {
  language: Language;
  framing: ArticleSummary["framing"];
}) {
  const text = getText(language).analysis;
  // "mixed" and "unclear" have no single side, percentage, or color.
  const side = sides.find(({ key }) => key === framing.label);

  return (
    <Panel title={text.biasTitle}>
      <p className="text-caption font-medium">{text.overallBias}</p>
      <div className={cn(side?.text)}>
        <p className="mt-1 text-h2">
          {text.framings[framing.label]}
          {side && ` ${formatPercentage(framing[side.key], language)}`}
        </p>
        <p className="mt-1 text-caption">{text.estimatedFromText}</p>
      </div>

      <dl className="mt-4 divide-y divide-divider border-y border-divider text-caption">
        {sides.map(({ key, text: color, bar }) => (
          <div key={key} className="flex items-center gap-4 py-3">
            <dt className="w-12">{text.framings[key]}</dt>
            <dd className={cn("w-9 font-medium", color)}>
              {formatPercentage(framing[key], language)}
            </dd>
            <dd aria-hidden="true" className="flex flex-1 justify-end">
              <div
                className={cn("h-2 rounded-sm", bar)}
                style={{ width: `${framing[key]}%` }}
              />
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 text-caption">{text.biasNote}</p>
      <Button variant="outline" inactive className="mt-4 h-9 w-full border-muted">
        {text.howWeAnalyze}
      </Button>
    </Panel>
  );
}
