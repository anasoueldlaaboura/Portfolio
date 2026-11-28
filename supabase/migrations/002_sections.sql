-- À exécuter une fois dans SQL Editor (projet déjà créé avec schema.sql).

-- 1. Sections activables/désactivables depuis l'admin
alter table public.settings add column if not exists sections jsonb not null default '{}';

-- 2. Table des textes d'interface (si pas encore créée)
create table if not exists public.ui_texts (
  key text primary key,
  value jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.ui_texts enable row level security;
drop policy if exists "public read" on public.ui_texts;
drop policy if exists "admin write" on public.ui_texts;
create policy "public read" on public.ui_texts for select using (true);
create policy "admin write" on public.ui_texts for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 3. Droits d'accès à l'API (la sécurité reste assurée par les règles RLS)
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
