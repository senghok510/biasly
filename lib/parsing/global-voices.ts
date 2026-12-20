import { load } from "cheerio";
import type { SourceParser } from "@/lib/parsing/types";
import { normalizeUrl } from "@/lib/parsing/urls";
import { validateArticle } from "@/lib/parsing/validate-article";

/** Article URLs by homepage host. English ones end in a slug, French in an ID. */
const ARTICLE_URLS = new Map([
  [
    "globalvoices.org",
    /^https:\/\/globalvoices\.org\/\d{4}\/\d{2}\/\d{2}\/[^/]+\/$/,
  ],
  [
    "fr.globalvoices.org",
    /^https:\/\/fr\.globalvoices\.org\/\d{4}\/\d{2}\/\d{2}\/\d+\/$/,
  ],
]);
const CC_BY_LICENSE = /^https?:\/\/creativecommons\.org\/licenses\/by\//;

const TEXT_BLOCKS = "p, h2, h3, h4, h5, h6, li, blockquote, div";
const NOT_ARTICLE_TEXT = [
  "script, style, noscript, template, svg, iframe, form, figure, table",
  // Buttons that a page script adds above translated quotes.
  ".translation-tabs > ul",
  ".wp-caption, .gv-promo-card-container, .gv-card-loop",
  "[class*='share'], [class*='sharing'], [class*='newsletter']",
  "[class*='mailchimp'], [class*='related']",
].join(", ");

export const globalVoicesParser: SourceParser = {
  findStoryLinks(html, pageUrl) {
    const $ = load(html);
    const articleUrls = new Set<string>();
    const rejectedUrls = new Set<string>();

    // Topic cards use .gv-term-promo-card instead.
    $(".gv-post-promo-card a[href]").each((_, link) => {
      const href = $(link).attr("href") ?? "";
      const url = normalizeUrl(href, pageUrl);
      if (url && isArticleUrl(url, pageUrl)) articleUrls.add(url);
      else rejectedUrls.add(url ?? href);
    });

    return {
      articleUrls: [...articleUrls],
      rejectedUrls: [...rejectedUrls],
    };
  },

  parseArticle(html, pageUrl) {
    const $ = load(html);

    // Some articles are republished from elsewhere under other terms.
    const license = $(".postfooter-credits a[rel~='license']").attr("href");
    if (!license || !CC_BY_LICENSE.test(license)) {
      return { ok: false, reason: "license_not_cc_by" };
    }

    const canonical = normalizeUrl(
      $("link[rel='canonical']").attr("href") ?? "",
      pageUrl,
    );

    const body = $(".entry").first();
    body.find(NOT_ARTICLE_TEXT).remove();
    body.find("br").replaceWith(" ");

    // Each block gives only its own text, so nested blocks are not repeated.
    const paragraphs = body
      .find(TEXT_BLOCKS)
      .addBack()
      .toArray()
      .map((block) => {
        const ownText = $(block).clone();
        ownText.find(TEXT_BLOCKS).remove();
        return ownText.text();
      });

    return validateArticle({
      title: $("meta[property='og:title']").attr("content"),
      imageUrl: $("meta[property='og:image']").attr("content"),
      publishedAt: $("meta[property='article:published_time']").attr("content"),
      canonicalUrl: canonical && isArticleUrl(canonical, pageUrl) ? canonical : null,
      paragraphs,
    });
  },
};

/** Only accepts articles from the same edition as the page they were found on. */
function isArticleUrl(url: string, pageUrl: string): boolean {
  return ARTICLE_URLS.get(new URL(pageUrl).host)?.test(url) ?? false;
}
