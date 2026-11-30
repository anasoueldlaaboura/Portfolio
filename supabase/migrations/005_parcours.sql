-- À exécuter une fois dans SQL Editor.

-- 1. Nouveau type de parcours : "side" = expériences passées (jobs qui m'ont formé)
alter table public.timeline drop constraint if exists timeline_kind_check;
alter table public.timeline add constraint timeline_kind_check check (kind in ('work', 'education', 'side'));

-- 2. Diplôme mis en avant + badge (ex. classement)
alter table public.timeline add column if not exists highlight boolean not null default false;
alter table public.timeline add column if not exists badge jsonb not null default '{}';

update public.timeline
set highlight = true,
    badge = '{"fr":"13ᵉ université mondiale · 1ʳᵉ en France — Classement de Shanghai 2026","en":"#13 worldwide · #1 in France — 2026 Shanghai Ranking"}'
where kind = 'education' and organization = 'Université Paris-Saclay';

-- 3. Expériences passées (ajoutées une seule fois)
insert into public.timeline (kind, title, organization, sort, published)
select * from (values
  ('side', '{"fr":"Livreur de presse","en":"Newspaper delivery"}'::jsonb, 'Rayaud Express', 0, true),
  ('side', '{"fr":"Agent d''entrepôt","en":"Warehouse operative"}'::jsonb, 'Kuehne+Nagel', 1, true),
  ('side', '{"fr":"Préparateur de commandes","en":"Order picker"}'::jsonb, 'Kuehne+Nagel', 2, true),
  ('side', '{"fr":"Agent d''accueil","en":"Front desk agent"}'::jsonb, 'Basic-Fit', 3, true),
  ('side', '{"fr":"Équipier restauration","en":"Crew member"}'::jsonb, 'McDonald''s', 4, true),
  ('side', '{"fr":"Équipier restauration","en":"Crew member"}'::jsonb, 'Subway', 5, true)
) as v(kind, title, organization, sort, published)
where not exists (select 1 from public.timeline where kind = 'side');

notify pgrst, 'reload schema';
