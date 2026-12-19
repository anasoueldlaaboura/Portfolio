import { z } from "zod";
import countries from "@/content/countries.json";

/**
 * Configuration déclarative de l'admin.
 * Ajouter une section = ajouter une table en base + une entrée ici. Les formulaires,
 * la liste, la validation et les actions sont générés automatiquement.
 */
export type FieldType =
  | "text" | "textarea" | "l10n" | "l10n_long" | "image" | "images" | "links" | "tags"
  | "number" | "select" | "boolean" | "date" | "languages" | "slug" | "url" | "country" | "media" | "figures" | "practices";

/** Style de l'aperçu en direct (reprend la typographie du site). */
export type PreviewStyle = "display" | "title" | "lede" | "kicker" | "body" | "quote" | "none";

export type Field = {
  name: string; label: string; type: FieldType; required?: boolean; help?: string; preview?: PreviewStyle;
  options?: { value: string; label: string }[]; min?: number; max?: number;
  /** Type « practices » : colonne qui reçoit la version anglaise (la colonne `name` reçoit le français). */
  pair?: string;
};

export type Entity = {
  key: string; table: string; label: string; singular: string; singleton?: boolean;
  /** Restreint l'entité à une partie de la table (ex. timeline où kind = "work"). */
  filter?: { column: string; value: string };
  fields: Field[];
  /** Champ(s) affichés dans la liste */
  listTitle: (row: Record<string, unknown>) => string;
  listSub?: (row: Record<string, unknown>) => string;
};

const fr = (v: unknown) => (v && typeof v === "object" ? ((v as { fr?: string; en?: string }).fr || (v as { en?: string }).en || "") : String(v ?? ""));

export const ENTITIES: Entity[] = [
  {
    key: "hero", table: "profile", label: "Présentation", singular: "Présentation", singleton: true,
    listTitle: () => "Présentation",
    fields: [
      { name: "name", label: "Ton prénom, en très grand", type: "text", required: true, preview: "display" },
      { name: "headline", label: "Citation sous le prénom", type: "l10n", preview: "quote", help: "Sans les guillemets, ils sont ajoutés automatiquement." },
      { name: "quote_author", label: "Auteur de la citation", type: "l10n", preview: "kicker", help: "Ex. Albert Szent-Györgyi · Prix Nobel de médecine 1937" },
      { name: "tagline", label: "Mots sous le prénom (si pas de citation) et en bas de page", type: "l10n", preview: "kicker", help: "Séparer les mots par × pour les animer un par un." },
      { name: "portrait_url", label: "Portrait", type: "image" },
      { name: "domain", label: "Petite ligne en haut à gauche", type: "l10n", preview: "kicker", help: "Ex. Data & Business Analyst" },
      { name: "location", label: "Ville (en bas à gauche)", type: "text", preview: "kicker" },
      { name: "facts", label: "Infos pratiques (à côté de la ville)", type: "l10n_long", preview: "kicker", help: "Une info par ligne — ex. Permis B, Nationalité italienne." },
      { name: "email", label: "Email (cliquable, protégé des robots)", type: "text", preview: "kicker" },
      { name: "phone", label: "Téléphone (cliquable, protégé des robots)", type: "text", preview: "kicker" },
      { name: "full_name", label: "Nom complet (Google, partage LinkedIn)", type: "text" },
    ],
  },
  {
    key: "currently", table: "now_items", label: "Bandeau Currently", singular: "Élément du bandeau",
    listTitle: (r) => `${fr(r.label)} — ${fr(r.value)}`,
    fields: [
      { name: "label", label: "Libellé", type: "l10n", required: true, preview: "kicker", help: "ex. Currently reading / Je lis" },
      { name: "value", label: "Valeur", type: "l10n", required: true },
      { name: "in_ticker", label: "Afficher dans le ticker", type: "boolean" },
      { name: "published", label: "Visible sur le site", type: "boolean" },
    ],
  },
  {
    key: "intro", table: "profile", label: "Introduction", singular: "Introduction", singleton: true,
    listTitle: () => "Introduction",
    fields: [
      { name: "intro", label: "La grande phrase qui s'allume au scroll", type: "l10n_long", preview: "display" },
    ],
  },
  {
    key: "about", table: "profile", label: "À propos", singular: "À propos", singleton: true,
    listTitle: () => "À propos",
    fields: [
      { name: "about", label: "Ton texte", type: "l10n_long", help: "Une ligne vide = nouveau paragraphe. Le 1er paragraphe est mis en avant." },
      { name: "looking_for", label: "Ce que je cherche", type: "l10n_long", preview: "quote" },
    ],
  },
  {
    key: "languages", table: "profile", label: "Langues", singular: "Langues", singleton: true,
    listTitle: () => "Langues",
    fields: [
      { name: "languages", label: "Tes langues", type: "languages" },
    ],
  },
  {
    key: "experience", table: "timeline", label: "Expériences", singular: "Expérience",
    filter: { column: "kind", value: "work" },
    listTitle: (r) => fr(r.title), listSub: (r) => `${r.organization} · ${r.period ?? ""}`,
    fields: [
      { name: "title", label: "Poste", type: "l10n", required: true, preview: "display" },
      { name: "organization", label: "Entreprise", type: "text", required: true },
      { name: "team", label: "Équipe", type: "l10n", preview: "kicker" },
      { name: "period", label: "Période", type: "text", help: "ex. 2025 — 2026", preview: "kicker" },
      { name: "description", label: "Missions / réalisations", type: "l10n_long" },
      { name: "skills", label: "Compétences", type: "tags" },
      { name: "is_current", label: "En ce moment — afficher dans le bandeau « Currently »", type: "boolean" },
      { name: "published", label: "Visible sur le site", type: "boolean" },
    ],
  },
  {
    key: "earlier", table: "timeline", label: "Expériences passées", singular: "Expérience passée",
    filter: { column: "kind", value: "side" },
    listTitle: (r) => `${fr(r.title)} — ${r.organization}`,
    fields: [
      { name: "title", label: "Poste", type: "l10n", required: true, preview: "display" },
      { name: "organization", label: "Entreprise", type: "text", required: true, preview: "kicker" },
      { name: "published", label: "Visible sur le site", type: "boolean" },
    ],
  },
  {
    key: "education", table: "timeline", label: "Formation", singular: "Formation",
    filter: { column: "kind", value: "education" },
    listTitle: (r) => fr(r.title), listSub: (r) => `${r.organization} · ${r.period ?? ""}`,
    fields: [
      { name: "title", label: "Diplôme", type: "l10n", required: true, preview: "title" },
      { name: "organization", label: "École / université", type: "text", required: true },
      { name: "logo_url", label: "Logo de l'établissement (PNG ou WebP à fond transparent, idéalement)", type: "image" },
      { name: "team", label: "Ville", type: "l10n", preview: "kicker" },
      { name: "period", label: "Période", type: "text", help: "ex. 2025 — 2027", preview: "kicker" },
      { name: "description", label: "Cours principaux", type: "l10n_long" },
      { name: "highlight", label: "Diplôme phare — grande carte mise en avant", type: "boolean" },
      { name: "badge", label: "Badge du diplôme phare (ex. classement)", type: "l10n", preview: "quote" },
      { name: "is_current", label: "En ce moment — afficher dans le bandeau « Currently »", type: "boolean" },
      { name: "published", label: "Visible sur le site", type: "boolean" },
    ],
  },
  {
    key: "expertise", table: "expertise", label: "Pourquoi moi", singular: "Raison",
    listTitle: (r) => fr(r.title),
    fields: [
      { name: "title", label: "La raison (courte et percutante)", type: "l10n", required: true, preview: "display", help: "ex. Déjà opérationnel" },
      { name: "description", label: "La preuve (un fait concret de ton parcours)", type: "l10n_long", preview: "body" },
      { name: "published", label: "Visible sur le site", type: "boolean" },
    ],
  },
  {
    key: "figures", table: "settings", label: "Chiffres clés", singular: "Chiffres clés", singleton: true,
    listTitle: () => "Chiffres clés",
    fields: [
      { name: "key_figures", label: "Tes chiffres", type: "figures", help: "Le chiffre (ex. 2, 13ᵉ) puis sa légende en FR et EN. 4 chiffres, c'est l'idéal." },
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
      { name: "is_current", label: "En ce moment — afficher dans le bandeau « Currently »", type: "boolean" },
      { name: "published", label: "Visible sur le site", type: "boolean" },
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
      { name: "is_current", label: "En ce moment — afficher dans le bandeau « Currently »", type: "boolean" },
      { name: "published", label: "Visible sur le site", type: "boolean" },
    ],
  },
  {
    key: "transition", table: "settings", label: "Transition Data → Life", singular: "Transition Data → Life", singleton: true,
    listTitle: () => "Transition Data → Life",
    fields: [
      { name: "quote", label: "La phrase qui traverse l'écran", type: "l10n", preview: "display" },
    ],
  },
  {
    key: "interests", table: "interests", label: "Passions & curiosités", singular: "Groupe",
    listTitle: (r) => fr(r.title),
    listSub: (r) => {
      const k = (r.keywords as string[] | null) ?? [];
      return k.length ? `${k.length} pratique${k.length > 1 ? "s" : ""} · ${k.join(", ")}` : "Aucune pratique";
    },
    fields: [
      { name: "title", label: "Groupe (ex. Art, Sport, Bien-être mental)", type: "l10n", required: true, preview: "display" },
      { name: "keywords", pair: "keywords_en", label: "Pratiques", type: "practices", help: "Chaque ligne = une carte de la pile, en français et en anglais. Les flèches changent l'ordre." },
      { name: "media", label: "Photo ou vidéo", type: "media", help: "La première photo sert de fond à la carte de couverture. Toutes s'affichent quand on ouvre le groupe." },
      { name: "is_current", label: "En ce moment — afficher dans le bandeau « Currently »", type: "boolean" },
      { name: "published", label: "Visible sur le site", type: "boolean" },
    ],
  },
  {
    key: "books", table: "books", label: "Livres", singular: "Livre",
    listTitle: (r) => String(r.title), listSub: (r) => String(r.author ?? ""),
    fields: [
      { name: "title", label: "Titre", type: "text", required: true, preview: "display" },
      { name: "author", label: "Auteur", type: "text", preview: "lede" },
      { name: "cover_url", label: "Photo du livre", type: "image" },
      { name: "keywords", label: "Mots-clés (en mouvement)", type: "tags", help: "Quelques mots séparés par des virgules — ils défilent quand on ouvre l'élément." },
      { name: "is_current", label: "En ce moment — afficher dans le bandeau « Currently »", type: "boolean" },
      { name: "published", label: "Visible sur le site", type: "boolean" },
    ],
  },
  {
    key: "travels", table: "travels", label: "Voyages", singular: "Voyage",
    listTitle: (r) => `${r.city || countries.find((c) => c.code === r.country_code)?.fr || "—"}${r.year ? ` · ${r.year}` : ""}`,
    listSub: (r) => countries.find((c) => c.code === r.country_code)?.fr ?? "",
    fields: [
      { name: "country_code", label: "Pays", type: "country", required: true },
      { name: "city", label: "Ville (écrite sur la carte postale)", type: "text", preview: "display" },
      { name: "year", label: "Année", type: "text", preview: "kicker", help: "ex. 2024" },
      { name: "media", label: "Photo ou vidéo (verticale, 3 s pour une vidéo)", type: "media", help: "La première sert de recto à la carte postale. Tu peux en ajouter d'autres, visibles quand la carte est ouverte." },
      { name: "keywords", label: "Mots-clés (au dos de la carte + en mouvement)", type: "tags", help: "Quelques mots séparés par des virgules." },
      { name: "is_current", label: "En ce moment — afficher dans le bandeau « Currently »", type: "boolean" },
      { name: "published", label: "Visible sur le site", type: "boolean" },
    ],
  },
  {
    key: "music", table: "music", label: "Vinyles", singular: "Vinyle",
    listTitle: (r) => `${r.track} — ${r.artist}`, listSub: (r) => (r.is_current ? "● Sur la platine" : ""),
    fields: [
      { name: "track", label: "Album", type: "text", required: true, preview: "display" },
      { name: "artist", label: "Artiste", type: "text", required: true, preview: "lede" },
      { name: "cover_url", label: "Photo de la pochette (carrée idéalement)", type: "image" },
      { name: "genre", label: "Genre — facultatif (ex. R&B)", type: "text", preview: "kicker" },
      { name: "link", label: "Lien pour l'écouter — facultatif", type: "url" },
      { name: "keywords", label: "Mots-clés (en mouvement)", type: "tags", help: "Quelques mots séparés par des virgules — ils défilent quand on ouvre le vinyle." },
      { name: "is_current", label: "Sur la platine en ce moment (badge + bandeau Currently)", type: "boolean" },
      { name: "published", label: "Visible sur le site", type: "boolean" },
    ],
  },
  {
    key: "gallery", table: "gallery", label: "Galerie", singular: "Photo",
    listTitle: (r) => fr(r.caption) || "Photo",
    fields: [
      { name: "image_url", label: "Photo", type: "image", required: true },
      { name: "caption", label: "Légende (facultative)", type: "l10n", preview: "kicker" },
      { name: "published", label: "Visible sur le site", type: "boolean" },
    ],
  },
  {
    key: "contact", table: "settings", label: "Contact LinkedIn", singular: "Contact LinkedIn", singleton: true,
    listTitle: () => "Contact LinkedIn",
    fields: [
      { name: "linkedin_url", label: "Lien de ton profil LinkedIn", type: "url" },
      { name: "footer_note", label: "Petite phrase tout en bas du site", type: "l10n", preview: "quote" },
    ],
  },
  {
    key: "seo", table: "settings", label: "Google & partage", singular: "Google & partage", singleton: true,
    listTitle: () => "Google & partage",
    fields: [
      { name: "seo_title", label: "Titre dans Google", type: "l10n", preview: "title" },
      { name: "seo_description", label: "Description dans Google", type: "l10n_long", preview: "body" },
      { name: "og_image_url", label: "Image quand on partage ton lien (1200×630)", type: "image" },
      { name: "default_locale", label: "Langue par défaut", type: "select", options: [{ value: "en", label: "English" }, { value: "fr", label: "Français" }] },
    ],
  },
];

export const getEntity = (key: string) => ENTITIES.find((e) => e.key === key);

// ---------- Validation serveur générée depuis la config ----------
const l10n = z.object({ fr: z.string().max(20000).optional(), en: z.string().max(20000).optional() });
const safeUrl = z.string().max(2000).refine((v) => v === "" || /^https?:\/\//i.test(v) || /^\/(?!\/)/.test(v), "URL http(s) requise");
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
    case "languages": return z.array(z.object({ name: l10n, level: z.string().max(20), hello: z.string().max(40).optional() })).max(15);
    case "figures": return z.array(z.object({ value: z.string().trim().max(12), label: l10n })).max(8);
    case "practices": return z.array(z.object({ fr: z.string().trim().max(60), en: z.string().trim().max(60) })).max(20);
    case "media": return z.array(z.object({ url: safeUrl, type: z.enum(["image", "video"]) })).max(30);
    case "country": {
      const codes = z.enum(countries.map((c) => c.code) as [string, ...string[]]);
      return f.required ? codes : codes.nullable().optional();
    }
  }
}

export function entitySchema(e: Entity) {
  return z.object(Object.fromEntries(e.fields.map((f) => [f.name, fieldSchema(f)]))).strict();
}

/** Après validation : une liste de pratiques {fr,en} est rangée dans ses deux colonnes (FR et EN). */
export function toColumns(e: Entity, data: Record<string, unknown>) {
  const out = { ...data };
  for (const f of e.fields) {
    if (f.type !== "practices" || !f.pair) continue;
    const rows = ((data[f.name] as { fr: string; en: string }[]) ?? []).filter((r) => r.fr || r.en);
    out[f.name] = rows.map((r) => r.fr || r.en);
    out[f.pair] = rows.map((r) => r.en || r.fr);
  }
  return out;
}
