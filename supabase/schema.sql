-- biasly database schema. Run once in Supabase Dashboard > SQL Editor.
-- After this first run, apply changes with ALTER statements and keep this file
-- and lib/supabase/types.ts in step with them.

begin;

create extension if not exists vector with schema extensions;

-- Tables ---------------------------------------------------------------------

create table public.sources (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  listing_url text not null unique,
  parser_strategy text,
  -- Articles inherit their source's language.
  language text not null check (language in ('en', 'fr')),
  is_active boolean not null default true,
  logo_url text,
  created_at timestamptz not null default now()
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.sources (id) on delete restrict,
  original_url text not null unique,
  canonical_url text unique,
  title text not null check (btrim(title) <> ''),
  image_url text not null check (btrim(image_url) <> ''),
  published_at timestamptz not null,
  raw_text text not null check (btrim(raw_text) <> ''),
  scraped_at timestamptz not null default now(),
  -- Set by a trigger when an analysis and its embedding are saved.
  analyzed_at timestamptz
);

create table public.article_analyses (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null unique references public.articles (id) on delete cascade,
  summary text not null,
  sentiment_score numeric(4, 3) not null check (sentiment_score between -1 and 1),
  sentiment_label text not null
    check (sentiment_label in ('positive', 'neutral', 'negative')),
  bias_label text not null
    check (bias_label in ('left', 'center', 'right', 'mixed', 'unclear')),
  left_percentage numeric(5, 2) not null check (left_percentage between 0 and 100),
  center_percentage numeric(5, 2) not null check (center_percentage between 0 and 100),
  right_percentage numeric(5, 2) not null check (right_percentage between 0 and 100),
  bias_score numeric(5, 4) not null
    generated always as ((right_percentage - left_percentage) / 100) stored,
  confidence numeric(4, 3) not null check (confidence between 0 and 1),
  framing_notes text not null,
  loaded_terms text[] not null default '{}',
  disclaimer text not null,
  model text not null,
  -- Null until it is created. The article is not published before then.
  embedding extensions.vector(1536),
  created_at timestamptz not null default now(),
  constraint article_analyses_percentages_total_100
    check (left_percentage + center_percentage + right_percentage = 100)
);

create table public.logs (
  id bigint generated always as identity primary key,
  pipeline text not null
    check (pipeline in ('scrape', 'analyze', 'cron')),
  level text not null check (level in ('info', 'warn', 'error')),
  message text not null,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- Indexes --------------------------------------------------------------------

create index articles_source_id_idx on public.articles (source_id);
create index articles_analyzed_published_at_idx
  on public.articles (published_at desc) where analyzed_at is not null;
create index logs_created_at_idx on public.logs (created_at desc);
-- One list keeps results exact while there are few articles, but does not make
-- searches faster. With many thousands of articles, rebuild it with more lists
-- (about rows / 1000) and raise ivfflat.probes, or matches will be missed.
create index article_analyses_embedding_idx
  on public.article_analyses
  using ivfflat (embedding extensions.vector_cosine_ops) with (lists = 1);

-- Mark an article as analyzed when its analysis and embedding are saved ------

create function public.set_article_analyzed_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.embedding is not null then
    update public.articles
    set analyzed_at = now()
    where id = new.article_id;
  end if;
  return null;
end;
$$;

revoke execute on function public.set_article_analyzed_at()
  from public, anon, authenticated, service_role;

create trigger article_analyses_set_analyzed_at
  after insert or update on public.article_analyses
  for each row execute function public.set_article_analyzed_at();

-- Related articles in the same language, closest in meaning first ------------

create function public.match_related_articles(
  current_article_id uuid,
  query_embedding extensions.vector(1536),
  match_count int default 5
)
returns table (article_id uuid, distance double precision)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    article_analyses.article_id,
    article_analyses.embedding operator(extensions.<=>) query_embedding
  from public.article_analyses
  join public.articles on articles.id = article_analyses.article_id
  join public.sources on sources.id = articles.source_id
  where article_analyses.embedding is not null
    and articles.analyzed_at is not null
    and articles.id <> current_article_id
    and sources.language = (
      select current_source.language
      from public.articles as current_article
      join public.sources as current_source
        on current_source.id = current_article.source_id
      where current_article.id = current_article_id
    )
  order by article_analyses.embedding operator(extensions.<=>) query_embedding
  limit least(match_count, 5);
$$;

-- Access ---------------------------------------------------------------------
-- Only the server reads and writes these tables. Public roles get no grants and
-- no policies, because sign-in is handled by Clerk: a public read policy would
-- expose full article text to signed-out readers. The server cannot delete.

alter table public.sources enable row level security;
alter table public.articles enable row level security;
alter table public.article_analyses enable row level security;
alter table public.logs enable row level security;

revoke all on
  public.sources, public.articles, public.article_analyses, public.logs
from anon, authenticated, service_role;

grant select, insert, update on
  public.sources, public.articles, public.article_analyses, public.logs
to service_role;

revoke execute on function
  public.match_related_articles(uuid, extensions.vector, int)
from public, anon, authenticated;

grant execute on function
  public.match_related_articles(uuid, extensions.vector, int)
to service_role;

commit;
