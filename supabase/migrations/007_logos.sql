-- À exécuter une fois dans SQL Editor.
-- Logo d'établissement sur les diplômes (affiché sur la carte du diplôme phare).

alter table public.timeline add column if not exists logo_url text;

update public.timeline set logo_url = '/logos/universite-paris-saclay.webp'
where kind = 'education' and organization = 'Université Paris-Saclay' and logo_url is null;

notify pgrst, 'reload schema';
