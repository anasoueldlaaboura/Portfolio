-- À exécuter une fois dans SQL Editor (si Supabase affiche une alerte RLS : « Run without RLS »,
-- aucune table n'est créée ici).
-- 1. Passions & curiosités en 3 groupes. Les anciennes entrées ne sont PAS supprimées :
--    elles sont seulement masquées (published = false), pour que tu puisses récupérer leurs photos.
-- 2. Chiffre clé : « +3 ans d'expérience professionnelle ».

update public.interests set published = false
where title->>'fr' not in ('Art', 'Sport', 'Bien-être mental');

insert into public.interests (title, description, keywords, sort, published)
select v.title::jsonb, '{"fr":"","en":""}'::jsonb, v.keywords, v.sort, true
from (values
  ('{"fr":"Art","en":"Art"}', array['Guitare','Piano','Composition musicale','Production musicale','Musées','Management d''artistes'], 0),
  ('{"fr":"Sport","en":"Sport"}', array['Football','Boxe anglaise','Course à pied'], 1),
  ('{"fr":"Bien-être mental","en":"Mental well-being"}', array['Méditation','Développement personnel','Journaling'], 2)
) as v(title, keywords, sort)
where not exists (select 1 from public.interests i where i.title->>'fr' = v.title::jsonb->>'fr');

-- Si un groupe existait déjà, on met juste à jour ses pratiques et on le rend visible
update public.interests i set keywords = v.keywords, published = true
from (values
  ('Art', array['Guitare','Piano','Composition musicale','Production musicale','Musées','Management d''artistes']),
  ('Sport', array['Football','Boxe anglaise','Course à pied']),
  ('Bien-être mental', array['Méditation','Développement personnel','Journaling'])
) as v(fr, keywords)
where i.title->>'fr' = v.fr;

update public.settings s
set key_figures = coalesce((
  select jsonb_agg(
    case
      when e->'label'->>'fr' in ('ans d''alternance en data', 'ans d''expérience professionnelle')
        then '{"value":"+3","label":{"fr":"ans d''expérience professionnelle","en":"years of professional experience"}}'::jsonb
      else e
    end order by n)
  from jsonb_array_elements(s.key_figures) with ordinality as f(e, n)
), '[]'::jsonb)
where s.id = 1;

notify pgrst, 'reload schema';
