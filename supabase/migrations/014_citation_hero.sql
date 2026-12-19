-- À exécuter une fois dans SQL Editor (alerte RLS éventuelle : « Run without RLS »).
-- Hero : petite ligne « Data & Business Analyst » + citation d'Albert Szent-Györgyi sous le prénom.

alter table public.profile add column if not exists quote_author jsonb not null default '{}';

update public.profile set
  domain = '{"fr":"Data & Business Analyst","en":"Data & Business Analyst"}'::jsonb,
  headline = jsonb_build_object(
    'fr', 'Découvrir, c''est voir ce que tout le monde a vu et penser ce que personne n''a pensé.',
    'en', 'Discovery consists of seeing what everybody has seen and thinking what nobody has thought.'),
  quote_author = '{"fr":"Albert Szent-Györgyi · Prix Nobel de médecine 1937","en":"Albert Szent-Györgyi · Nobel Prize in Medicine, 1937"}'::jsonb
where id = 1;

notify pgrst, 'reload schema';
