-- À exécuter une fois dans SQL Editor.

-- 1. Interrupteur « En ce moment » : alimente automatiquement le bandeau Currently
alter table public.timeline  add column if not exists is_current boolean not null default false;
alter table public.books     add column if not exists is_current boolean not null default false;
alter table public.projects  add column if not exists is_current boolean not null default false;
alter table public.interests add column if not exists is_current boolean not null default false;
alter table public.tools     add column if not exists is_current boolean not null default false;
alter table public.travels   add column if not exists is_current boolean not null default false;

-- 2. Carte du monde : chaque voyage est rattaché à un pays (code ISO numérique, ex. 250 = France)
alter table public.travels add column if not exists country_code text;

-- 3. Le Master et l'alternance actuelle passent « en ce moment »
update public.timeline set is_current = true
where organization in ('Université Paris-Saclay', 'Groupama Assurances Mutuelles');

-- 4. Retire les éléments de bandeau encore en [PLACEHOLDER] et le doublon Master/alternance
delete from public.now_items where value->>'en' like '[%' or value->>'fr' like '[%';
delete from public.now_items where label->>'en' = 'Currently working on';
