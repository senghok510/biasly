import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { NewsletterBanner } from "@/components/layout/newsletter-banner";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { UtilityBar } from "@/components/layout/utility-bar";
import { AiSummary } from "@/components/news/ai-summary";
import { AnalysisDetails } from "@/components/news/analysis-details";
import { ArticleBody } from "@/components/news/article-body";
import { ArticleHeader } from "@/components/news/article-header";
import { BiasAnalysis } from "@/components/news/bias-analysis";
import { RelatedArticles } from "@/components/news/related-articles";
import { getArticle } from "@/lib/article-details";
import { getHomeArticles } from "@/lib/home-articles";
import type { Language } from "@/lib/i18n";
import { getRelatedArticleSummaries } from "@/lib/related-articles";

export async function generateStaticParams() {
  const articles = (
    await Promise.all([getHomeArticles("en"), getHomeArticles("fr")])
  ).flat();
  // Cache Components needs at least one id. "placeholder" is never a story.
  return articles.length > 0
    ? articles.map(({ id }) => ({ id }))
    : [{ id: "placeholder" }];
}

export async function generateMetadata({
  params,
}: PageProps<"/news/[id]">): Promise<Metadata> {
  const { id } = await params;
  const article = await getArticle(id);

  return {
    title: article?.title ?? "Story not found",
    // Articles need an account to read, so search engines cannot use them.
    robots: { index: false },
  };
}

export default async function NewsDetailsPage({
  params,
}: PageProps<"/news/[id]">) {
  await auth.protect();

  const { id } = await params;
  const article = await getArticle(id);
  if (!article) notFound();
  const { language } = article;

  return (
    <div lang={language} className="contents">
      <UtilityBar language={language} />
      <SiteHeader language={language} />

      <main className="page-container py-10">
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[2fr_1fr] lg:grid-rows-[auto_1fr] lg:gap-y-0">
          <article className="min-w-0">
            <ArticleHeader {...article} />
            <ArticleBody {...article} />
          </article>

          <aside
            aria-label="Analysis"
            className="grid min-w-0 gap-6 self-start md:grid-cols-2 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:grid-cols-1"
          >
            <BiasAnalysis language={language} framing={article.framing} />
            <AiSummary {...article} />
            <AnalysisDetails
              language={language}
              sentiment={article.sentiment}
              framing={article.framing}
              framingNotes={article.framingNotes}
              loadedTerms={article.loadedTerms}
              disclaimer={article.disclaimer}
              className="md:col-span-2 lg:col-span-1"
            />
          </aside>

          <Suspense fallback={null}>
            <RelatedArticlesSection articleId={article.id} language={language} />
          </Suspense>
        </div>

        <div className="mt-10">
          <NewsletterBanner language={language} />
        </div>
      </main>

      <SiteFooter language={language} />
    </div>
  );
}

/** Optional content, so a failed search hides it instead of breaking the page. */
async function RelatedArticlesSection({
  articleId,
  language,
}: {
  articleId: string;
  language: Language;
}) {
  let articles;
  try {
    articles = await getRelatedArticleSummaries(articleId);
  } catch (error) {
    console.error("[related] Could not load related articles:", error);
    return null;
  }
  return (
    <RelatedArticles
      language={language}
      articles={articles}
      className="lg:mt-8"
    />
  );
}
