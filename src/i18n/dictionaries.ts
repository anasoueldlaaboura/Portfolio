import type { Locale } from "./config";

// Textes d'interface : valeurs par défaut. Chaque texte peut être remplacé depuis l'admin (/admin/texts),
// les remplacements sont stockés dans la table ui_texts et fusionnés ici.
const en = {
  nav: { home: "Home", about: "About", work: "Work", life: "Life", now: "Now", connect: "LinkedIn", menu: "Menu", close: "Close" },
  hero: { scroll: "Scroll", basedIn: "Based in", available: "Open to international opportunities" },
  about: { kicker: "01 — About", title: "The person behind the data", lookingFor: "What I'm looking for", languages: "Languages", path: "The path", work: "Work", education: "Education" },
  work: { kicker: "02 — What I do", title: "What I do", selected: "Selected work", caseStudy: "Case study", open: "Open", empty: "Case studies are on their way.", back: "All work", next: "Next project" },
  caseStudy: { context: "Context", problem: "The problem", approach: "The approach", data: "The data", solution: "The solution", insight: "The insight", impact: "The impact", stack: "Stack", skills: "Skills", links: "Links", date: "Date" },
  human: { kicker: "03 — Life", reveal: ["Books", "People", "Travel", "Music", "Curiosity"] },
  books: { title: "The bookshelf", empty: "The shelf is being filled.", status: { reading: "Reading", read: "Read", to_read: "Up next" }, close: "Close" },
  travel: { title: "Places that shaped me", empty: "Destinations coming soon." },
  tools: { title: "My tools", years: "yrs", level: "Level", usedFor: "Used for", where: "Where" },
  now: { title: "Now", updated: "What's happening in my life right now" },
  music: { title: "Currently playing", empty: "R&B · Reggaeton", listen: "Listen", onRotation: "On rotation" },
  gallery: { title: "Life, framed" },
  connect: { kicker: "Let's talk", title: "Let's connect", cta: "Find me on LinkedIn", soon: "LinkedIn link coming soon" },
  footer: { rights: "All rights reserved" },
  cursor: { view: "View", open: "Open", explore: "Explore" },
  a11y: { skip: "Skip to content", switchTo: "Passer en français" },
};

const fr: typeof en = {
  nav: { home: "Accueil", about: "À propos", work: "Travaux", life: "Vie", now: "Now", connect: "LinkedIn", menu: "Menu", close: "Fermer" },
  hero: { scroll: "Défiler", basedIn: "Basé à", available: "Ouvert aux opportunités internationales" },
  about: { kicker: "01 — À propos", title: "La personne derrière la donnée", lookingFor: "Ce que je cherche", languages: "Langues", path: "Le parcours", work: "Expériences", education: "Formation" },
  work: { kicker: "02 — Ce que je fais", title: "Ce que je fais", selected: "Travaux choisis", caseStudy: "Étude de cas", open: "Ouvrir", empty: "Les études de cas arrivent.", back: "Tous les travaux", next: "Projet suivant" },
  caseStudy: { context: "Contexte", problem: "Le problème", approach: "L'approche", data: "Les données", solution: "La solution", insight: "L'insight", impact: "L'impact", stack: "Stack", skills: "Compétences", links: "Liens", date: "Date" },
  human: { kicker: "03 — La vie", reveal: ["Les livres", "Les gens", "Le voyage", "La musique", "La curiosité"] },
  books: { title: "La bibliothèque", empty: "L'étagère se remplit.", status: { reading: "En cours", read: "Lu", to_read: "À lire" }, close: "Fermer" },
  travel: { title: "Les lieux qui m'ont façonné", empty: "Destinations à venir." },
  tools: { title: "Mes outils", years: "ans", level: "Niveau", usedFor: "Usage", where: "Contexte" },
  now: { title: "Now", updated: "Ce qui se passe dans ma vie en ce moment" },
  music: { title: "En écoute", empty: "R&B · Reggaeton", listen: "Écouter", onRotation: "En boucle" },
  gallery: { title: "La vie, cadrée" },
  connect: { kicker: "Parlons-en", title: "Restons en contact", cta: "Me retrouver sur LinkedIn", soon: "Lien LinkedIn bientôt disponible" },
  footer: { rights: "Tous droits réservés" },
  cursor: { view: "Voir", open: "Ouvrir", explore: "Explorer" },
  a11y: { skip: "Aller au contenu", switchTo: "Switch to English" },
};

export type Dictionary = typeof en;
export const baseDictionaries: Record<Locale, Dictionary> = { en, fr };

/** Liste à plat : "books.title" → valeur. Les listes (ex. human.reveal) sont jointes par " / ". */
export function flattenDict(d: unknown, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(d as Record<string, unknown>)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (Array.isArray(v)) out[key] = v.join(" / ");
    else if (v && typeof v === "object") Object.assign(out, flattenDict(v, key));
    else out[key] = String(v);
  }
  return out;
}

export type UiOverrides = Record<string, { fr?: string; en?: string }>;

/** Applique les textes modifiés dans l'admin par-dessus les valeurs par défaut. */
export function getDictionary(locale: Locale, overrides: UiOverrides = {}): Dictionary {
  const dict = structuredClone(baseDictionaries[locale]) as unknown as Record<string, unknown>;
  for (const [path, value] of Object.entries(overrides)) {
    const text = value?.[locale]?.trim();
    if (!text) continue;
    const keys = path.split(".");
    let node = dict as Record<string, unknown>;
    for (const k of keys.slice(0, -1)) {
      if (!node[k] || typeof node[k] !== "object") { node = {}; break; }
      node = node[k] as Record<string, unknown>;
    }
    const last = keys[keys.length - 1];
    if (!(last in node)) continue; // clé inconnue : ignorée
    node[last] = Array.isArray(node[last]) ? text.split("/").map((t) => t.trim()).filter(Boolean) : text;
  }
  return dict as unknown as Dictionary;
}

/** Libellés lisibles des groupes pour l'admin. */
export const DICT_GROUPS: Record<string, string> = {
  nav: "Navigation", hero: "Hero (haut de page)", about: "À propos", work: "Ce que je fais / Travaux", caseStudy: "Page projet",
  human: "Transition Data → Life", books: "Bibliothèque", travel: "Voyages", tools: "Outils", now: "Now", music: "Musique",
  gallery: "Galerie", connect: "Contact LinkedIn", footer: "Footer", cursor: "Curseur", a11y: "Accessibilité",
};
