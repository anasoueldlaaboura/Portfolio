import type { SectionKey } from "@/lib/sections";

/**
 * Menu principal de l'admin : mêmes sections, même ordre que le portfolio.
 * - entity : page d'édition (clé dans ENTITIES)
 * - section : interrupteur afficher / masquer (absent = toujours affiché)
 * - uiKeys : titres de la section, modifiables en haut de sa page
 */
export type MenuItem = { entity: string; label: string; desc: string; section?: SectionKey; uiKeys?: string[] };
export type MenuGroup = { title: string; items: MenuItem[] };

export const MENU: MenuGroup[] = [
  {
    title: "Haut de page",
    items: [
      { entity: "hero", label: "Présentation", desc: "Ton prénom, ta phrase d'accroche, ton portrait, tes infos de contact.", uiKeys: ["hero.basedIn", "hero.scroll"] },
      { entity: "currently", label: "Bandeau Currently", desc: "Le bandeau qui défile. Il se remplit tout seul avec ce que tu marques « En ce moment ».", section: "ticker", uiKeys: ["currently.studying", "currently.working", "currently.building", "currently.reading", "currently.learning", "currently.into", "currently.exploring", "currently.listening"] },
    ],
  },
  {
    title: "Partie 1 — Le pro",
    items: [
      { entity: "about", label: "À propos", desc: "Qui tu es, ce que tu cherches.", section: "about", uiKeys: ["about.ghost", "about.kicker", "about.title", "about.lookingFor"] },
      { entity: "expertise", label: "Pourquoi moi", desc: "Tes raisons d'être recruté, chacune avec sa preuve.", section: "expertise", uiKeys: ["whyMe.kicker", "whyMe.title"] },
      { entity: "figures", label: "Chiffres clés", desc: "La bande de chiffres animés au-dessus de « Pourquoi moi »." },
      { entity: "experience", label: "Expériences", desc: "Tes postes et stages.", section: "experience", uiKeys: ["experience.kicker", "experience.title"] },
      { entity: "earlier", label: "Expériences passées", desc: "Les jobs qui t'ont formé — ils défilent sous tes expériences.", section: "earlier", uiKeys: ["experience.earlier"] },
      { entity: "education", label: "Formation", desc: "Ton parcours universitaire.", section: "education", uiKeys: ["education.kicker", "education.title", "education.flagship"] },
      { entity: "projects", label: "Projets", desc: "Tes études de cas.", section: "work", uiKeys: ["work.selected"] },
      { entity: "tools", label: "Outils", desc: "Power BI, SQL, Python…", section: "tools", uiKeys: ["tools.title", "tools.count", "tools.hint"] },
    ],
  },
  {
    title: "Partie 2 — La personne",
    items: [
      { entity: "transition", label: "Transition Pro → Person", desc: "Le passage animé entre les deux parties, avec ta citation.", section: "transition", uiKeys: ["human.kicker", "human.from", "human.to", "human.reveal"] },
      { entity: "languages", label: "Langues", desc: "Tes langues et leur niveau.", section: "languages", uiKeys: ["languages.kicker", "languages.title", "languages.count"] },
      { entity: "books", label: "Livres", desc: "Titre, auteur, photo, mots-clés.", section: "books", uiKeys: ["books.title"] },
      { entity: "interests", label: "Passions & curiosités", desc: "Tes groupes (Art, Sport, Bien-être mental) : ajoute, retire, réordonne les groupes et leurs pratiques FR/EN.", section: "interests", uiKeys: ["interests.kicker", "interests.title", "interests.intro", "interests.practices"] },
      { entity: "travels", label: "Voyages", desc: "Tes voyages en cartes postales — ajoute ou retire une carte.", section: "travel", uiKeys: ["travel.title", "travel.count"] },
      { entity: "music", label: "Vinyles", desc: "Ta collection : album, artiste, pochette, mots-clés.", section: "music", uiKeys: ["vinyls.title", "vinyls.count", "vinyls.onTurntable"] },
      { entity: "gallery", label: "Galerie", desc: "Tes photos.", section: "gallery", uiKeys: ["gallery.title"] },
    ],
  },
  {
    title: "Fin de page",
    items: [
      { entity: "contact", label: "Contact LinkedIn", desc: "Ton lien LinkedIn et la phrase du bas de page.", section: "connect", uiKeys: ["connect.kicker", "connect.title", "connect.cta"] },
    ],
  },
];

export const findMenuItem = (entity: string) => MENU.flatMap((g) => g.items).find((i) => i.entity === entity);
