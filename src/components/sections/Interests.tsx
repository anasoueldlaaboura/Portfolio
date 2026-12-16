"use client";
import { useState } from "react";
import Keywords from "@/components/life/Keywords";
import LifeDialog from "@/components/life/LifeDialog";
import MediaGrid from "@/components/life/MediaGrid";
import { Reveal } from "@/components/motion/Reveal";
import Media from "@/components/site/Media";
import type { MediaItem } from "@/lib/types";

type Item = { id: string; title: string; media: MediaItem[]; keywords: string[] };
type Labels = { kicker: string; title: string; intro: string; practices: string; open: string; close: string };

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

/**
 * Passions & curiosités — un groupe = une pile.
 * En haut, la carte de couverture (bordeaux, double filet laiton, n° romain, nom, nombre de pratiques ;
 * la 1re photo du groupe en fond si elle existe). Dessous, les pratiques tassées comme un paquet de cartes.
 * Survol (ou 1er toucher sur mobile) : la pile se déploie. Clic sur la couverture : le groupe s'ouvre en grand.
 */
export default function Interests({ items, labels }: { items: Item[]; labels: Labels }) {
  const [dialog, setDialog] = useState<Item | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [tapped, setTapped] = useState<string | null>(null);
  if (!items.length) return null;

  // Le dernier mot du titre passe en italique bordeaux
  const words = labels.title.trim().split(" ");
  const accent = words.pop();

  // Sur écran tactile : 1er toucher = déployer, 2e = ouvrir. À la souris : le survol déploie, le clic ouvre.
  const onCover = (it: Item) => {
    const touch = typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;
    if (touch && tapped !== it.id) return setTapped(it.id);
    setDialog(it);
  };

  return (
    <section id="interests" className="section relative" aria-labelledby="interests-title">
      <div className="container-x">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <Reveal className="kicker text-bordeaux">{labels.kicker}</Reveal>
            <h2 id="interests-title" className="display display-xl mt-4">
              {words.join(" ")} <span className="italic text-bordeaux">{accent}</span>
            </h2>
          </div>
          {labels.intro && (
            <Reveal delay={0.15} className="md:col-span-4 md:col-start-9">
              <p className="lede italic text-charcoal">{labels.intro}</p>
            </Reveal>
          )}
        </div>

        <ul className={`mt-14 grid items-start gap-10 md:mt-20 md:gap-8 ${items.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`} onMouseLeave={() => setHover(null)}>
          {items.map((it, i) => {
            const open = hover === it.id || tapped === it.id;
            const dim = hover !== null && hover !== it.id;
            const cover = it.media.find((m) => m.type === "image");
            return (
              <Reveal as="li" key={it.id} delay={i * 0.08}>
                <div className={`relative transition-opacity duration-500 ${dim ? "md:opacity-45" : "opacity-100"}`} onMouseEnter={() => setHover(it.id)}>
                  {/* Carte de couverture */}
                  <button type="button" onClick={() => onCover(it)} data-cursor={labels.open} aria-expanded={open}
                    className={`relative z-20 flex h-56 w-full flex-col justify-between overflow-hidden rounded-[3px] bg-bordeaux p-6 text-left text-ivory transition-transform duration-500 [transition-timing-function:cubic-bezier(.22,1,.36,1)] md:h-64 ${open ? "-translate-y-1 -rotate-1" : ""}`}>
                    {cover && (
                      <>
                        <Media src={cover.url} alt="" sizes="(min-width:768px) 30vw, 100vw" className="absolute inset-0 h-full w-full opacity-60 mix-blend-luminosity" />
                        <span aria-hidden className="absolute inset-0 bg-bordeaux/70" />
                      </>
                    )}
                    <span aria-hidden className="pointer-events-none absolute inset-2 rounded-[2px] border border-brass/50" />
                    <span className="serif relative text-3xl italic text-brass">{ROMAN[i] ?? i + 1}.</span>
                    <span className="relative">
                      <span className="display block text-5xl leading-[0.95] md:text-6xl">{it.title}</span>
                      {it.keywords.length > 0 && (
                        <span className="kicker mt-3 block text-brass">{it.keywords.length} {labels.practices}</span>
                      )}
                    </span>
                  </button>

                  {/* Les pratiques, empilées sous la couverture */}
                  <ol className="relative">
                    {it.keywords.map((k, j) => (
                      <li key={k}
                        style={{ zIndex: 19 - j, transform: open ? "none" : `scale(${1 - (j + 1) * 0.03}) translateY(${-j * 2}px)` }}
                        className={`flex items-center justify-between rounded-[3px] border border-ink/15 bg-paper px-5 py-4 transition-[margin,transform] duration-[550ms] [transition-timing-function:cubic-bezier(.22,1,.36,1)] ${open ? "mt-2" : "-mt-12"}`}>
                        {/* Au repos, seuls les bords des cartes dépassent : le texte apparaît quand la pile s'ouvre */}
                        <span className={`serif text-2xl leading-none transition-opacity duration-500 ${open ? "opacity-100 delay-150" : "opacity-0"}`}>{k}</span>
                        <span className={`kicker text-brass transition-opacity duration-500 ${open ? "opacity-100 delay-150" : "opacity-0"}`}>{String(j + 1).padStart(2, "0")}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>

      <LifeDialog open={!!dialog} onClose={() => setDialog(null)} label={dialog?.title ?? ""} closeLabel={labels.close}>
        {dialog && (
          <>
            <p className="kicker text-brass">{labels.kicker} · {ROMAN[items.indexOf(dialog)] ?? ""}</p>
            <h3 className="display display-l mt-3 pr-24 italic">{dialog.title}</h3>
            <Keywords words={dialog.keywords} className="mt-6 border-y border-ink/15 py-4" />
            <div className="mt-8"><MediaGrid items={dialog.media} alt={dialog.title} /></div>
          </>
        )}
      </LifeDialog>
    </section>
  );
}
