/**
 * Sections activables depuis l'admin (/admin/sections).
 * Le Hero (présentation initiale) est toujours affiché.
 * Une section absente de settings.sections est considérée comme active.
 */
export const SECTIONS = [
  // Partie 1 — le pro
  { key: "ticker", label: "Bandeau « Currently »", desc: "Le bandeau animé sous le hero : tout ce qui est marqué « En ce moment » + les ajouts manuels." },
  { key: "intro", label: "Introduction", desc: "La grande phrase qui s'allume au scroll (retirée de la page)." },
  { key: "about", label: "À propos", desc: "The person behind the data, ce que je cherche." },
  { key: "expertise", label: "Pourquoi moi", desc: "Chiffres clés + raisons de te recruter, avec leurs preuves." },
  { key: "experience", label: "Expériences professionnelles", desc: "Tes postes et stages." },
  { key: "earlier", label: "Expériences passées", desc: "Les jobs qui t'ont formé, en bandeau sous tes expériences." },
  { key: "education", label: "Formation", desc: "Ton parcours universitaire." },
  { key: "work", label: "Projets (Selected work)", desc: "Liste des case studies et leurs pages." },
  { key: "tools", label: "Outils", desc: "Power BI, SQL, Python…" },
  // Partie 2 — la personne
  { key: "transition", label: "Transition Pro → Person", desc: "Le passage animé entre les deux parties, avec la citation." },
  { key: "languages", label: "Langues", desc: "Tes langues avec leur niveau." },
  { key: "books", label: "Bibliothèque", desc: "Tes livres." },
  { key: "interests", label: "Passions & curiosités", desc: "Tes groupes de passions, en piles qui se déploient." },
  { key: "travel", label: "Voyages", desc: "Tes voyages en cartes postales." },
  { key: "music", label: "Vinyles", desc: "Ta collection de vinyles." },
  { key: "gallery", label: "Galerie photo", desc: "Les photos de vie." },
  { key: "connect", label: "Contact LinkedIn", desc: "Le grand « Let's connect »." },
] as const;

export type SectionKey = (typeof SECTIONS)[number]["key"];
export type SectionMap = Partial<Record<SectionKey, boolean>>;

export const isOn = (map: SectionMap | null | undefined, key: SectionKey) => map?.[key] !== false;

/** Sections de la partie 2, « La personne » */
export const PERSON_SECTIONS: SectionKey[] = ["transition", "languages", "books", "interests", "travel", "music", "gallery"];
