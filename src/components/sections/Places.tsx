"use client";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import Media from "@/components/site/Media";
import { RevealWords } from "@/components/motion/Reveal";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { tr } from "@/lib/l10n";
import type { Travel } from "@/lib/types";

const W = 1000, H = 500;
const project = (lat: number, lng: number) => ({ x: ((lng + 180) / 360) * W, y: ((90 - lat) / 180) * H });

/** Carte "cartographe" : graticule + coordonnées, sans fond de carte lourd. */
export default function Places({ travels, locale, dict }: { travels: Travel[]; locale: Locale; dict: Dictionary }) {
  const [sel, setSel] = useState(0);
  const current = travels[sel];

  return (
    <section className="section container-x" aria-labelledby="places-title">
      <RevealWords id="places-title" as="h2" text={dict.travel.title} className="display display-xl max-w-5xl" />

      <div className="mt-14 grid gap-10 md:grid-cols-12">
        <div className="md:col-span-7">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={dict.travel.title}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={(i * W) / 12} x2={(i * W) / 12} y1={0} y2={H} stroke="currentColor" strokeOpacity={0.12} />
            ))}
            {Array.from({ length: 7 }, (_, i) => (
              <line key={`h${i}`} y1={(i * H) / 6} y2={(i * H) / 6} x1={0} x2={W} stroke="currentColor" strokeOpacity={i === 3 ? 0.3 : 0.12} strokeDasharray={i === 3 ? "0" : "2 6"} />
            ))}
            {travels.map((t, i) => {
              if (t.lat == null || t.lng == null) return null;
              const { x, y } = project(t.lat, t.lng);
              const on = i === sel;
              return (
                <g key={t.id} className="cursor-pointer" onClick={() => setSel(i)}>
                  {on && <motion.circle cx={x} cy={y} r={22} fill="none" stroke="#6d1c28" initial={{ r: 6, opacity: 1 }} animate={{ r: 26, opacity: 0 }} transition={{ repeat: Infinity, duration: 1.8 }} />}
                  <circle cx={x} cy={y} r={on ? 7 : 4.5} fill={on ? "#6d1c28" : "#4a2e22"} />
                  <text x={x + 12} y={y + 4} className="serif" fontSize={on ? 22 : 16} fill="currentColor" opacity={on ? 1 : 0.6}>{t.place}</text>
                </g>
              );
            })}
          </svg>

          {travels.length === 0 ? (
            <p className="serif mt-8 text-3xl italic text-muted">{dict.travel.empty}</p>
          ) : (
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
              {travels.map((t, i) => (
                <li key={t.id}>
                  <button type="button" onClick={() => setSel(i)} aria-pressed={i === sel} data-cursor={dict.cursor.explore}
                    className={`serif text-2xl transition-colors ${i === sel ? "italic text-bordeaux" : "text-ink/50 hover:text-ink"}`}>
                    {t.place}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="md:col-span-5" aria-live="polite">
          <AnimatePresence mode="wait">
            {current ? (
              <motion.article key={current.id} initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }} animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }} exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
                <Media src={current.cover_url} alt={`${current.place}, ${current.country}`} sizes="(min-width:768px) 40vw, 100vw" className="aspect-[4/5]" placeholder="[PHOTO]" />
                <p className="kicker mt-5 text-bordeaux">{current.country}{current.visited && ` · ${current.visited}`}</p>
                <h3 className="display display-m mt-2">{current.place}</h3>
                {tr(current.description, locale) && <p className="mt-4 leading-relaxed">{tr(current.description, locale)}</p>}
                {tr(current.anecdote, locale) && <p className="serif mt-4 border-l border-bordeaux pl-4 text-xl italic">{tr(current.anecdote, locale)}</p>}
              </motion.article>
            ) : (
              <div className="placeholder-frame aspect-[4/5]"><span className="kicker">[DESTINATION]</span></div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
