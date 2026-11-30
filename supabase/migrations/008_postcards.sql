-- À exécuter une fois dans SQL Editor.
-- Voyages en cartes postales : ajout de l'année.

alter table public.travels add column if not exists year text;

notify pgrst, 'reload schema';
