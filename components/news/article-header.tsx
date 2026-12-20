import { Bookmark, Ellipsis, Share2 } from "lucide-react";
import { Kicker } from "@/components/news/article-card";
import { Button } from "@/components/ui/button";
import type { ArticleDetails } from "@/lib/article-details";
import { getText } from "@/lib/i18n";

type ArticleHeaderProps = Pick<
  ArticleDetails,
  | "language"
  | "title"
  | "category"
  | "location"
  | "author"
  | "publishedAt"
  | "publishedLabel"
  | "readingMinutes"
>;

export function ArticleHeader({
  language,
  title,
  category,
  location,
  author,
  publishedAt,
  publishedLabel,
  readingMinutes,
}: ArticleHeaderProps) {
  const text = getText(language).article;

  return (
    <header>
      <Kicker category={category} location={location} className="mb-2" />
      <h1 className="text-h1 wrap-break-word">{title}</h1>

      <div className="mt-3 flex items-center justify-between gap-4 text-caption">
        <div className="flex flex-wrap gap-y-1 divide-x divide-line text-muted *:px-3 *:first:pl-0">
          {author && (
            <span className="text-ink">
              {text.by} <span className="font-medium">{author}</span>
            </span>
          )}
          <time dateTime={publishedAt}>{publishedLabel}</time>
          <span>{text.minutesToRead(readingMinutes)}</span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Button variant="text" inactive className="px-2 font-normal">
            <span className="sr-only sm:not-sr-only">{text.save}</span>
            <Bookmark size={18} />
          </Button>
          <Button variant="text" inactive className="px-2 font-normal">
            <span className="sr-only sm:not-sr-only">{text.share}</span>
            <Share2 size={18} />
          </Button>
          <Button
            variant="text"
            inactive
            aria-label={text.moreActions}
            className="px-2"
          >
            <Ellipsis size={18} />
          </Button>
        </div>
      </div>
    </header>
  );
}
