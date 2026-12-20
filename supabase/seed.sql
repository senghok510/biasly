-- Starting sources, in English and French. Safe to run again: existing rows are
-- left unchanged.
--
-- Only turn a source on once its terms allow this use:
--   Global Voices (both editions): Creative Commons Attribution 3.0, unless an article says otherwise.
--   Basta!: Creative Commons, non-commercial use only, no changes.
--   France Info: no open license found. Needs permission, or headline-and-link use.

insert into public.sources
  (name, listing_url, parser_strategy, language, is_active)
values
  ('Global Voices', 'https://globalvoices.org/', 'global-voices', 'en', true),
  ('Global Voices en français', 'https://fr.globalvoices.org/', 'global-voices', 'fr', true),
  ('France Info', 'https://www.franceinfo.fr/', null, 'fr', false),
  ('Basta!', 'https://basta.media/', null, 'fr', false)
on conflict (listing_url) do nothing;
