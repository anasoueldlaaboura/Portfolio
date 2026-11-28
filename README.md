# Anas — Personal Digital Experience

Portfolio bilingue FR/EN avec administration privée. 100 % gratuit : Next.js (Vercel Hobby) + Supabase (free tier : Postgres, Auth, Storage).

## Stack

| Besoin | Choix | Coût |
|---|---|---|
| Frontend + backend | Next.js 15 (App Router, Server Actions, ISR) | gratuit |
| Base de données | Supabase Postgres + Row Level Security | free tier |
| Auth admin | Supabase Auth (email + mot de passe, hashés bcrypt) | free tier |
| Images | Supabase Storage + compression WebP côté navigateur + `next/image` (AVIF/WebP, responsive, lazy) | free tier |
| Animations | Motion + Lenis (smooth scroll) — tout en `transform`/`opacity` | open source |
| Typo | Cormorant Garamond + Manrope, auto-hébergées (@fontsource) | open source |
| Hébergement | Vercel Hobby (ou Netlify / Cloudflare Pages) | gratuit |

## Mise en route (≈ 15 min)

1. **Supabase** — crée un projet gratuit sur supabase.com.
2. **SQL Editor** → exécute `supabase/schema.sql`, puis `supabase/seed.sql` (contenu issu de ton CV).
3. **Authentication → Users → Add user** : crée ton compte (email + mot de passe fort).
4. **Authentication → Sign In / Providers** : désactive *Allow new users to sign up* (personne d'autre ne pourra créer de compte).
5. Dans SQL Editor, déclare-toi admin :
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'TON_EMAIL';
   ```
6. **Project Settings → API** : copie l'URL et la clé `anon` dans `.env.local` (voir `.env.example`).
7. En local :
   ```bash
   npm install
   npm run dev        # http://localhost:3000  — admin : /admin
   ```
8. **Déploiement Vercel** : importe le repo GitHub, ajoute les 3 variables d'environnement, deploy.

Sans `.env.local`, le site tourne en mode démo avec le contenu de `src/content/seed.json`.

## Utiliser l'admin (sans toucher au code)

Va sur `/admin`, connecte-toi avec ton email et ton mot de passe.

- **Profil, Réglages** : textes principaux, portrait, LinkedIn, SEO, citation.
- **Parcours pro** (Expériences, Formation, Expertise, Projets, Outils) : ajouter, modifier, supprimer, publier/masquer, réordonner (▲▼).
- **Life** (Centres d'intérêt, Livres, Voyages & villes, Musique, Galerie) : un titre (ou un pays), des photos/vidéos et des mots-clés qui défilent.
- **En ce moment** : un clic dans les listes ajoute l'élément au bandeau « Currently ».
- **Sections affichées** : activer ou masquer chaque section (sauf le Hero).
- **Textes du site** : tous les titres de sections, boutons et petites phrases, en FR et EN. Champ vide = texte par défaut.
- Chaque formulaire a un **aperçu en direct** (FR/EN) avec la typographie du site.
- Les modifications apparaissent sur le site public en moins d'une minute.

## Sécurité

- Lecture publique uniquement du contenu `published = true` (RLS Postgres).
- Écriture uniquement si l'utilisateur est dans `public.admins` — vérifié **en base** (RLS) et **côté serveur** (Server Actions).
- `/admin` protégé par le middleware + vérification serveur dans le layout ; `noindex`.
- Validation de toutes les écritures avec Zod (schéma généré depuis la config admin).
- Uploads : images uniquement (JPEG/PNG/WebP/AVIF), 8 Mo max côté bucket, ré-encodées en WebP.
- Seule la clé `anon` est côté client (c'est prévu pour) ; aucune clé `service_role` dans le projet.

## Ajouter une section plus tard

1. Créer la table dans Supabase (copier le modèle d'une table existante + la boucle RLS de `schema.sql`).
2. Ajouter une entrée dans `src/lib/admin/schema.ts` → l'admin (liste, formulaire, validation) est généré automatiquement.
3. Créer le composant dans `src/components/sections/` et l'ajouter dans `src/app/[locale]/page.tsx`.

## i18n

- URLs localisées : `/en`, `/fr`, `/en/work/<slug>`… ; langue mémorisée dans un cookie, détection `Accept-Language`.
- Textes d'interface : `src/i18n/dictionaries.ts`.
- Contenu éditorial : champs jsonb `{"fr": "...", "en": "..."}` éditables côte à côte dans l'admin. Si une langue est vide, l'autre sert de repli.

## Placeholders à remplir

Tout ce qui est entre crochets (`[PROJECT TITLE]`, `[LINKEDIN URL]`, `[CURRENTLY READING]`…) attend ton contenu réel, depuis l'admin.
