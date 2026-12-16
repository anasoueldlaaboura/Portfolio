-- À exécuter une fois dans SQL Editor.
-- Restructuration : « Pourquoi moi » (remplace « Ce que je fais »), chiffres clés,
-- partie 2 « La personne », badge du Master mis à jour.

-- 1. Chiffres clés (bande animée au-dessus de « Pourquoi moi »)
alter table public.settings add column if not exists key_figures jsonb not null default '[]';
update public.settings set key_figures = '[
  {"value":"2","label":{"fr":"ans d''alternance en data","en":"years as a data apprentice"}},
  {"value":"5","label":{"fr":"langues parlées","en":"languages spoken"}},
  {"value":"13ᵉ","label":{"fr":"université mondiale (Shanghai 2026)","en":"university worldwide (Shanghai 2026)"}},
  {"value":"5","label":{"fr":"villes, 2 pays","en":"cities, 2 countries"}}
]'::jsonb
where id = 1 and key_figures = '[]'::jsonb;

-- 2. « Pourquoi moi » : 4 raisons (table expertise). Les 4 anciens domaines génériques sont retirés.
delete from public.expertise
where title->>'en' in ('Data Analysis', 'Business Intelligence', 'Business Analysis', 'Data');

insert into public.expertise (title, description, sort, published)
select * from (values
  ('{"fr":"Déjà opérationnel","en":"Already hands-on"}'::jsonb,
   '{"fr":"Deux ans d''alternance data dans un grand groupe : Groupama d''Oc, puis Groupama Assurances Mutuelles. Indicateurs, tableaux de bord, analyses de marché : je connais déjà le terrain.","en":"Two years as a data apprentice in a major group: Groupama d''Oc, then Groupama Assurances Mutuelles. KPIs, dashboards, market analyses: I already know the field."}'::jsonb, 0, true),
  ('{"fr":"Le pont entre métier et tech","en":"The bridge between business and tech"}'::jsonb,
   '{"fr":"Je participe au recueil des besoins, je traduis les attentes métier en solutions data et je coordonne avec les équipes data et IT pour livrer une réponse claire.","en":"I gather business needs, turn them into data solutions and coordinate with data and IT teams to deliver a clear answer."}'::jsonb, 1, true),
  ('{"fr":"Fait pour l''international","en":"Built for international"}'::jsonb,
   '{"fr":"Cinq langues, des études en Italie et en France : je travaille aussi naturellement en français qu''en anglais ou en italien.","en":"Five languages, studies in Italy and France: I work as naturally in English as in French or Italian."}'::jsonb, 2, true),
  ('{"fr":"J''apprends vite, je m''adapte","en":"Fast learner, quick to adapt"}'::jsonb,
   '{"fr":"Cinq villes, deux pays, et des jobs de terrain avant la data : entrepôt, restauration, accueil. Je trouve ma place vite, dans n''importe quelle équipe.","en":"Five cities, two countries, and hands-on jobs before data: warehouse, restaurants, front desk. I find my place fast, in any team."}'::jsonb, 3, true)
) as v(title, description, sort, published)
where not exists (select 1 from public.expertise);

-- 3. Badge du Master : formulation exacte (Paris-Saclay est 3ᵉ européenne, 1ʳᵉ d'Europe continentale)
update public.timeline
set badge = '{"fr":"13ᵉ mondiale · 1ʳᵉ en France · 1ʳᵉ d''Europe continentale — Classement de Shanghai 2026","en":"#13 worldwide · #1 in France · #1 in continental Europe — 2026 Shanghai Ranking"}'::jsonb
where kind = 'education' and organization = 'Université Paris-Saclay';

-- 4. Sections : introduction retirée, musique désactivée pour le moment
update public.settings
set sections = coalesce(sections, '{}'::jsonb) || '{"intro": false, "music": false}'::jsonb
where id = 1;

-- 5. Citation de la transition, adaptée à « Pro → Person » (seulement si tu ne l'avais pas modifiée)
update public.settings
set quote = '{"fr":"Mais un CV ne dit pas tout.","en":"But a résumé doesn''t tell it all."}'::jsonb
where id = 1 and quote->>'fr' = 'Mais les chiffres ne disent pas tout.';

notify pgrst, 'reload schema';
