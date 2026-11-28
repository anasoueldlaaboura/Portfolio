import { Reveal, RevealWords } from "@/components/motion/Reveal";
import Ticker from "@/components/site/Ticker";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { tr } from "@/lib/l10n";
import type { Expertise } from "@/lib/types";

export default function WhatIDo({ items, locale, dict }: { items: Expertise[]; locale: Locale; dict: Dictionary }) {
  if (!items.length) return null;
  const allSkills = Array.from(new Set(items.flatMap((i) => i.skills)));
  return (
    <section className="section pb-0" aria-labelledby="whatido-title">
      <div className="container-x">
        <Reveal className="kicker text-bordeaux">{dict.work.kicker}</Reveal>
        <RevealWords id="whatido-title" as="h2" text={dict.work.title} className="display display-xl mt-4" />
      </div>

      <ol className="mt-16 border-t border-ink/15">
        {items.map((it, i) => (
          <li key={it.id} className="group relative overflow-hidden border-b border-ink/15">
            {/* balayage bordeaux au survol */}
            <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-bordeaux transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-y-100" />
            <Reveal className="container-x relative grid items-baseline gap-4 py-10 transition-colors duration-500 group-hover:text-ivory md:grid-cols-12 md:py-14">
              <span className="kicker text-bordeaux transition-colors group-hover:text-brass md:col-span-1">0{i + 1}</span>
              <h3 className="display display-m transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:translate-x-4 md:col-span-5">{tr(it.title, locale)}</h3>
              <div className="md:col-span-6">
                <p className="text-lg leading-relaxed">{tr(it.description, locale)}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {it.skills.map((s) => (
                    <li key={s} className="rounded-full border border-current/30 px-3 py-1 text-xs font-medium opacity-80">{s}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>

      <Ticker className="py-10" items={allSkills.map((s) => ({ label: "", value: s }))} />
    </section>
  );
}
