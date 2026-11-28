"use client";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { useState } from "react";
import Media from "@/components/site/Media";
import { Reveal, RevealWords } from "@/components/motion/Reveal";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { tr } from "@/lib/l10n";
import type { Project } from "@/lib/types";

export default function SelectedWork({ projects, locale, dict }: { projects: Project[]; locale: Locale; dict: Dictionary }) {
  const [active, setActive] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 22 });
  const sy = useSpring(y, { stiffness: 180, damping: 22 });

  return (
    <section id="work" className="section md:pt-24" aria-labelledby="work-title"
      onPointerMove={(e) => { x.set(e.clientX); y.set(e.clientY); }}>
      <div className="container-x flex flex-wrap items-end justify-between gap-6">
        <RevealWords id="work-title" as="h2" text={dict.work.selected} className="display display-xl" />
        <Reveal className="kicker text-muted">{String(projects.length).padStart(2, "0")} — {dict.work.caseStudy}</Reveal>
      </div>

      {projects.length === 0 ? (
        <p className="container-x mt-16 serif text-3xl italic text-muted">{dict.work.empty}</p>
      ) : (
        <ul className="mt-16 border-t border-ink/15" onPointerLeave={() => setActive(null)}>
          {projects.map((p, i) => (
            <li key={p.id} className="border-b border-ink/15">
              <Link href={`/${locale}/work/${p.slug}`} data-cursor={dict.cursor.view}
                onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)}
                className="container-x group grid items-baseline gap-3 py-10 md:grid-cols-12 md:py-14">
                <span className="kicker text-bordeaux md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
                <h3 className={`display display-l transition-all duration-700 ease-[var(--ease-editorial)] md:col-span-7 ${active !== null && active !== i ? "opacity-25" : ""} group-hover:translate-x-3 group-hover:italic`}>
                  {tr(p.title, locale)}
                </h3>
                <p className="kicker text-muted md:col-span-3">{tr(p.category, locale)}</p>
                <span className="kicker text-right md:col-span-1" aria-hidden>{p.project_date?.slice(0, 4) ?? "→"}</span>
                {/* Image visible inline sur mobile */}
                <div className="mt-4 md:hidden">
                  <Media src={p.cover_url} alt={tr(p.title, locale)} sizes="100vw" className="aspect-[16/10]" placeholder="[COVER]" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {/* Aperçu flottant qui suit le curseur (desktop) */}
      <AnimatePresence>
        {active !== null && projects[active] && (
          <motion.div key="preview" aria-hidden
            className="pointer-events-none fixed left-0 top-0 z-40 hidden w-[24vw] max-w-[380px] md:block"
            style={{ x: sx, y: sy, translateX: "-50%", translateY: "-50%" }}
            initial={{ opacity: 0, scale: 0.85, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
            <Media src={projects[active].cover_url} alt="" sizes="24vw" className="aspect-[4/5]" placeholder={tr(projects[active].category, locale) || "[COVER]"} />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
