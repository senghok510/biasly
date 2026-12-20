import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import type { ArticleDetails } from "@/lib/article-details";
import { getText } from "@/lib/i18n";

type AiSummaryProps = Pick<
  ArticleDetails,
  "language" | "summary" | "analyzedAt" | "analyzedLabel"
>;

export function AiSummary({
  language,
  summary,
  analyzedAt,
  analyzedLabel,
}: AiSummaryProps) {
  const text = getText(language).analysis;
  const points = summary.split("\n").filter((point) => point.trim());

  return (
    <Panel title={text.summaryTitle}>
      <p className="text-caption text-muted">
        {text.generated} <time dateTime={analyzedAt}>{analyzedLabel}</time>
      </p>
      <ul className="mt-4 list-disc space-y-4 pl-4 wrap-break-word">
        {points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <p className="mt-6 text-caption text-muted">
        {text.summaryWarning}
      </p>
      <Button variant="outline" inactive className="mt-2 border-muted">
        {text.feedback}
      </Button>
    </Panel>
  );
}
