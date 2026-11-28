"use client";
import { useState } from "react";
import Keywords from "@/components/life/Keywords";
import LifeDialog from "@/components/life/LifeDialog";
import MediaGrid from "@/components/life/MediaGrid";
import { Reveal } from "@/components/motion/Reveal";
import Media from "@/components/site/Media";
import type { MediaItem } from "@/lib/types";

type Item = { id: string; title: string; media: MediaItem[]; keywords: string[] };

/** Centres d'intérêt : une carte par passion (titre + photo). Clic = photos/vidéos et mots-clés. */
export default function Interests({ items, labels }: { items: Item[]; labels: { title: string; open: string; close: string } }) {
  const [open, setOpen] = useState<Item | null>(null);
  if (!items.length) return null;

  return (
    <section id="interests" className="section container-x" aria-labelledby="interests-title">
      <h2 id="interests-title" className="display display-xl">{labels.title}</h2>
      <ul className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {items.map((it, i) => {
          const cover = it.media.find((m) => m.type === "image");
          return (
            <Reveal as="li" key={it.id} delay={i * 0.06}>
              <button type="button" onClick={() => setOpen(it)} data-cursor={labels.open} className="group block w-full text-left">
                <Media src={cover?.url} alt={it.title} sizes="(min-width:768px) 25vw, 50vw" className="aspect-[3/4] frame-hover duotone" placeholder={it.title.toUpperCase()} />
                <span className="mt-3 flex items-baseline justify-between gap-2">
                  <span className="serif text-2xl transition-colors group-hover:italic group-hover:text-bordeaux md:text-3xl">{it.title}</span>
                  <span className="kicker text-muted">{String(i + 1).padStart(2, "0")}</span>
                </span>
              </button>
            </Reveal>
          );
        })}
      </ul>

      <LifeDialog open={!!open} onClose={() => setOpen(null)} label={open?.title ?? ""} closeLabel={labels.close}>
        {open && (
          <>
            <h3 className="display display-l pr-24">{open.title}</h3>
            <Keywords words={open.keywords} className="mt-6 border-y border-ink/15 py-4" />
            <div className="mt-8"><MediaGrid items={open.media} alt={open.title} /></div>
          </>
        )}
      </LifeDialog>
    </section>
  );
}
