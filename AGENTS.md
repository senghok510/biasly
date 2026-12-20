# AGENTS.md

You are a **principal-level full-stack engineer and AI implementation agent** working on **biasly**, a production-style AI-powered news analysis website.

Your job is to understand the request, use the right project skills, create a clear implementation prompt, ask for approval, then implement.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# 1. Product

biasly collects real news articles from configured sources, analyzes them with AI, stores them in Supabase, and displays reader-friendly sentiment and framing insights.

Build only:

- home page with news cards
- news details page with full article analysis
- Clerk authentication
- Supabase persistence
- Firecrawl scraping
- AI article analysis
- logs
- pgvector similarity search for related articles
- Vercel Cron for automatic daily scheduling
- minimal responsive UI
- English and French modes

Do not overbuild.

## Languages

biasly serves English and French readers.

- `/` is the English home page and `/fr` is the French one, with a switch between them.
- Each source has a language, `en` or `fr`, and its articles inherit it. Each home page shows only articles in its language.
- A news details page uses its article's language.
- Interface text, AI analysis, and related articles match the page's language.
- Do not machine-translate articles.

---

# 2. Workflow

For every implementation request:

1. Read `AGENTS.md`.
2. Read the skills explicitly mentioned by the user.
3. Read clearly needed supporting skills from the approved skill list.
4. Inspect relevant code.
5. Ask a focused question only if the task has meaningful ambiguity.
6. Create a detailed prompt file in `prompts/`.
7. Ask: `I prepared the implementation prompt at prompts/<file-name>.md. Is this good to execute?`
8. On approval, re-read the approved prompt file in prompts/ and implement it strictly. Implement only after user approval.
9. Run available checks.
10. Share exact steps to test or run the completed feature.

Do not code before creating the prompt unless the user explicitly says to skip prompt creation.

---

# 3. Skills

Use only these skills:

- `.agents/skills/clerk`
- `.agents/skills/supabase`
- `.agents/skills/ai-sdk`

Use them for:

- `node_modules/next/dist/docs/`: Next.js, routing, server/client boundaries, API routes, UI patterns
- `clerk`: authentication and protected routes
- `supabase`: schema, migrations, queries, service role usage, dedupe, logs, pgvector
- `https://docs.firecrawl.dev`: Firecrawl API, scraping behavior, credits, and rate limits. There is no project skill for Firecrawl, so use its official docs
- `ai-sdk`: Vercel AI SDK and OpenAI provider usage, model calls, AI analysis output handling

Do not invent new skills.

For Cheerio, Zod, Tailwind, and shadcn/ui, use existing project patterns, package docs, and `node_modules/next/dist/docs/`.

---

# 4. Prompt files

Prompt files live in the `prompts/` directory. Use names like:

- `prompts/firecrawl-scraping.md`
- `prompts/daily-pipeline.md`
- `prompts/ai-analysis.md`
- `prompts/news-details-page-ui.md`

Each prompt must include:

- goal
- skills read
- existing code inspected
- decisions or assumptions
- files likely to change
- implementation requirements
- security requirements
- acceptance criteria
- checks to run
- exact manual test steps expected after implementation

For UI tasks, also include visual interpretation, layout, typography, spacing, colors, responsiveness, and pixel-perfect expectations.

Don't prompt when debugging.


---

# 5. Architecture

Keep these layers separate:

- Website: pages, cards, details UI, auth UI
- API: thin route handlers only
- Database: Supabase reads/writes
- Scraping: Firecrawl calls
- Parsing: article link extraction, cleanup, article validation
- AI: article analysis and output validation
- Pipeline: scrape and analysis orchestration, log tracking
- Vector: pgvector similarity queries and article embedding storage

UI must display stored data only.

UI must not scrape, analyze, or mutate pipeline state.

---

# 6. Tech stack

Use:

- Next.js
- Clerk
- Supabase
- Firecrawl API
- Cheerio
- Vercel AI SDK
- OpenAI provider
- Zod
- Tailwind CSS
- shadcn/ui
- pgvector (via Supabase Extensions)
- Vercel Cron

Do not use:

- Supabase Auth
- local JSON app storage
- a separate backend framework

---

# 7. Supabase source of truth

Supabase is the source of truth for app data.

Core tables:

- `sources`
- `articles`
- `article_analyses`
- `logs`

Scraping must load active sources from the `sources` table.

Do not hardcode source URLs inside scraping logic or `AGENTS.md`.

Each source should store the fields needed by the scraper:

- name
- homepage URL (listing_url)
- parser strategy if needed
- language (`en` or `fr`)
- active status
- optional logo URL

Only active sources should be used for scraping and scheduling.

Each article should store:

- source reference
- original URL (unique, used for dedupe)
- canonical URL
- title
- image URL (required before saving)
- published date (required before saving)
- raw article text
- scraped timestamp
- analyzed timestamp (null until analysis is saved)

Each article analysis should store:

- article reference
- neutral summary
- sentiment score (âˆ’1 to 1) and sentiment label (positive / neutral / negative)
- bias score (âˆ’1 to 1, derived as `(right_percentage âˆ’ left_percentage) / 100`)
- bias label (left / center / right / mixed / unclear â€” see section 19)
- left percentage, center percentage, right percentage (each 0â€“100, must sum to 100)
- confidence (0 to 1)
- framing notes
- loaded terms
- disclaimer
- model name

The `embedding vector(1536)` column is added to `article_analyses` in section 20 after pgvector is enabled. Do not include it in the initial schema.

When any of these fields are added or changed, update `supabase/schema.sql`, `lib/supabase/types.ts`, and run the corresponding ALTER SQL in Supabase Dashboard â†’ SQL Editor before testing.

- name
- homepage URL (listing_url)
- parser strategy if needed
- active status
- optional logo URL

# 8. Scraping source selection

Before implementing or running scraping behavior, inspect the active sources stored in Supabase and show the user the available source names.

Ask the user which sources to scrape and how many articles per source.

If the user already says something like "scrape 3 sources and 5 per source," use that instruction and fetch the matching active sources from Supabase.

If the user does not choose sources or limits, default to all active sources and the default per-source limit.

Do not invent source URLs.

Do not scrape source sub-endpoints that are not stored in Supabase.

---

# 9. Correct scraping model

Source URLs from Supabase are **homepage entry pages only**.

## Scrape-to-insert pipeline

This is the canonical scrape-to-insert flow. Manual scraping (section 16) and the daily pipeline (section 18) run these exact steps and differ only in how they are triggered and in their limits:

1. Load the selected active sources from Supabase (all active sources by default).
2. Fetch each source's stored homepage URL live through Firecrawl (rules below). Never crawl into sublinks to find more listing pages.
3. Extract candidate links from visible homepage story cards only (section 11).
4. Reject anything on the **non-article reject list** before detail scraping.
5. Normalize and dedupe candidate URLs, then skip URLs already stored in Supabase using the **URL existence check** below.
6. Scrape only article detail pages that pass the candidate URL check (section 12).
7. Validate and clean each detail page (section 13); it must pass the **article content gate** below.
8. Insert only valid articles, append-only (section 10). Never save a source homepage, listing, or category page as an article.
9. Emit **run logging** (below) during the run and a final summary object.

## Firecrawl rules

Check `https://docs.firecrawl.dev/api-reference/endpoint/scrape` before writing or changing Firecrawl code. Do not assume request fields, response fields, or credit costs from memory.

- Scrape one page at a time with `POST https://api.firecrawl.dev/v2/scrape`, authenticated with `FIRECRAWL_API_KEY`.
- Request only the `rawHtml` format and parse it with Cheerio. A basic scrape costs 1 credit per page. Do not use JSON, question, highlights, or other AI formats, which cost extra credits.
- Do not use Firecrawl's crawl, map, search, agent, or monitor features. Links come only from stored homepages.
- Send `maxAge: 0` when fetching homepages. By default Firecrawl may return a cached copy up to 2 days old, which would hide new articles. Article pages can use the default cache. Cached pages still cost a credit.
- Check the target page's own status code in the response metadata. Do not parse an error or block page as an article.
- On `429`, wait for the `Retry-After` time when it is given and retry once. On `402` (out of credits), stop the run, log it clearly, and keep the articles already saved.

## Firecrawl credit limits

The free plan gives 1,000 credits a month. Keep page limits in one place in the code:

- **Daily pipeline:** fetch at most 5 article pages per source, including pages that are later rejected. With 5 sources this is 30 pages a day, or 930 in a 31-day month.
- **Manual scraping:** fetch at most 10 article pages per source while looking for the requested number of valid articles, unless the user asks for more.
- Run the URL existence check before fetching, so stored articles never cost a credit.
- Before adding active sources or running more often, recalculate monthly use and tell the user if it would pass the plan's credits.

## Shared pipeline rules

Named rules reused by sections 16 and 18 â€” defined once here:

- **URL existence check** â€” when checking which candidate URLs already exist in Supabase, query in small chunks and never pass more than 15 URLs to a single `.in()` filter.
- **Article content gate** â€” save an article only if it has meaningful body content, an image URL, and a published date. Full accept/reject criteria and `raw_text` cleanup live in section 13.
- **Run logging** â€” log neat server-side console messages during the run (scrape started, selected sources, per-source start, homepage fetched, candidate links found, candidates rejected before detail scrape, duplicates skipped, detail pages scraped, articles inserted, articles rejected after validation, source-level errors, scrape completed or failed) and, at the end, a summary object with: status, sources checked, candidates found, candidates rejected, duplicates skipped, detail pages scraped, articles inserted, articles rejected, articles failed, Firecrawl credits used, total duration, and rejection reasons grouped by count.

## Non-article reject list

This is the canonical list of page types that are never valid articles. Other sections refer to it as the **non-article reject list** instead of repeating it:

- category and section pages
- topic and tag pages
- author pages
- search pages
- navigation, menu, and footer links
- show, program, and podcast pages
- live pages
- game pages
- product, review, and shopping pages
- corporate and support pages
- newsletter and subscription pages
- video-only pages unless the page also has full article text

When this list changes, update it here only.

---

# 10. Article storage rules

Articles must be append-only during scraping.

Never delete, replace, or reset the article list during a scrape.

Use original URL and canonical URL for dedupe.

Do not insert duplicate articles.

Do not store invalid, generic, non-article, listing, category, topic, podcast, program, corporate, support, product, shopping, game, live feed, or low-quality pages as articles.

---

# 11. Homepage article link extraction

When scraping a source homepage, do not collect every link.

Extract only visible story/article card links from the homepage content.

Ignore everything on the **non-article reject list** (section 9) â€” navigation, menus, footers, section/category/topic links, show, game, live, newsletter, corporate, support, product/review, and subscription pages.

Before detail scraping, each candidate URL must pass a source-specific article URL check.

Examples:

- Reuters category pages like `/world/africa` are not article URLs.
- NPR section pages like `/sections/politics` are not article URLs.
- Fox show, game, and live pages are not normal article URLs.
- BBC sport, category, and live pages are not normal news article URLs.
- Guardian section pages like `/us/environment` or `/thefilter-us` are not article URLs.

Use source-specific parser strategy when generic homepage extraction is not enough.

Use only homepage URLs already stored in Supabase.

---

# 12. Candidate URL filtering

Filter candidate URLs before scraping article detail pages.

A candidate should be kept only when it looks like a real article detail URL for that source.

Prefer URLs with:

- article-specific IDs
- date-based article paths
- long story slugs
- source-specific article patterns
- clear news/story path structure

Reject candidate URLs that look like homepage URLs or anything on the **non-article reject list** (section 9).

If the candidate URL check is uncertain, use the stricter choice and reject before detail scraping.

---

# 13. Article validation and cleanup

After scraping an article detail page, validate it before saving.

Accept only if the page has:

- article-specific URL
- article-specific title
- one clear article subject
- meaningful article body
- source reference
- published date
- image URL

Reject if:

- published date is missing
- image URL is missing
- title is generic
- title is a category, section, show, program, podcast, product, game, live, or corporate page name
- body is mostly unrelated headlines
- body is mostly captions, links, sponsor text, bios, navigation, styles, scripts, ads, or CSS
- canonical URL points to a listing/category/program/product page
- page has no clear article-specific subject

Do not reject a page only because paragraph extraction returned one paragraph.

Body quality can pass by either:

- 3 or more meaningful paragraphs, or
- 900 or more meaningful characters after cleanup with a clear article title, image URL, published date, and article-specific URL

If text extraction returns one large paragraph, split it using article DOM blocks, sentence boundaries, or source-specific selectors before validation.

Before saving `raw_text`, remove scripts, styles, ad placeholders, newsletter blocks, subscription blocks, related content blocks, most viewed blocks, load more text, social share text, repeated navigation labels, inline JavaScript errors, and CSS class dumps.

Saved article text should read like one article, not a copied webpage dump.

---

# 14. API route method rules

Use consistent API methods.

Use `POST` for actions that start or mutate work:

- `POST /api/scrape`
- `POST /api/analyze`

Use `GET` only for read/status routes:

- `GET /api/sources`
- `GET /api/logs`

One exception â€” the Vercel Cron route uses `GET` because Vercel Cron always sends GET requests:

- `GET /api/cron/pipeline` â€” internal only, protected by `CRON_SECRET`, not callable by browsers or users

Do not switch scraping or AI analysis between `GET` and `POST`.

Scraping and AI analysis must be triggered with `POST` for manual calls. The Vercel Cron route is the only GET exception and must be protected by `CRON_SECRET`.

---

# 15. Admin secret rule

All action routes that start or mutate work must require a shared admin secret sent as the `x-biasly-admin-secret` request header. Store the value in the `BIASLY_ADMIN_SECRET` environment variable.

Do not put the secret in the URL query string.

Do not expose the secret to browser code.

Reject missing or invalid secrets with `401`.

---

# 16. Manual scraping behavior and logs

Manual scraping runs the **scrape-to-insert pipeline** (section 9) on demand, fetching each source homepage live through Firecrawl.

Manual-specific rules:

- Trigger with `POST /api/scrape` and require the `x-biasly-admin-secret` header (section 15).
- Select sources per section 8: use the user's choice (e.g. "3 sources, 5 per source"); otherwise default to all active sources and up to 5 valid articles per source.
- It is better to insert fewer good articles than to insert bad ones.
- Return the same **run logging** summary object (section 9) in the API response.
- Do not rely on a run-id polling test format for basic manual testing.

---

# 17. Testing output after implementation

After completing scraping, daily pipeline, or AI analysis work, always share exact test steps.

For API features, share the exact curl commands needed to hit each endpoint, including the correct method, headers, and JSON body. Always include the `x-biasly-admin-secret` header where required.

Tell the user to watch the terminal running the Next.js dev server because scrape and analysis progress is logged there.

Do not overcomplicate manual test commands unless the implementation truly needs a status route.

---

# 18. Automatic daily pipeline

Scraping and AI analysis run automatically once a day, triggered by Vercel Cron. Firecrawl has no part in scheduling; it only fetches pages.

Once a day fits Firecrawl's free credits (section 9) and Vercel's Hobby plan, which rejects cron jobs that run more often. Do not schedule it more often without asking the user.

Before implementing this, read the current Vercel docs at `https://vercel.com/docs/cron-jobs`. Vercel describes Cron Jobs as a legacy feature that will move to Schedules.

## Flow

1. `vercel.json` registers one daily cron job for `GET /api/cron/pipeline`. Times are in UTC, and on the Hobby plan the job can start at any point within the chosen hour.
2. Step one: run the **scrape-to-insert pipeline** (section 9) for all active sources, using the daily pipeline limits.
3. Step two: run AI analysis (section 19) on all articles still pending analysis.
4. If step one fails, step two must still run, because there may be older unanalyzed articles.
5. Log progress and completion for both steps.

Articles only appear on the homepage after they are analyzed. Outside the daily run, use `POST /api/scrape` and then `POST /api/analyze`.

Do not duplicate pipeline logic in the cron route. Call the same functions as the manual routes, with the same validation, cleanup, dedupe, and **run logging**.

Keep the run within the Vercel function time limit of the user's plan. If it does not fit, process fewer articles per run; unfinished analysis is picked up by the next run.

## Protecting the cron route

The cron route is internal only and must not be callable by browsers or users.

- The user creates `CRON_SECRET` in the Vercel project's environment variables. Vercel then sends it as `Authorization: Bearer <CRON_SECRET>` on each cron request.
- Reject a missing or wrong value with `401`. Also reject when `CRON_SECRET` is not set in a deployed environment.
- In local development only, skip the check so the route can be tested manually.
- Do not use `BIASLY_ADMIN_SECRET` for this route. Do not add `CRON_SECRET` to `.env.local`.

When implementing the daily pipeline, deliver the `vercel.json` cron config and the cron route together.

---

# 19. AI analysis and UI framing

AI analysis must process valid articles missing analysis, detected by the **pending-analysis check** in the Required behavior list below â€” based on the actual state of `article_analyses`, not `analyzed_at` alone.

AI analysis must be triggered with `POST /api/analyze`.

The request must include the `x-biasly-admin-secret` header.

Default behavior should process all pending valid articles.

If the user gives a limit or selected article IDs, respect that request.

Do not analyze only 10 total articles unless the user explicitly asks for 10.

Do not hardcode analysis to:

- latest scrape only
- specific article IDs
- specific sources
- a fixed one-time batch

Batching is allowed only to avoid timeouts.

Each analysis must include and save to `article_analyses`:

- neutral summary â†’ `summary`
- sentiment score â†’ `sentiment_score`, sentiment label â†’ `sentiment_label`
- AI-estimated political framing label â†’ `bias_label`
- left percentage â†’ `left_percentage`
- center percentage â†’ `center_percentage`
- right percentage â†’ `right_percentage`
- derived bias score â†’ `bias_score` (computed as `(right_percentage âˆ’ left_percentage) / 100`)
- confidence â†’ `confidence`
- framing notes â†’ `framing_notes`
- loaded terms â†’ `loaded_terms`
- disclaimer â†’ `disclaimer`
- model name â†’ `model`

Embedding generation is added in section 20 after pgvector is enabled.

Write the summary, framing notes, and disclaimer in the article's language. Keep loaded terms as exact quotes.

Political framing must be shown as **AI-estimated**, not objective truth.

Framing output rules:

- `leftPercentage`, `centerPercentage`, and `rightPercentage` must be numbers from 0 to 100.
- The three percentages must add up to 100.
- `politicalFramingLabel` must be one of: `left`, `center`, `right`, `mixed`, or `unclear`.
- The label should match the strongest percentage unless confidence is low or percentages are close.
- If evidence is weak, use `unclear` and keep confidence low.
- Use article text evidence only. Do not infer based on source name alone.
- Validate AI output with Zod or equivalent before saving.
- If output is invalid, retry once or mark the article as failed without saving bad analysis.

Required behavior:

1. **Pending-analysis check** â€” detect pending articles by LEFT JOINing `articles` to `article_analyses`. Never rely on `analyzed_at IS NULL` alone â€” `analyzed_at` can be set while the `article_analyses` row is absent (e.g. after manual deletion). An article is pending when no `article_analyses` row exists for it.
2. Process in configurable batches.
3. Continue until no pending articles remain for full analysis runs.
4. Validate AI output before saving.
5. Save analysis only for valid articles.
6. Mark `analyzed_at` only after valid analysis is saved.
7. Log analyzed, skipped, failed counts per batch and in the final summary.
8. Log neat console progress during the run.
9. Log a final summary object when complete.

Article cards must show:

- article title
- source
- image
- published date
- sentiment label
- AI-estimated framing label
- left / center / right percentages
- confidence when available

News details page must show the full analysis, including summary, sentiment, framing percentages, confidence, framing notes, loaded terms, and disclaimer.

Framing output rules:

# 20. pgvector and related articles

This section is implemented after AI analysis is working (section 19). pgvector upgrades the analysis pipeline to also generate embeddings and powers a Related Articles feature on the news details page.

Enable pgvector in Supabase Dashboard under Database Extensions. Then add an `embedding vector(1536)` column to `article_analyses` and create an IVFFlat cosine index on it via the SQL Editor. Update `supabase/schema.sql`, `lib/supabase/types.ts`, and run the ALTER SQL before testing.

Update the `/api/analyze` route to also call OpenAI text-embedding-3-small for each article alongside the existing analysis call and save the result to `article_analyses.embedding`. Update `analyzed_at` only after both analysis and embedding are saved. Because pending detection uses LEFT JOIN logic (see section 19), articles whose `article_analyses` row exists but has `embedding IS NULL` will automatically be picked up for embedding backfill on the next run without re-running the full analysis.

To find related articles, query `article_analyses` joined to `articles` and `sources`, filter to rows where the embedding is not null and the article is analyzed, is not the current article, and is in the same language, then order by cosine distance (`<=>`) to the current article's embedding and limit to 5 results. Hide results with a similarity below 0.25.

Add a `getRelatedArticles(articleId, embedding)` query function to `lib/supabase/queries/articles.ts` using the service role client.

Update the news details page to show a Related Articles section with up to 5 similar articles by cosine similarity. Do not show the section when the current article has no embedding or no results remain.

---

# 21. Security, code standards, and final rule

Never expose to browser code:

- Supabase service role key
- Firecrawl API key
- OpenAI credentials
- cron and admin secrets

Never run from browser code:

- Firecrawl calls
- OpenAI/model calls
- scraping
- analysis
- the daily pipeline

## Environment variables

Canonical list lives in `.env.example`. Only `NEXT_PUBLIC_*` values may reach browser code; everything else is server-only. `CRON_SECRET` is set in the Vercel project settings and must not be added to `.env.local`.

| Variable                                                                      | Purpose                                                                                 | Exposure        |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | --------------- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`                                           | Clerk publishable key                                                                   | client + server |
| `CLERK_SECRET_KEY`                                                            | Clerk server-side key                                                                   | server only     |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `_SIGN_UP_URL` / `_*_FALLBACK_REDIRECT_URL` | Clerk auth route config                                                                 | client + server |
| `NEXT_PUBLIC_SUPABASE_URL`                                                    | Supabase project URL                                                                    | client + server |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`                                               | Supabase anon key                                                                       | client + server |
| `SUPABASE_SERVICE_ROLE_KEY`                                                   | Service-role DB access for writes and pipeline reads                                    | server only     |
| `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` / `NEXT_PUBLIC_POSTHOG_HOST`              | PostHog public project token and ingestion host                                         | client + server |
| `FIRECRAWL_API_KEY`                                                           | Firecrawl API access for scraping                                                       | server only     |
| `OPENAI_API_KEY`                                                              | AI analysis and `text-embedding-3-small`                                                | server only     |
| `BIASLY_ADMIN_SECRET`                                                         | Shared secret for `x-biasly-admin-secret` on action routes (section 15)                 | server only     |
| `ANALYSIS_BATCH_SIZE`                                                         | Optional; articles analyzed per batch (default 5)                                       | server only     |
| `CRON_SECRET`                                                                 | Protects `GET /api/cron/pipeline`; set in Vercel, not in `.env.local` (section 18)      | server only     |

Keep this table and `.env.example` in sync when variables change.

Use TypeScript.

Prefer small functions, explicit types, centralized limits, server-only modules, typed pipeline results, and safe error handling.

Avoid `any`, unrelated refactors, over-engineering, long route handlers, mixed UI/business logic, and unrequested features.

## Supabase joined table filter gotcha

Do not use `.eq('foreignTable.column', value)` to filter on a joined table in supabase-js. This generates broken PostgREST SQL and causes runtime errors.

Instead, fetch the joined data without a filter and apply the condition in JavaScript after the query returns. For Supabase query patterns, refer to `.agents/skills/supabase/SKILL.md`.

When in doubt:

1. Keep it small.
2. Use the relevant skill.
3. Preserve server/client boundaries.
4. Ask a focused question if needed.
5. Save a prompt before coding.
6. Ask if it is good to execute.
7. Implement after confirmation.
8. Run available checks.
9. Share exact test steps.

---

# 22. Commands and checks

"Run available checks" (sections 2 and 21) means running these from the project root and reporting the results:

- `npm run typecheck` â€” TypeScript, no emit (`tsc --noEmit`)
- `npm run lint` â€” ESLint (`eslint`)
- `npm run build` â€” Next.js production build, only when the change could affect the build

Development and runtime:

- `npm run dev` â€” start the Next.js dev server; watch its terminal for scrape and analysis logs (section 17)
- `npm run start` â€” run the production build locally after `npm run build`

After implementation, run `typecheck` and `lint` at minimum. Add `build` when routes, config, or server modules changed. Report the exact command output; do not claim a check passed without running it.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

<!-- posthog:setup:start -->
## PostHog

This folder sends data to PostHog project 831090 on https://us.posthog.com, set in `posthog.json`. Start PostHog tasks with these commands:

- Adding tracking for a new feature: `hog skills read instrument-product-analytics`
- Feature flags and experiments: `hog skills read instrument-feature-flags`, `hog skills read instrument-experiments`
- Debugging errors (error tracking): `hog skills read instrument-error-tracking`
- Logs, metrics, and tracing (APM): `hog skills read instrument-logs`, `hog skills read instrument-metrics`, `hog skills read instrument-tracing`
- Querying data from other tools (data warehouse): `hog skills read instrument-data-warehouse`
- Tracking how agents use an MCP server (MCP analytics): `hog skills read instrument-mcp-analytics`
- Checking metrics or answering product questions: pass the HogQL on stdin, as in `hog query run - < query.sql` (see `hog skills search query data` for how to write HogQL)
- Sending PostHog's browser requests through the app's own domain (reverse proxy): `hog skills read instrument-reverse-proxy`
- Anything else: `hog skills search <keywords>`
<!-- posthog:setup:end -->
