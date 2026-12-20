# biasly

biasly is an AI-powered news analysis website. It collects real news articles, estimates each one's sentiment and political framing with AI, and shows readers the result next to the story. It has an English and a French edition.

![biasly's English home page: news cards with left, center, and right framing bars, sentiment, and confidence](docs/screenshots/home.jpg)

> Framing labels and percentages are AI estimates based on the article text. They are not objective facts.

## Features

- **English and French editions.** English is at `/` and French at `/fr`. Each shows articles originally published in that language, with the interface and analysis to match. Articles are not machine-translated.
- **News cards.** Each card shows the sentiment, the AI-estimated framing label, and the left / center / right percentages.
- **Full article analysis.** Signed-in readers get a neutral summary, the confidence level, framing notes, and loaded terms quoted from the article.
- **Related articles.** Up to five similar stories in the same language, found by comparing embeddings. Weak matches are hidden.
- **Scraping pipeline.** Finds story links on each source's homepage, skips articles already stored, and saves only pages that pass validation.
- **Analysis pipeline.** Processes every article still waiting for analysis, and checks the AI's output before saving it.
- **Accounts.** Sign-up and sign-in with Clerk.
- **Analytics.** PostHog records article clicks, pipeline runs, errors, and AI usage.

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | <img src="docs/logos/nextjs.svg" height="20" alt=""> Next.js 16 (App Router) <br> <picture><source media="(prefers-color-scheme: dark)" srcset="docs/logos/react-dark.svg"><img src="docs/logos/react.svg" height="20" alt=""></picture> React 19 <br> <img src="docs/logos/typescript.svg" height="20" alt=""> TypeScript |
| Styling | <img src="docs/logos/tailwindcss.svg" height="20" alt=""> Tailwind CSS 4 |
| Authentication | <picture><source media="(prefers-color-scheme: dark)" srcset="docs/logos/clerk-dark.svg"><img src="docs/logos/clerk.svg" height="20" alt=""></picture> Clerk |
| Database | <img src="docs/logos/supabase.svg" height="20" alt=""> Supabase <br> <img src="docs/logos/postgresql.svg" height="20" alt=""> Postgres with pgvector |
| Scraping and parsing | <picture><source media="(prefers-color-scheme: dark)" srcset="docs/logos/firecrawl-dark.svg"><img src="docs/logos/firecrawl.svg" height="20" alt=""></picture> Firecrawl <br> <img src="docs/logos/cheerio.svg" height="20" alt=""> Cheerio |
| AI | <picture><source media="(prefers-color-scheme: dark)" srcset="docs/logos/vercel-dark.svg"><img src="docs/logos/vercel.svg" height="20" alt=""></picture> Vercel AI SDK <br> <picture><source media="(prefers-color-scheme: dark)" srcset="docs/logos/openai-dark.svg"><img src="docs/logos/openai.svg" height="20" alt=""></picture> OpenAI: `gpt-6.1-terra` for analysis, `text-embedding-3-small` for embeddings |
| Validation | <img src="docs/logos/zod.svg" height="20" alt=""> Zod |
| Analytics and monitoring | <picture><source media="(prefers-color-scheme: dark)" srcset="docs/logos/posthog-dark.svg"><img src="docs/logos/posthog.svg" height="20" alt=""></picture> PostHog <br> <picture><source media="(prefers-color-scheme: dark)" srcset="docs/logos/opentelemetry-dark.svg"><img src="docs/logos/opentelemetry.svg" height="20" alt=""></picture> OpenTelemetry |

## How it works

```text
Sources in Supabase
  → POST /api/scrape    Firecrawl fetches pages, Cheerio extracts and validates articles
  → POST /api/analyze   OpenAI writes the analysis and an embedding
  → Website             Shows analyzed articles and related stories
```

Pages only read stored data. Scraping and AI calls run on the server, behind routes protected by an admin secret.

## Getting started

You need Node.js 22.22 or later, and accounts with Supabase, Clerk, Firecrawl, and OpenAI. PostHog is used for analytics.

1. **Install the project.**

   ```bash
   git clone https://github.com/senghok510/biasly.git
   cd biasly
   npm install
   ```

2. **Add your keys.** Copy the example file, then fill in `.env.local`. Choose any long random value for `BIASLY_ADMIN_SECRET`.

   ```bash
   cp .env.example .env.local
   ```

3. **Set up the database.** In the Supabase SQL Editor, run `supabase/schema.sql`, then `supabase/seed.sql`. The other two SQL files only upgrade older databases.

4. **Start the app** and open [http://localhost:3000](http://localhost:3000).

   ```bash
   npm run dev
   ```

The home page stays empty until you scrape and analyze some articles.

## Adding articles

With the app running, scrape first and then analyze. Replace `<your-secret>` with your `BIASLY_ADMIN_SECRET`.

```bash
curl -X POST http://localhost:3000/api/scrape \
  -H "x-biasly-admin-secret: <your-secret>" \
  -H "Content-Type: application/json" \
  -d '{"sources": ["Global Voices"], "articlesPerSource": 5}'

curl -X POST http://localhost:3000/api/analyze \
  -H "x-biasly-admin-secret: <your-secret>"
```

Leave out `sources` to scrape every active source. Progress appears in the dev server's terminal. These calls use Firecrawl credits and paid OpenAI tokens.

## Project structure

```text
app/            Pages and API routes
components/     Interface components
lib/
  ai/           Article analysis and embeddings
  i18n/         English and French text
  parsing/      Link extraction, cleanup, and validation
  pipeline/     Scrape and analysis runs
  scraping/     Firecrawl client and limits
  supabase/     Database client, types, and queries
supabase/       Database schema, seed data, and upgrades
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build |
| `npm run typecheck` | Check types |
| `npm run lint` | Run ESLint |

## Current status

- Scraping and analysis are started manually. An automatic daily run is planned.
- Each home page shows its 12 latest analyzed articles.
- Some interface elements, such as the newsletter form, are placeholders.

## Content sources

The active sources are the English and French editions of [Global Voices](https://globalvoices.org/), published under [Creative Commons Attribution 3.0](https://creativecommons.org/licenses/by/3.0/) unless an article says otherwise. Check a source's terms before activating it.
