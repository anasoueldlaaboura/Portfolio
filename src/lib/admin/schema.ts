import { z } from "zod";

/**
 * Configuration déclarative de l'admin.
 * Ajouter une section = ajouter une table en base + une entrée ici. Les formulaires,
 * la liste, la validation et les actions sont générés automatiquement.
 */
export type FieldType =
  | "text" | "textarea" | "l10n" | "l10n_long" | "image" | "images" | "links" | "tags"
  | "number" | "select" | "boolean" | "date" | "languages" | "slug" | "url";

/** Style de l'aperçu en direct (reprend la typographie du site). */
export type PreviewStyle = "display" | "title" | "lede" | "kicker" | "body" | "quote" | "none";

export type Field = {
  name: string; label: string; type: FieldType; required?: boolean; help?: string; preview?: PreviewStyle;
  options?: { value: string; label: string }[]; min?: number; max?: number;
};

export type Entity = {
  key: string; table: string; label: string; singular: string; singleton?: boolean;
  fields: Field[];
  /** Champ(s) affichés dans la liste */
  listTitle: (row: Record<string, unknown>) => string;
  listSub?: (row: Record<string, unknown>) => string;
};

const fr = (v: unknown) => (v && typeof v === "object" ? ((v as { fr?: string; en?: string }).fr || (v as { en?: string }).en || "") : String(v ?? ""));

export const ENTITIES: Entity[] = [
  {
    key: "profile", table: "profile", label: "Profil", singular: "Profil", singleton: true,
    listTitle: (r) => String(r.name),
    fields: [
      { name: "name", label: "Nom affiché (hero)", type: "text", required: true, preview: "display" },
      { name: "full_name", label: "Nom complet (SEO)", type: "text" },
      { name: "tagline", label: "Tagline", type: "l10n", preview: "kicker", help: "Séparer les mots par × — ex. DATA × BUSINESS × LIFE" },
      { name: "headline", label: "Phrase d'accroche", type: "l10n", preview: "lede" },
      { name: "domain", label: "Domaine", type: "l10n", preview: "kicker" },
      { name: "intro", label: "Introduction (Home)", type: "l10n_long", preview: "display" },
      { name: "about", label: "À propos — texte long", type: "l10n_long", help: "Une ligne vide = nouveau paragraphe. Le 1er paragraphe est mis en avant." },
      { name: "looking_for", label: "Ce que je cherche", type: "l10n_long", preview: "quote" },
      { name: "location", label: "Localisation", type: "text" },
      { name: "portrait_url", label: "Portrait (hero)", type: "image" },
      { name: "portrait_alt", label: "Texte alternatif du portrait", type: "l10n", preview: "none" },
      { name: "languages", label: "Langues parlées", type: "languages" },
    ],
  },
  {
    key: "projects", table: "projects", label: "Projets", singular: "Projet",
    listTitle: (r) => fr(r.title), listSub: (r) => fr(r.category),
    fields: [
      { name: "slug", label: "Slug (URL)", type: "slug", required: true, preview: "none", help: "ex. dashboard-portefeuille → /en/work/dashboard-portefeuille" },
      { name: "title", label: "Titre", type: "l10n", required: true, preview: "display" },
      { name: "category", label: "Catégorie", type: "l10n", preview: "kicker" },
      { name: "summary", label: "Résumé", type: "l10n_long", preview: "lede" },
      { name: "cover_url", label: "Image de couverture", type: "image" },
      { name: "project_date", label: "Date", type: "date" },
      { name: "context", label: "Contexte", type: "l10n_long" },
      { name: "problem", label: "The Problem", type: "l10n_long" },
      { name: "approach", label: "The Approach", type: "l10n_long" },
      { name: "data", label: "The Data", type: "l10n_long" },
      { name: "solution", label: "The Solution", type: "l10n_long" },
      { name: "insight", label: "The Insight", type: "l10n_long", preview: "quote" },
      { name: "impact", label: "The Impact", type: "l10n_long" },
      { name: "technologies", label: "Technologies", type: "tags" },
      { name: "skills", label: "Compétences", type: "tags" },
      { name: "images", label: "Captures / images", type: "images" },
      { name: "links", label: "Liens", type: "links" },
      { name: "published", label: "Publié", type: "boolean" },
    ],
  },
  {
    key: "expertise", table: "expertise", label: "Expertise", singular: "Domaine",
    listTitle: (r) => fr(r.title),
    fields: [
      { name: "title", label: "Domaine", type: "l10n", required: true, preview: "display" },
      { name: "description", label: "Description", type: "l10n_long" },
      { name: "skills", label: "Compétences", type: "tags" },
      { name: "published", label: "Publié", type: "boolean" },
    ],
  },
  {
    key: "timeline", table: "timeline", label: "Parcours", singular: "Étape",
    listTitle: (r) => fr(r.title), listSub: (r) => `${r.organization} · ${r.period ?? ""}`,
    fields: [
      { name: "kind", label: "Type", type: "select", options: [{ value: "work", label: "Expérience" }, { value: "education", label: "Formation" }] },
      { name: "title", label: "Rôle / diplôme", type: "l10n", required: true },
      { name: "organization", label: "Organisation", type: "text", required: true },
      { name: "team", label: "Équipe / lieu", type: "l10n" },
      { name: "period", label: "Période", type: "text", help: "ex. 2025 — 2026", preview: "kicker" },
      { name: "description", label: "Description", type: "l10n_long" },
      { name: "skills", label: "Compétences", type: "tags" },
      { name: "published", label: "Publié", type: "boolean" },
    ],
  },
  {
    key: "tools", table: "tools", label: "Outils", singular: "Outil",
    listTitle: (r) => String(r.name), listSub: (r) => String(r.category ?? ""),
    fields: [
      { name: "name", label: "Nom", type: "text", required: true },
      { name: "category", label: "Catégorie", type: "text" },
      { name: "level", label: "Niveau (1–5, optionnel)", type: "number", min: 1, max: 5 },
      { name: "years", label: "Années d'utilisation (optionnel)", type: "number", min: 0, max: 50 },
      { name: "usage", label: "Utilisation", type: "l10n" },
      { name: "context", label: "Contexte", type: "l10n" },
      { name: "published", label: "Publié", type: "boolean" },
    ],
  },
  {
    key: "books", table: "books", label: "Livres", singular: "Livre",
    listTitle: (r) => String(r.title), listSub: (r) => String(r.author ?? ""),
    fields: [
      { name: "title", label: "Titre", type: "text", required: true },
      { name: "author", label: "Auteur", type: "text" },
      { name: "cover_url", label: "Couverture", type: "image" },
      { name: "category", label: "Catégorie", type: "l10n" },
      { name: "status", label: "Statut", type: "select", options: [{ value: "reading", label: "En cours" }, { value: "read", label: "Lu" }, { value: "to_read", label: "À lire" }] },
      { name: "rating", label: "Note (0–5)", type: "number", min: 0, max: 5 },
      { name: "note", label: "Note personnelle (courte)", type: "l10n", preview: "quote" },
      { name: "comment", label: "Commentaire", type: "l10n_long" },
      { name: "read_date", label: "Date de lecture", type: "date" },
      { name: "published", label: "Publié", type: "boolean" },
    ],
  },
  {
    key: "travels", table: "travels", label: "Voyages", singular: "Destination",
    listTitle: (r) => String(r.place), listSub: (r) => String(r.country ?? ""),
    fields: [
      { name: "place", label: "Ville / lieu", type: "text", required: true },
      { name: "country", label: "Pays", type: "text" },
      { name: "lat", label: "Latitude", type: "number", min: -90, max: 90, help: "Clic droit sur Google Maps → copier les coordonnées" },
      { name: "lng", label: "Longitude", type: "number", min: -180, max: 180 },
      { name: "visited", label: "Quand", type: "text", help: "ex. Été 2024" },
      { name: "cover_url", label: "Photo principale", type: "image" },
      { name: "description", label: "Description", type: "l10n_long" },
      { name: "anecdote", label: "Anecdote / souvenir", type: "l10n_long", preview: "quote" },
      { name: "photos", label: "Autres photos", type: "images" },
      { name: "published", label: "Publié", type: "boolean" },
    ],
  },
  {
    key: "music", table: "music", label: "Musique", singular: "Morceau",
    listTitle: (r) => `${r.track} — ${r.artist}`, listSub: (r) => (r.is_current ? "▶ En écoute" : String(r.genre ?? "")),
    fields: [
      { name: "track", label: "Morceau", type: "text", required: true },
      { name: "artist", label: "Artiste", type: "text", required: true },
      { name: "genre", label: "Genre", type: "text" },
      { name: "cover_url", label: "Pochette", type: "image" },
      { name: "link", label: "Lien (Spotify, Apple Music…)", type: "url" },
      { name: "is_current", label: "En écoute maintenant", type: "boolean" },
      { name: "published", label: "Publié", type: "boolean" },
    ],
  },
  {
    key: "now", table: "now_items", label: "Now", singular: "Élément Now",
    listTitle: (r) => `${fr(r.label)} — ${fr(r.value)}`,
    fields: [
      { name: "label", label: "Libellé", type: "l10n", required: true, preview: "kicker", help: "ex. Currently reading / Je lis" },
      { name: "value", label: "Valeur", type: "l10n", required: true },
      { name: "in_ticker", label: "Afficher dans le ticker", type: "boolean" },
      { name: "published", label: "Publié", type: "boolean" },
    ],
  },
  {
    key: "interests", table: "interests", label: "Centres d'intérêt", singular: "Centre d'intérêt",
    listTitle: (r) => fr(r.title),
    fields: [
      { name: "title", label: "Titre", type: "l10n", required: true },
      { name: "description", label: "Description", type: "l10n_long" },
      { name: "image_url", label: "Image", type: "image" },
      { name: "published", label: "Publié", type: "boolean" },
    ],
  },
  {
    key: "gallery", table: "gallery", label: "Galerie", singular: "Photo",
    listTitle: (r) => fr(r.caption) || fr(r.alt) || "Photo", listSub: (r) => String(r.format),
    fields: [
      { name: "image_url", label: "Photo", type: "image", required: true },
      { name: "alt", label: "Texte alternatif (accessibilité)", type: "l10n", required: true, preview: "none" },
      { name: "caption", label: "Légende", type: "l10n", preview: "kicker" },
      { name: "format", label: "Format", type: "select", options: ["portrait", "landscape", "wide", "square"].map((v) => ({ value: v, label: v })) },
      { name: "published", label: "Publié", type: "boolean" },
    ],
  },
  {
    key: "settings", table: "settings", label: "Réglages", singular: "Réglages", singleton: true,
    listTitle: () => "Réglages",
    fields: [
      { name: "linkedin_url", label: "URL LinkedIn", type: "url" },
      { name: "default_locale", label: "Langue par défaut", type: "select", options: [{ value: "en", label: "English" }, { value: "fr", label: "Français" }] },
      { name: "seo_title", label: "Titre SEO", type: "l10n", preview: "title" },
      { name: "seo_description", label: "Description SEO", type: "l10n_long" },
      { name: "og_image_url", label: "Image de partage (Open Graph, 1200×630)", type: "image" },
      { name: "quote", label: "Grande citation (transition Data → Life)", type: "l10n", preview: "display" },
      { name: "footer_note", label: "Petite phrase du footer", type: "l10n", preview: "quote" },
    ],
  },
];

export const getEntity = (key: string) => ENTITIES.find((e) => e.key === key);

// ---------- Validation serveur générée depuis la config ----------
const l10n = z.object({ fr: z.string().max(20000).optional(), en: z.string().max(20000).optional() });
const safeUrl = z.string().max(2000).refine((v) => v === "" || /^https?:\/\//i.test(v), "URL http(s) requise");
const img = z.object({ url: safeUrl, alt: l10n.optional() });

function fieldSchema(f: Field): z.ZodType {
  switch (f.type) {
    case "text": case "textarea": return f.required ? z.string().trim().min(1).max(500) : z.string().max(5000).nullable().optional();
    case "slug": return z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "minuscules, chiffres et tirets");
    case "url": case "image": return f.required ? safeUrl.refine((v) => v.length > 0) : safeUrl.nullable().optional();
    case "l10n": case "l10n_long":
      return f.required ? l10n.refine((v) => (v.fr ?? "").trim() || (v.en ?? "").trim(), "au moins une langue") : l10n;
    case "images": return z.array(img).max(40);
    case "links": return z.array(z.object({ label: z.string().max(120), url: safeUrl })).max(20);
    case "tags": return z.array(z.string().trim().max(60)).max(40);
    case "number": {
      let n = z.number();
      if (f.min !== undefined) n = n.min(f.min);
      if (f.max !== undefined) n = n.max(f.max);
      return n.nullable().optional();
    }
    case "select": return z.enum((f.options ?? []).map((o) => o.value) as [string, ...string[]]);
    case "boolean": return z.boolean();
    case "date": return z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional().or(z.literal("").transform(() => null));
    case "languages": return z.array(z.object({ name: l10n, level: z.string().max(10) })).max(15);
  }
}

export function entitySchema(e: Entity) {
  return z.object(Object.fromEntries(e.fields.map((f) => [f.name, fieldSchema(f)]))).strict();
}
