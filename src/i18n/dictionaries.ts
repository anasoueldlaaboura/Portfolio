import type { Locale } from "./config";

// Textes d'interface (non administrables). Le contenu éditorial vit en base.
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
const dictionaries: Record<Locale, Dictionary> = { en, fr };
export const getDictionary = (locale: Locale) => dictionaries[locale];
