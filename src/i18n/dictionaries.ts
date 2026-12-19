import type { Locale } from "./config";

// Textes d'interface : valeurs par défaut. Chaque texte peut être remplacé depuis l'admin (/admin/texts),
// les remplacements sont stockés dans la table ui_texts et fusionnés ici.
const en = {
  nav: { home: "Home", about: "About", work: "Work", life: "The person", connect: "LinkedIn", menu: "Menu", close: "Close" },
  hero: { scroll: "Scroll", basedIn: "Based in", available: "Open to international opportunities" },
  about: { kicker: "About", title: "The person behind the data", ghost: "Portrait", lookingFor: "What I'm looking for", languages: "Languages" },
  experience: { kicker: "Experience", title: "Where I've worked", earlier: "Before the data — the jobs that shaped me" },
  education: { kicker: "Education", title: "Where I've learned", flagship: "Flagship degree" },
  whyMe: { kicker: "Why me", title: "Why hire me" },
  work: { kicker: "What I do", title: "What I do", selected: "Selected work", caseStudy: "Case study", open: "Open", empty: "Case studies are on their way.", back: "All work", next: "Next project" },
  caseStudy: { context: "Context", problem: "The problem", approach: "The approach", data: "The data", solution: "The solution", insight: "The insight", impact: "The impact", stack: "Stack", skills: "Skills", links: "Links", date: "Date" },
  human: { kicker: "The person", from: "Pro", to: "Person", reveal: ["Languages", "Books", "Passions", "Travel"] },
  books: { title: "The bookshelf", empty: "The shelf is being filled.", status: { reading: "Reading", read: "Read", to_read: "Up next" }, close: "Close" },
  travel: { title: "Places that shaped me", count: "destinations", close: "Close" },
  currently: { studying: "Currently studying", working: "Currently working at", building: "Currently building", reading: "Currently reading", learning: "Currently learning", into: "Currently into", exploring: "Currently exploring", listening: "On the turntable" },
  tools: { title: "My tools", years: "yrs", level: "Level", usedFor: "Used for", where: "Where", count: "tools", hint: "Hover or tap a tool to see where I use it" },
  vinyls: { title: "My vinyl collection", count: "records", onTurntable: "On the turntable", listen: "Listen" },
  gallery: { title: "Life, framed" },
  interests: { kicker: "Curiosity", title: "Passions & curiosities", practices: "practices", intro: "A well-timed hook, a melody on the piano, a beat made at 3 a.m. To me, anything that takes heart, rhythm and discipline is an art." },
  languages: { kicker: "Languages", title: "I speak your language", count: "languages", levels: { C2: "Mastery", C1: "Advanced", B2: "Upper intermediate", B1: "Intermediate", A2: "Elementary", A1: "Beginner", native: "Native" } },
  connect: { kicker: "Let's talk", title: "Let's connect", cta: "Find me on LinkedIn", soon: "LinkedIn link coming soon" },
  footer: { rights: "All rights reserved" },
  cursor: { view: "View", open: "Open", explore: "Explore" },
  a11y: { skip: "Skip to content", switchTo: "Passer en français" },
};

const fr: typeof en = {
  nav: { home: "Accueil", about: "À propos", work: "Travaux", life: "La personne", connect: "LinkedIn", menu: "Menu", close: "Fermer" },
  hero: { scroll: "Défiler", basedIn: "Basé à", available: "Ouvert aux opportunités internationales" },
  about: { kicker: "À propos", title: "La personne derrière la donnée", ghost: "Portrait", lookingFor: "Ce que je cherche", languages: "Langues" },
  experience: { kicker: "Expériences", title: "Là où j'ai travaillé", earlier: "Avant la data — les jobs qui m'ont forgé" },
  education: { kicker: "Formation", title: "Là où j'ai appris", flagship: "Diplôme phare" },
  whyMe: { kicker: "Pourquoi moi", title: "Pourquoi me recruter" },
  work: { kicker: "Ce que je fais", title: "Ce que je fais", selected: "Travaux choisis", caseStudy: "Étude de cas", open: "Ouvrir", empty: "Les études de cas arrivent.", back: "Tous les travaux", next: "Projet suivant" },
  caseStudy: { context: "Contexte", problem: "Le problème", approach: "L'approche", data: "Les données", solution: "La solution", insight: "L'insight", impact: "L'impact", stack: "Stack", skills: "Compétences", links: "Liens", date: "Date" },
  human: { kicker: "La personne", from: "Pro", to: "Personne", reveal: ["Langues", "Livres", "Passions", "Voyages"] },
  books: { title: "La bibliothèque", empty: "L'étagère se remplit.", status: { reading: "En cours", read: "Lu", to_read: "À lire" }, close: "Fermer" },
  travel: { title: "Les lieux qui m'ont façonné", count: "destinations", close: "Fermer" },
  currently: { studying: "J'étudie", working: "Je travaille chez", building: "Je construis", reading: "Je lis", learning: "J'apprends", into: "En ce moment", exploring: "J'explore", listening: "Sur la platine" },
  tools: { title: "Mes outils", years: "ans", level: "Niveau", usedFor: "Usage", where: "Contexte", count: "outils", hint: "Survolez ou touchez un outil pour voir où je l'utilise" },
  vinyls: { title: "Ma collection de vinyles", count: "vinyles", onTurntable: "Sur la platine", listen: "Écouter" },
  gallery: { title: "La vie, cadrée" },
  interests: { kicker: "Curiosité", title: "Passions & curiosités", practices: "pratiques", intro: "Un crochet bien placé, une mélodie au piano, une prod à trois heures du matin. Pour moi, tout ce qui demande du cœur, du rythme et de la discipline est un art." },
  languages: { kicker: "Langues", title: "Je parle votre langue", count: "langues", levels: { C2: "Maîtrise", C1: "Avancé", B2: "Intermédiaire avancé", B1: "Intermédiaire", A2: "Élémentaire", A1: "Débutant", native: "Langue maternelle" } },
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
  nav: "Navigation", hero: "Hero (haut de page)", about: "À propos", experience: "Expériences", education: "Formation", work: "Ce que je fais / Travaux", caseStudy: "Page projet",
  whyMe: "Pourquoi moi", human: "Transition Pro → Person", books: "Bibliothèque", travel: "Voyages", currently: "Bandeau Currently", tools: "Outils", vinyls: "Vinyles",
  gallery: "Galerie", interests: "Passions & curiosités", languages: "Langues", connect: "Contact LinkedIn", footer: "Footer", cursor: "Curseur", a11y: "Accessibilité",
};
