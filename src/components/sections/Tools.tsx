"use client";
import { useState } from "react";
import { Reveal } from "@/components/motion/Reveal";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { tr } from "@/lib/l10n";
import type { Tool } from "@/lib/types";

/**
 * Outils en bandeau : deux lignes de noms en grand qui défilent en sens inverse.
 * Au survol, tout s'arrête et la légende sous le bandeau détaille l'outil (catégorie, années, usage, contexte).
 * Pour les lecteurs d'écran, une liste complète (invisible) remplace le bandeau décoratif.
 */
export default function Tools({ tools, locale, dict }: { tools: Tool[]; locale: Locale; dict: Dictionary }) {
  const [active, setActive] = useState<Tool | null>(null);
  if (!tools.length) return null;

  // Deux lignes : outils pairs en haut, impairs en bas (une seule ligne s'il y en a peu)
  const rows = tools.length > 5 ? [tools.filter((_, i) => i % 2 === 0), tools.filter((_, i) => i % 2 === 1)] : [tools];
  const details = (t: Tool) =>
    [t.category, t.years ? `${t.years} ${dict.tools.years}` : "", tr(t.usage, locale) && `${dict.tools.usedFor} — ${tr(t.usage, locale)}`, tr(t.context, locale) && `${dict.tools.where} — ${tr(t.context, locale)}`]
      .filter(Boolean)
      .join(" · ");

  return (
    <section className="overflow-hidden bg-paper/60 pb-12 pt-20 md:pb-16 md:pt-28" aria-labelledby="tools-title" onMouseLeave={() => setActive(null)}>
      <div className="container-x flex items-baseline justify-between gap-6">
        <Reveal><h2 id="tools-title" className="display display-m">{dict.tools.title}</h2></Reveal>
        <p className="kicker text-muted">{String(tools.length).padStart(2, "0")} {dict.tools.count}</p>
      </div>

      {/* Bandeau décoratif */}
      <div aria-hidden className="tools-marquee mt-10 space-y-2 md:mt-14">
        {rows.map((row, r) => (
          <div key={r} className="ticker">
            <div className="ticker-track" style={{ animationDuration: `${Math.max(24, row.length * 7)}s`, animationDirection: r % 2 ? "reverse" : "normal" }}>
              {[...row, ...row, ...row, ...row].map((t, i) => (
                <span key={i} onMouseEnter={() => setActive(t)} onClick={() => setActive(t)} data-cursor-link
                  className={`serif inline-flex items-baseline gap-4 whitespace-nowrap text-5xl leading-[1.15] transition-colors duration-300 md:text-7xl ${active?.id === t.id ? "text-bordeaux italic" : active ? "text-ink/25" : "text-ink"}`}>
                  {t.name}
                  {t.level ? <sup className="kicker text-[0.6rem] not-italic text-brass">{"●".repeat(t.level)}</sup> : null}
                  <span className="text-3xl text-brass md:text-4xl">·</span>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Légende de l'outil survolé */}
      <div aria-hidden className="container-x mt-8 min-h-[2.5rem] border-t border-ink/15 pt-4 text-sm">
        {active ? (
          <p><span className="kicker mr-3 text-bordeaux">{active.name}</span>{details(active)}</p>
        ) : (
          <p className="kicker text-muted">{dict.tools.hint}</p>
        )}
      </div>

      {/* Version accessible */}
      <ul className="sr-only">
        {tools.map((t) => <li key={t.id}>{t.name}{details(t) ? ` — ${details(t)}` : ""}</li>)}
      </ul>
    </section>
  );
}
