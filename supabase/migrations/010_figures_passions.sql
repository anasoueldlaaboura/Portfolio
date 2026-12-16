-- À exécuter une fois dans SQL Editor (cliquer « Run without RLS » si Supabase affiche une alerte :
-- aucune table n'est créée ici).
-- Chiffres clés : 3 ans d'alternance, « 10+ outils data » remplace « 5 villes, 2 pays ».

update public.settings s
set key_figures = coalesce((
  select jsonb_agg(
    case
      when e->'label'->>'fr' = 'ans d''alternance en data' then jsonb_set(e, '{value}', '"3"')
      when e->'label'->>'fr' = 'villes, 2 pays'
        then '{"value":"10+","label":{"fr":"outils data pratiqués","en":"data tools used"}}'::jsonb
      else e
    end order by n)
  from jsonb_array_elements(s.key_figures) with ordinality as f(e, n)
), '[]'::jsonb)
where s.id = 1;

-- « Pourquoi moi » : deux ans → trois ans
update public.expertise
set description = jsonb_build_object(
  'fr', replace(description->>'fr', 'Deux ans d''alternance', 'Trois ans d''alternance'),
  'en', replace(description->>'en', 'Two years as', 'Three years as'))
where title->>'fr' = 'Déjà opérationnel';

notify pgrst, 'reload schema';
