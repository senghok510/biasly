import { Bookmark, Clock, Info } from "lucide-react";
import Image from "next/image";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { BiasMeter } from "@/components/news/bias-meter";
import { formatPercentage, getText, type Language } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type ArticleSummary = {
  language: Language;
  title: string;
  description?: string;
  category?: string;
  location?: string;
  source: string;
  image: { src: string; alt: string };
  /** ISO date, with a display label such as "2h ago". */
  publishedAt: string;
  publishedLabel: string;
  readingMinutes?: number;
  sentiment: "positive" | "neutral" | "negative";
  framing: {
    label: "left" | "center" | "right" | "mixed" | "unclear";
    left: number;
    center: number;
    right: number;
    /** From 0 to 1. */
    confidence?: number;
  };
};

type LayoutProps = ArticleSummary & {
  /** Identifies the article in analytics. */
  id?: string;
  /** Makes the whole card open this page. */
  href?: string;
  /** Load the image immediately; use for cards visible on page load. */
  eager?: boolean;
  className?: string;
};

const linkedCardStyles =
  "relative transition-colors hover:border-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-bias-right";

export type ArticleCardProps = LayoutProps & {
  layout?: "horizontal" | "vertical";
};

export function ArticleCard({
  layout = "horizontal",
  ...props
}: ArticleCardProps) {
  return layout === "vertical" ? (
    <VerticalCard {...props} />
  ) : (
    <HorizontalCard {...props} />
  );
}

function HorizontalCard({
  id,
  language,
  title,
  description,
  category,
  location,
  source,
  image,
  publishedAt,
  publishedLabel,
  readingMinutes,
  sentiment,
  framing,
  href,
  eager,
  className,
}: LayoutProps) {
  return (
    <article
      className={cn(
        "@container rounded-md border border-line bg-raised p-4",
        href && linkedCardStyles,
        className,
      )}
    >
      <div className="flex flex-col gap-4 @min-[30rem]:flex-row @min-[30rem]:gap-6">
        <CardImage
          image={image}
          eager={eager}
          sizes="(min-width: 640px) 320px, 100vw"
          className="aspect-video shrink-0 rounded-sm @min-[30rem]:aspect-auto @min-[30rem]:min-h-44 @min-[30rem]:w-2/5"
        />

        <div className="min-w-0 flex-1">
          <Kicker category={category} location={location} />
          <h3 className="mt-1 text-h3">
            <CardTitle
              title={title}
              href={href}
              analytics={{
                article_id: id ?? null,
                article_title: title,
                layout: "horizontal",
                language,
                source,
                category: category ?? null,
                sentiment,
                framing_label: framing.label,
              }}
            />
          </h3>
          {description && (
            <p className="mt-2 text-body-sm text-muted">{description}</p>
          )}

          <BiasMeter
            language={language}
            compact
            left={framing.left}
            center={framing.center}
            right={framing.right}
            className="mt-3"
          />
          <FramingNote language={language} framing={framing} className="mt-2" />
          <p className="mt-1 text-caption text-muted">
            {source} • <Sentiment language={language} value={sentiment} />
          </p>

          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-caption">
            <span className="flex items-center gap-2">
              <Clock size={16} />
              <time dateTime={publishedAt}>{publishedLabel}</time>
            </span>
            {readingMinutes !== undefined && (
              <span className="flex items-center gap-2">
                <Bookmark size={16} />
                {getText(language).article.minutesToRead(readingMinutes)}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/**
 * Spans three rows of the parent grid (image, title, framing) and shares their
 * heights, so framing bars line up across a row whatever the title length.
 */
function VerticalCard({
  id,
  language,
  title,
  category,
  location,
  source,
  image,
  publishedAt,
  publishedLabel,
  sentiment,
  framing,
  href,
  eager,
  className,
}: LayoutProps) {
  return (
    <article
      className={cn(
        "row-span-3 grid min-w-0 grid-rows-subgrid gap-y-0 overflow-hidden rounded-md border border-line bg-surface",
        href && linkedCardStyles,
        className,
      )}
    >
      <CardImage
        image={image}
        eager={eager}
        sizes="(min-width: 1280px) 395px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="aspect-video"
      />

      <div className="px-4 pt-4">
        <Kicker category={category} location={location} className="mb-1" />
        <h2 className="text-h4 font-semibold">
          <CardTitle
            title={title}
            href={href}
            analytics={{
              article_id: id ?? null,
              article_title: title,
              layout: "vertical",
              language,
              source,
              category: category ?? null,
              sentiment,
              framing_label: framing.label,
            }}
          />
        </h2>
      </div>

      <div className="px-4 pt-4 pb-4">
        <BiasMeter
          language={language}
          compact
          shortLeft
          whiteCenter
          left={framing.left}
          center={framing.center}
          right={framing.right}
        />
        <p className="mt-3 flex flex-wrap justify-between gap-x-3 text-caption">
          <span>
            {source} •{" "}
            <time dateTime={publishedAt} className="whitespace-nowrap">
              {publishedLabel}
            </time>
          </span>
          <Sentiment language={language} value={sentiment} />
        </p>
        <FramingNote language={language} framing={framing} className="mt-1" />
      </div>
    </article>
  );
}

/** The link's ::after covers the card, so a single link makes it clickable. */
function CardTitle({
  title,
  href,
  analytics,
}: {
  title: string;
  href?: string;
  analytics: Record<string, string | null>;
}) {
  if (!href) return title;

  return (
    <TrackedLink
      href={href}
      event="article_opened"
      eventProperties={analytics}
      className="outline-none after:absolute after:inset-0"
    >
      {title}
    </TrackedLink>
  );
}

function CardImage({
  image,
  eager = false,
  sizes,
  className,
}: {
  image: ArticleSummary["image"];
  eager?: boolean;
  sizes: string;
  className?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-subtle", className)}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        // Publisher hosts are not known in advance, so their images skip the
        // optimizer, which only accepts configured hosts.
        unoptimized={image.src.startsWith("http")}
        className="object-cover"
      />
      <Info
        size={18}
        className="absolute top-3 right-3 rounded-full bg-ink/50 text-raised"
      />
    </div>
  );
}

export function Kicker({
  category,
  location,
  className,
}: Pick<ArticleSummary, "category" | "location"> & { className?: string }) {
  if (!category && !location) return null;

  return (
    <p className={cn("text-caption", className)}>
      {category && <span className="font-medium">{category}</span>}
      {location && (
        <span className="text-muted">
          {category && " • "}
          {location}
        </span>
      )}
    </p>
  );
}

function Sentiment({
  language,
  value,
}: {
  language: Language;
  value: ArticleSummary["sentiment"];
}) {
  const text = getText(language).analysis;
  return <span>{text.sentimentOf(text.sentiments[value])}</span>;
}

function FramingNote({
  language,
  framing,
  className,
}: {
  language: Language;
  framing: ArticleSummary["framing"];
  className?: string;
}) {
  const text = getText(language).analysis;
  const { label, confidence } = framing;

  return (
    <p className={cn("text-caption text-muted", className)}>
      {text.estimatedFramingIs} {text.framings[label]}
      {confidence !== undefined &&
        ` • ${text.confidenceOf(formatPercentage(confidence * 100, language))}`}
    </p>
  );
}
