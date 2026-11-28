"use client";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import Media from "@/components/site/Media";

type Item = { id: string; title: string; description: string; image?: string | null };

/** Section qui devient horizontale : le scroll vertical fait défiler les centres d'intérêt. */
export default function Interests({ items }: { items: Item[] }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
    // largeur d'un item 38vw + gap 4vw ; padding droit 30vw
  const n = items.length;
  const shift = n > 1 ? (((n - 1) * 42) / (n * 42 + 30)) * 100 : 0;
  const x = useTransform(scrollYProgress, [0.05, 0.95], ["0%", `-${shift}%`]);
  if (!items.length) return null;

  return (
    <section ref={ref} style={{ height: `${100 + items.length * 40}vh` }} className="relative hidden md:block" aria-label="Interests">
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <motion.ul style={{ x }} className="flex gap-[4vw] pl-[var(--gutter)] pr-[30vw]">
          {items.map((it, i) => (
            <li key={it.id} className="w-[38vw] shrink-0">
              <div className="flex items-baseline gap-6">
                <span className="display display-xl text-bordeaux/20">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="display display-m">{it.title}</h3>
              </div>
              <Media src={it.image} alt={it.title} sizes="38vw" className="mt-6 aspect-[16/11] frame-hover" placeholder={`[${it.title.toUpperCase()} — PHOTO]`} />
              <p className="mt-5 max-w-md text-lg leading-relaxed text-charcoal">{it.description}</p>
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}

/** Version mobile : simple carrousel natif à scroll horizontal. */
export function InterestsMobile({ items }: { items: Item[] }) {
  if (!items.length) return null;
  return (
    <section className="section md:hidden" aria-label="Interests">
      <ul className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-[var(--gutter)] pb-4">
        {items.map((it, i) => (
          <li key={it.id} className="w-[78vw] shrink-0 snap-start">
            <span className="kicker text-bordeaux">0{i + 1}</span>
            <h3 className="display display-m mt-2">{it.title}</h3>
            <Media src={it.image} alt={it.title} sizes="78vw" className="mt-4 aspect-[4/5]" placeholder="[PHOTO]" />
            <p className="mt-4 text-charcoal">{it.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
