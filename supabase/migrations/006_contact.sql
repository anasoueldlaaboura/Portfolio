-- À exécuter une fois dans SQL Editor.
-- Infos pratiques affichées en bas du hero, à côté de « Basé à Paris, France ».

alter table public.profile add column if not exists email text;
alter table public.profile add column if not exists phone text;
alter table public.profile add column if not exists facts jsonb not null default '{}'; -- une info par ligne, FR/EN

update public.profile set
  email = coalesce(email, 'anasoueld.pro@gmail.com'),
  phone = coalesce(phone, '+33 6 02 73 00 41'),
  facts = case when facts = '{}'::jsonb
               then '{"fr":"Permis B\nNationalité italienne","en":"Driving licence (B)\nItalian citizen"}'::jsonb
               else facts end
where id = 1;

notify pgrst, 'reload schema';
