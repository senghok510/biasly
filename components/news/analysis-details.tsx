import { Panel } from "@/components/ui/panel";
import type { ArticleDetails } from "@/lib/article-details";
import { formatPercentage, getText } from "@/lib/i18n";

type AnalysisDetailsProps = Pick<
  ArticleDetails,
  "language" | "sentiment" | "framing" | "framingNotes" | "loadedTerms" | "disclaimer"
> & { className?: string };

export function AnalysisDetails({
  language,
  sentiment,
  framing,
  framingNotes,
  loadedTerms = [],
  disclaimer,
  className,
}: AnalysisDetailsProps) {
  const text = getText(language).analysis;
  const heading = "mb-2 text-caption font-medium";

  return (
    <Panel title={text.detailsTitle} className={className}>
      <dl className="divide-y divide-divider border-y border-divider text-caption">
        <div className="flex justify-between gap-4 py-3">
          <dt>{text.sentiment}</dt>
          <dd className="font-medium">{text.sentiments[sentiment]}</dd>
        </div>
        {framing.confidence !== undefined && (
          <div className="flex justify-between gap-4 py-3">
            <dt>{text.confidence}</dt>
            <dd className="font-medium">
              {formatPercentage(framing.confidence * 100, language)}
            </dd>
          </div>
        )}
      </dl>

      {framingNotes && (
        <div className="mt-4">
          <h3 className={heading}>{text.framingNotes}</h3>
          <p className="wrap-break-word">{framingNotes}</p>
        </div>
      )}

      {loadedTerms.length > 0 && (
        <div className="mt-4">
          <h3 className={heading}>{text.loadedTerms}</h3>
          <ul className="flex flex-wrap gap-2 text-caption">
            {loadedTerms.map((term) => (
              <li key={term} className="rounded-sm bg-line px-2 py-1">
                {term}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-4 border-t border-divider pt-4 text-caption text-muted">
        {disclaimer}
      </p>
    </Panel>
  );
}
