-- À exécuter une fois dans SQL Editor (alerte RLS éventuelle : « Run without RLS »).
-- 1. Pratiques des passions en anglais.
-- 2. Chiffre clé : « +3 ans d'expérience professionnelle dans la data ».

alter table public.interests add column if not exists keywords_en text[] not null default '{}';

update public.interests i set keywords_en = v.en
from (values
  ('Art', array['Guitar','Piano','Music composition','Music production','Museums','Artist management']),
  ('Sport', array['Football','Boxing','Running']),
  ('Bien-être mental', array['Meditation','Personal development','Journaling'])
) as v(fr, en)
where i.title->>'fr' = v.fr and i.keywords_en = '{}';

update public.settings s
set key_figures = coalesce((
  select jsonb_agg(
    case
      when e->>'value' = '+3' or e->'label'->>'fr' in ('ans d''alternance en data', 'ans d''expérience professionnelle')
        then '{"value":"+3","label":{"fr":"ans d''expérience professionnelle dans la data","en":"years of professional experience in data"}}'::jsonb
      else e
    end order by n)
  from jsonb_array_elements(s.key_figures) with ordinality as f(e, n)
), '[]'::jsonb)
where s.id = 1;

notify pgrst, 'reload schema';
