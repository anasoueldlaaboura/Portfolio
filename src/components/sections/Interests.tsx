"use client";
import { motion } from "motion/react";
import { useState } from "react";
import Keywords from "@/components/life/Keywords";
import LifeDialog from "@/components/life/LifeDialog";
import MediaGrid from "@/components/life/MediaGrid";
import { Reveal } from "@/components/motion/Reveal";
import Media from "@/components/site/Media";
import type { MediaItem } from "@/lib/types";

type Item = { id: string; title: string; media: MediaItem[]; keywords: string[] };
type Labels = { kicker: string; title: string; intro: string; medium: string; open: string; close: string };

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const PAINT = ["#6d1c28", "#5b6142", "#4a2e22", "#a98c5b", "#2c2723", "#7d5a44"];
const ease = [0.22, 1, 0.36, 1] as const;

/** Bords de pinceau : un rectangle « peint » aux contours irréguliers (3 variantes). */
const brush = (seed: number) =>
  `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><filter id='f'><feTurbulence type='fractalNoise' baseFrequency='0.035' numOctaves='3' seed='${seed}'/><feDisplacementMap in='SourceGraphic' scale='7'/></filter><rect x='5' y='4' width='90' height='92' fill='white' filter='url(%23f)'/></svg>")`;

// Accrochage d'exposition : 4 œuvres par rangée, hauteurs et formats légèrement différents
const LAYOUT = [
  { ratio: "aspect-[3/4]", offset: "md:mt-0" },
  { ratio: "aspect-[2/3]", offset: "md:mt-20" },
  { ratio: "aspect-[3/4]", offset: "md:mt-6" },
  { ratio: "aspect-[2/3]", offset: "md:mt-28" },
];

/**
 * Loisirs = « Pour l'amour de l'art » : chaque passion est exposée comme une œuvre.
 * Image peinte au pinceau (masque aux bords irréguliers), révélée par un coup de pinceau au scroll,
 * cartel de musée (n° en chiffres romains, titre, médium = mots-clés). Clic : l'œuvre en grand.
 */
export default function Interests({ items, labels }: { items: Item[]; labels: Labels }) {
  const [open, setOpen] = useState<Item | null>(null);
  if (!items.length) return null;

  // Le dernier mot du titre passe en italique bordeaux (« Pour l'amour de *l'art* »)
  const words = labels.title.trim().split(" ");
  const accent = words.pop();

  return (
    <section id="interests" className="section relative overflow-hidden" aria-labelledby="interests-title">
      {/* Grain de toile */}
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.35] [background:repeating-linear-gradient(0deg,rgba(74,46,34,.05)_0_1px,transparent_1px_4px),repeating-linear-gradient(90deg,rgba(74,46,34,.05)_0_1px,transparent_1px_4px)]" />

      <div className="container-x relative">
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

        <ul className="mt-16 grid grid-cols-2 gap-x-6 gap-y-14 md:grid-cols-4 md:gap-x-10">
          {items.map((it, i) => {
            const l = LAYOUT[i % LAYOUT.length];
            const cover = it.media.find((m) => m.type === "image") ?? it.media[0];
            return (
              <li key={it.id} className={l.offset}>
                <button type="button" onClick={() => setOpen(it)} data-cursor={labels.open} className="group block w-full text-left">
                  {/* L'œuvre : révélée de gauche à droite comme un coup de pinceau */}
                  <motion.div
                    className={`relative ${l.ratio} w-full`}
                    style={{ maskImage: brush((i % 3) + 2), WebkitMaskImage: brush((i % 3) + 2), maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}
                    initial={{ clipPath: "inset(0 100% 0 0)" }} whileInView={{ clipPath: "inset(0 0% 0 0)" }}
                    viewport={{ once: true, margin: "-10% 0px" }} transition={{ duration: 1.6, ease }}>
                    {cover ? (
                      cover.type === "video" ? (
                        <video src={cover.url} className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105" muted loop playsInline autoPlay preload="metadata" aria-label={it.title} />
                      ) : (
                        <Media src={cover.url} alt={it.title} sizes="(min-width:768px) 22vw, 50vw" className="absolute inset-0 h-full w-full duotone [&_img]:duration-1000 group-hover:[&_img]:scale-105" />
                      )
                    ) : (
                      // Pas encore de photo : un aplat de peinture
                      <span className="absolute inset-0 block" style={{ background: PAINT[i % PAINT.length] }} />
                    )}
                  </motion.div>

                  {/* Cartel de musée */}
                  <span className="mt-5 flex items-start gap-3 md:gap-4">
                    <span className="serif mt-1 w-7 shrink-0 text-xl italic text-brass md:w-9 md:text-2xl">{ROMAN[i] ?? i + 1}.</span>
                    <span className="min-w-0 border-l border-ink/15 pl-3 md:pl-4">
                      <span className="serif block break-words text-2xl italic leading-none transition-colors duration-500 group-hover:text-bordeaux md:text-4xl">{it.title}</span>
                      {it.keywords.length > 0 && (
                        <span className="mt-3 block text-sm text-muted">
                          <span className="kicker mr-2 text-[0.6rem] text-ink">{labels.medium}</span>
                          {it.keywords.join(", ")}
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <LifeDialog open={!!open} onClose={() => setOpen(null)} label={open?.title ?? ""} closeLabel={labels.close}>
        {open && (
          <>
            <p className="kicker text-brass">{labels.kicker} · {ROMAN[items.indexOf(open)] ?? ""}</p>
            <h3 className="display display-l mt-3 pr-24 italic">{open.title}</h3>
            <Keywords words={open.keywords} className="mt-6 border-y border-ink/15 py-4" />
            <div className="mt-8"><MediaGrid items={open.media} alt={open.title} /></div>
          </>
        )}
      </LifeDialog>
    </section>
  );
}
