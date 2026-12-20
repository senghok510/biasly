/** Makes equal pages have equal URLs. Returns null if it is not a web URL. */
export function normalizeUrl(href: string, baseUrl: string): string | null {
  if (!URL.canParse(href, baseUrl)) return null;

  const url = new URL(href, baseUrl);
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;

  url.protocol = "https:";
  url.hash = "";
  url.search = "";
  return url.href;
}
