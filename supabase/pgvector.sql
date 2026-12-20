-- Adds embeddings and related article search to an existing biasly database.
-- Run once in Supabase Dashboard > SQL Editor. Running it again is safe.
-- New databases only need schema.sql, which already includes all of this.

begin;

create extension if not exists vector with schema extensions;

alter table public.article_analyses
  add column if not exists embedding extensions.vector(1536);

-- One list keeps results exact while there are few articles, but does not make
-- searches faster. With many thousands of articles, rebuild it with more lists
-- (about rows / 1000) and raise ivfflat.probes, or matches will be missed.
create index if not exists article_analyses_embedding_idx
  on public.article_analyses
  using ivfflat (embedding extensions.vector_cosine_ops) with (lists = 1);

-- An article now counts as analyzed only when its embedding is saved too.
create or replace function public.set_article_analyzed_at()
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

-- The articles closest in meaning to the current one, closest first.
create or replace function public.match_related_articles(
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
  order by article_analyses.embedding operator(extensions.<=>) query_embedding
  limit least(match_count, 5);
$$;

revoke execute on function
  public.match_related_articles(uuid, extensions.vector, int)
from public, anon, authenticated;

grant execute on function
  public.match_related_articles(uuid, extensions.vector, int)
to service_role;

-- Makes the Data API see the new column and function immediately.
notify pgrst, 'reload schema';

commit;
