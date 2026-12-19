-- À exécuter une fois dans SQL Editor.
-- Hero : nouvelle petite ligne, nouvelle phrase sous le nom, accroche retirée.

update public.profile set
  domain   = '{"fr":"Data & Business Analyst — Paris","en":"Data & Business Analyst — Paris"}'::jsonb,
  tagline  = '{"fr":"Des données aux décisions","en":"From data to decisions"}'::jsonb,
  headline = '{"fr":"","en":""}'::jsonb
where id = 1;

notify pgrst, 'reload schema';
