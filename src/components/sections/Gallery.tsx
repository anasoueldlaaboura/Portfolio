import Media from "@/components/site/Media";
import { Parallax, Reveal, RevealWords } from "@/components/motion/Reveal";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { tr } from "@/lib/l10n";
import type { GalleryItem } from "@/lib/types";

const RATIO = { portrait: "aspect-[3/4]", landscape: "aspect-[4/3]", wide: "aspect-[16/9]", square: "aspect-square" } as const;
// Composition asymétrique : décalages et vitesses de parallaxe différents selon la colonne
const OFFSETS = ["md:mt-0", "md:mt-40", "md:mt-16", "md:mt-64"];
const SPEEDS = [30, 90, 50, 120];

export default function Gallery({ items, locale, dict }: { items: GalleryItem[]; locale: Locale; dict: Dictionary }) {
  if (!items.length) return null;
  // Format automatique : rythme portrait / paysage / carré pour une composition asymétrique
  const PATTERN = ["portrait", "landscape", "square", "portrait", "wide", "portrait"] as const;
  const list = items.map((g, i) => ({ ...g, format: PATTERN[i % PATTERN.length] }));
  const cols = [0, 1, 2].map((c) => list.filter((_, i) => i % 3 === c));

  return (
    <section id="gallery" className="section container-x overflow-hidden" aria-labelledby="gallery-title">
      <RevealWords id="gallery-title" as="h2" text={dict.gallery.title} className="display display-xl" />
      <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-8">
        {cols.map((col, c) => (
          <div key={c} className={`flex flex-col gap-4 md:gap-8 ${OFFSETS[c]} ${c === 2 ? "hidden md:flex" : ""}`}>
            {col.map((g) => (
              <Parallax key={g.id} amount={SPEEDS[c]}>
                <Reveal>
                  <figure>
                    <Media src={g.image_url || null} alt={tr(g.alt, locale) || tr(g.caption, locale) || dict.gallery.title} sizes="(min-width:768px) 33vw, 50vw" className={`${RATIO[g.format]} frame-hover`} placeholder="[PHOTO]" />
                    {tr(g.caption, locale) && <figcaption className="kicker mt-3 text-muted">{tr(g.caption, locale)}</figcaption>}
                  </figure>
                </Reveal>
              </Parallax>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
