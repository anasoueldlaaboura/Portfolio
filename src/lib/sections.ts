/**
 * Sections activables depuis l'admin (/admin/sections).
 * Le Hero (présentation initiale) est toujours affiché.
 * Une section absente de settings.sections est considérée comme active.
 */
export const SECTIONS = [
  { key: "ticker", label: "Bandeau « Currently »", desc: "Le bandeau animé sous le hero : tout ce qui est marqué « En ce moment » + les ajouts manuels." },
  { key: "intro", label: "Introduction", desc: "La grande phrase qui s'allume au scroll." },
  { key: "about", label: "À propos", desc: "The person behind the data, ce que je cherche." },
  { key: "languages", label: "Langues", desc: "Tes langues avec leur niveau (géré dans Profil → Langues parlées)." },
  { key: "experience", label: "Expériences professionnelles", desc: "Tes postes et stages." },
  { key: "earlier", label: "Expériences passées", desc: "Les jobs qui t'ont formé, en bandeau sous tes expériences." },
  { key: "education", label: "Formation", desc: "Ton parcours universitaire." },
  { key: "expertise", label: "Ce que je fais", desc: "Les 4 domaines d'expertise." },
  { key: "work", label: "Projets (Selected work)", desc: "Liste des case studies et leurs pages." },
  { key: "tools", label: "Outils", desc: "Power BI, SQL, Python…" },
  { key: "transition", label: "Transition Data → Life", desc: "Le passage animé DATA → LIFE avec la citation." },
  { key: "books", label: "Bibliothèque", desc: "Tes livres." },
  { key: "interests", label: "Art & loisirs", desc: "Pour l'amour de l'art : tes passions exposées comme des œuvres." },
  { key: "travel", label: "Voyages", desc: "Tes voyages en cartes postales." },
  { key: "music", label: "Vinyles", desc: "Ta collection de vinyles." },
  { key: "gallery", label: "Galerie photo", desc: "Les photos de vie." },
  { key: "connect", label: "Contact LinkedIn", desc: "Le grand « Let's connect »." },
] as const;

export type SectionKey = (typeof SECTIONS)[number]["key"];
export type SectionMap = Partial<Record<SectionKey, boolean>>;

export const isOn = (map: SectionMap | null | undefined, key: SectionKey) => map?.[key] !== false;

export const LIFE_SECTIONS: SectionKey[] = ["transition", "interests", "books", "travel", "music", "gallery"];
