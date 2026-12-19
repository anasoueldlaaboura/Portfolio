-- =====================================================================
-- ANAS — Personal Digital Experience
-- Schéma Supabase (Postgres). À exécuter une fois dans SQL Editor.
--
-- Convention i18n : chaque champ éditorial traduisible est un jsonb
-- de la forme {"fr": "...", "en": "..."}. Ajouter une langue = ajouter
-- une clé, sans migration ni table supplémentaire.
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Admins : seuls les utilisateurs listés ici peuvent écrire.
-- (Les comptes eux-mêmes vivent dans auth.users, mots de passe hashés
--  par Supabase Auth.)
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Trigger générique updated_at
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

-- ---------------------------------------------------------------------
-- Singletons
-- ---------------------------------------------------------------------
create table if not exists public.profile (
  id int primary key default 1 check (id = 1),
  name text not null default '[YOUR NAME]',
  full_name text,
  tagline jsonb not null default '{"fr":"DATA × BUSINESS × LIFE","en":"DATA × BUSINESS × LIFE"}',
  quote_author jsonb not null default '{}',
  headline jsonb not null default '{}',     -- phrase courte sous le nom
  intro jsonb not null default '{}',        -- texte d'introduction (Home)
  about jsonb not null default '{}',        -- texte long "The person behind the data"
  looking_for jsonb not null default '{}',  -- ce que je cherche
  location text,
  email text,                               -- affiché en bas du hero (protégé des robots)
  phone text,
  facts jsonb not null default '{}',        -- infos pratiques, une par ligne (FR/EN)
  domain jsonb not null default '{}',
  portrait_url text,
  portrait_alt jsonb not null default '{}',
  languages jsonb not null default '[]',    -- [{"name":{"fr","en"},"level":"C1"}]
  updated_at timestamptz not null default now()
);

create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  linkedin_url text,
  default_locale text not null default 'en' check (default_locale in ('fr','en')),
  seo_title jsonb not null default '{}',
  seo_description jsonb not null default '{}',
  og_image_url text,
  footer_note jsonb not null default '{}',
  quote jsonb not null default '{}',        -- grande citation qui traverse l'écran
  sections jsonb not null default '{}',     -- sections activées/désactivées depuis l'admin
  key_figures jsonb not null default '[]',  -- chiffres clés [{"value","label":{fr,en}}]
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Collections (toutes : sort + published + timestamps)
-- ---------------------------------------------------------------------
create table if not exists public.timeline (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'work' check (kind in ('work','education','side')), -- side = expériences passées
  title jsonb not null default '{}',        -- rôle ou diplôme
  organization text not null default '',
  team jsonb not null default '{}',
  period text,                              -- "2025 — 2026"
  description jsonb not null default '{}',
  skills text[] not null default '{}',
  is_current boolean not null default false, -- « En ce moment » → bandeau Currently
  highlight boolean not null default false, -- diplôme mis en avant
  badge jsonb not null default '{}',        -- ex. classement de l'université
  logo_url text,                            -- logo de l'établissement
  sort int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.expertise (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null default '{}',
  description jsonb not null default '{}',
  skills text[] not null default '{}',
  sort int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title jsonb not null default '{}',
  category jsonb not null default '{}',
  summary jsonb not null default '{}',
  context jsonb not null default '{}',
  problem jsonb not null default '{}',
  approach jsonb not null default '{}',
  data jsonb not null default '{}',
  solution jsonb not null default '{}',
  insight jsonb not null default '{}',
  impact jsonb not null default '{}',
  technologies text[] not null default '{}',
  skills text[] not null default '{}',
  cover_url text,
  images jsonb not null default '[]',       -- [{"url":"...","alt":{"fr","en"}}]
  links jsonb not null default '[]',        -- [{"label":"...","url":"..."}]
  project_date date,
  is_current boolean not null default false, -- « En ce moment » → bandeau Currently
  sort int not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null default '',
  category jsonb not null default '{}',
  cover_url text,
  rating int check (rating between 0 and 5),
  status text not null default 'read' check (status in ('reading','read','to_read')),
  note jsonb not null default '{}',         -- note personnelle courte
  comment jsonb not null default '{}',      -- commentaire long
  read_date date,
  is_current boolean not null default false, -- « En ce moment » → bandeau Currently
  keywords text[] not null default '{}',      -- pratiques (FR)
  keywords_en text[] not null default '{}',   -- pratiques (EN)
  media jsonb not null default '[]',        -- [{"url","type":"image|video"}]
  sort int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.travels (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'visited' check (kind in ('visited','lived')), -- voyage ou ville vécue
  city text,
  year text,                                -- année du voyage (carte postale)
  place text default '',
  country text not null default '',
  country_code text,                        -- ISO numérique (carte du monde)
  lat double precision,
  lng double precision,
  visited text,                             -- "Été 2024"
  description jsonb not null default '{}',
  anecdote jsonb not null default '{}',
  cover_url text,
  photos jsonb not null default '[]',
  is_current boolean not null default false, -- « En ce moment » → bandeau Currently
  keywords text[] not null default '{}',      -- mots-clés animés
  media jsonb not null default '[]',        -- [{"url","type":"image|video"}]
  sort int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  level int check (level between 1 and 5),
  years numeric(4,1),
  usage jsonb not null default '{}',
  context jsonb not null default '{}',
  is_current boolean not null default false, -- « En ce moment » → bandeau Currently
  sort int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  alt jsonb not null default '{}',
  caption jsonb not null default '{}',
  format text not null default 'portrait' check (format in ('portrait','landscape','wide','square')),
  sort int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.music (
  id uuid primary key default gen_random_uuid(),
  artist text not null,
  track text not null,
  genre text,
  cover_url text,
  link text,
  is_current boolean not null default false,
  keywords text[] not null default '{}',      -- mots-clés animés
  media jsonb not null default '[]',        -- [{"url","type":"image|video"}]
  sort int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.now_items (
  id uuid primary key default gen_random_uuid(),
  label jsonb not null default '{}',        -- "Currently learning"
  value jsonb not null default '{}',
  in_ticker boolean not null default true,
  sort int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.interests (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null default '{}',
  description jsonb not null default '{}',
  image_url text,
  is_current boolean not null default false, -- « En ce moment » → bandeau Currently
  keywords text[] not null default '{}',      -- mots-clés animés
  media jsonb not null default '[]',        -- [{"url","type":"image|video"}]
  sort int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Triggers + RLS
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['profile','settings','timeline','expertise','projects','books','travels','tools','gallery','music','now_items','interests']
  loop
    execute format('drop trigger if exists trg_touch on public.%I', t);
    execute format('create trigger trg_touch before update on public.%I for each row execute function public.touch_updated_at()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "admin write" on public.%I', t);
    execute format('create policy "admin write" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
    execute format('drop policy if exists "public read" on public.%I', t);
  end loop;

  -- Singletons : lecture publique
  foreach t in array array['profile','settings']
  loop
    execute format('create policy "public read" on public.%I for select using (true)', t);
  end loop;

  -- Collections : le public ne voit que le contenu publié
  foreach t in array array['timeline','expertise','projects','books','travels','tools','gallery','music','now_items','interests']
  loop
    execute format('create policy "public read" on public.%I for select using (published or public.is_admin())', t);
  end loop;
end $$;

alter table public.admins enable row level security;
drop policy if exists "self read" on public.admins;
create policy "self read" on public.admins for select to authenticated using (user_id = auth.uid());

-- ---------------------------------------------------------------------
-- Textes d'interface (titres de sections, boutons…) modifiables dans l'admin.
-- key = chemin dans le dictionnaire, ex. "books.title"
-- ---------------------------------------------------------------------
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

-- Droits API (la sécurité reste assurée par RLS)
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

insert into public.profile (id) values (1) on conflict do nothing;
insert into public.settings (id) values (1) on conflict do nothing;

-- ---------------------------------------------------------------------
-- Storage : bucket public en lecture, écriture admin uniquement.
-- Taille max 8 Mo, images uniquement.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800, array['image/jpeg','image/png','image/webp','image/avif','video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media admin insert" on storage.objects;
drop policy if exists "media admin update" on storage.objects;
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
create policy "media admin update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());
create policy "media admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());
