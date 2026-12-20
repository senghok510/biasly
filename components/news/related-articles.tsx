import Image from "next/image";
import Link from "next/link";
import { Kicker, type ArticleSummary } from "@/components/news/article-card";
import { getText, type Language } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function RelatedArticles({
  language,
  articles,
  className,
}: {
  language: Language;
  articles: (ArticleSummary & { id: string })[];
  className?: string;
}) {
  if (articles.length === 0) return null;

  return (
    <section className={cn("min-w-0 border-t border-divider pt-6", className)}>
      <h2 className="text-h4 font-semibold">{getText(language).article.related}</h2>
      <ul className="mt-4 grid gap-6 sm:grid-cols-2">
        {articles.map((article) => (
          <li
            key={article.id}
            className="relative flex gap-4 rounded-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-bias-right"
          >
            <div className="relative h-22 w-27 shrink-0 overflow-hidden rounded-sm bg-subtle">
              <Image
                src={article.image.src}
                alt=""
                fill
                sizes="108px"
                unoptimized={article.image.src.startsWith("http")}
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <Kicker category={article.category} location={article.location} />
              <h3 className="mt-1 text-body-sm font-semibold wrap-break-word">
                <Link
                  href={`/news/${article.id}`}
                  className="outline-none after:absolute after:inset-0 hover:underline"
                >
                  {article.title}
                </Link>
              </h3>
              <p className="mt-1 text-caption text-muted">
                {article.source} •{" "}
                <time
                  dateTime={article.publishedAt}
                  className="whitespace-nowrap"
                >
                  {article.publishedLabel}
                </time>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
