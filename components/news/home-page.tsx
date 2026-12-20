import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { TopicBar } from "@/components/layout/topic-bar";
import { UtilityBar } from "@/components/layout/utility-bar";
import { ArticleCard } from "@/components/news/article-card";
import { getHomeArticles } from "@/lib/home-articles";
import { getText, type Language } from "@/lib/i18n";

/** Cards in the first desktop row, whose images load immediately. */
const FIRST_ROW = 3;

/** The home page of one language edition. */
export async function HomePage({ language }: { language: Language }) {
  const articles = await getHomeArticles(language);
  const text = getText(language).homePage;

  return (
    <div lang={language} className="contents">
      <UtilityBar language={language} />
      <SiteHeader language={language} current="home" />
      <TopicBar language={language} />

      <main className="page-container pt-8 pb-10">
        <h1 className="mb-4 text-h2 font-bold">{text.title}</h1>
        {articles.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, index) => (
              <ArticleCard
                key={article.id}
                {...article}
                href={`/news/${article.id}`}
                layout="vertical"
                eager={index < FIRST_ROW}
              />
            ))}
          </div>
        ) : (
          <p className="text-muted">{text.empty}</p>
        )}
      </main>

      <SiteFooter language={language} />
    </div>
  );
}
