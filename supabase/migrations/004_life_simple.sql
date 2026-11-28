-- À exécuter une fois dans SQL Editor (après 002 et 003).
-- Section LIFE simplifiée : titre + photos/vidéos + mots-clés animés.

alter table public.books     add column if not exists keywords text[] not null default '{}';
alter table public.books     add column if not exists media jsonb not null default '[]';
alter table public.travels   add column if not exists keywords text[] not null default '{}';
alter table public.travels   add column if not exists media jsonb not null default '[]';
alter table public.music     add column if not exists keywords text[] not null default '{}';
alter table public.music     add column if not exists media jsonb not null default '[]';
alter table public.interests add column if not exists keywords text[] not null default '{}';
alter table public.interests add column if not exists media jsonb not null default '[]';

-- Voyage vs ville où j'ai vécu
alter table public.travels add column if not exists kind text not null default 'visited';
alter table public.travels drop constraint if exists travels_kind_check;
alter table public.travels add constraint travels_kind_check check (kind in ('visited', 'lived'));
alter table public.travels add column if not exists city text;
alter table public.travels alter column place drop not null;
alter table public.travels alter column place set default '';

-- Vidéos autorisées dans le stockage (50 Mo max par fichier, limite du plan gratuit)
update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','image/avif','video/mp4','video/webm','video/quicktime']
where id = 'media';

-- Les centres d'intérêt d'exemple (Livres, Gens, Voyage, Musique) faisaient doublon avec les
-- sections dédiées : on les retire s'ils n'ont pas été modifiés (aucune image).
-- Cette section sert désormais à tout le reste : sport, photo, cuisine…
delete from public.interests
where title->>'en' in ('Books', 'People', 'Travel', 'Music') and image_url is null and media = '[]';

-- Langues : salutation affichée en grand (Bonjour, Ciao, Hello, Hola)
update public.profile set languages = (
  select jsonb_agg(case when l ? 'hello' then l else l || jsonb_build_object('hello',
    case l->'name'->>'en' when 'French' then 'Bonjour' when 'Italian' then 'Ciao'
                          when 'English' then 'Hello' when 'Spanish' then 'Hola' else '' end) end)
  from jsonb_array_elements(languages) l)
where id = 1 and jsonb_array_length(languages) > 0;
