import { Reveal, RevealWords } from "@/components/motion/Reveal";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { tr } from "@/lib/l10n";
import { languageCode, parseLevel } from "@/lib/languages";
import type { Profile } from "@/lib/types";

/** Les langues comme un atout : salutation géante, niveau CECRL et jauge A1 → C2. */
export default function Languages({ languages, locale, dict }: { languages: Profile["languages"]; locale: Locale; dict: Dictionary }) {
  if (!languages?.length) return null;
  const L = dict.languages;
  return (
    <section id="languages" className="section relative overflow-hidden bg-bordeaux-deep text-ivory" aria-labelledby="languages-title">
      <div className="container-x">
        <div className="flex items-end justify-between gap-6">
          <div className="min-w-0">
            <Reveal className="kicker text-brass">{L.kicker}</Reveal>
            <RevealWords id="languages-title" as="h2" text={L.title} className="display display-l mt-4" />
          </div>
          <Reveal className="shrink-0 text-right">
            <p className="display display-xl text-brass">{String(languages.length).padStart(2, "0")}</p>
            <p className="kicker text-ivory/70">{L.count}</p>
          </Reveal>
        </div>

        <ul className="mt-16 border-t border-ivory/20">
          {languages.map((lang, i) => {
            const lvl = parseLevel(lang.level);
            const label = lvl.native ? L.levels.native : (L.levels as Record<string, string>)[lvl.code] ?? lang.level;
            return (
              <Reveal as="li" key={i} delay={i * 0.08} className="group grid items-center gap-4 border-b border-ivory/20 py-8 md:grid-cols-12 md:py-10">
                <p className="display display-l italic transition-colors duration-500 group-hover:text-brass md:col-span-5" lang={languageCode(lang).toLowerCase()}>
                  {lang.hello || tr(lang.name, locale)}
                </p>
                <div className="md:col-span-3">
                  <p className="serif text-3xl">{tr(lang.name, locale)}</p>
                  <p className="kicker mt-1 text-ivory/70">{label}</p>
                </div>
                <div className="flex items-center gap-5 md:col-span-4 md:justify-end">
                  <span className="flex gap-1.5" role="img" aria-label={`${tr(lang.name, locale)} : ${lang.level} (${label})`}>
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <span key={n} className={`h-2 w-7 transition-colors duration-700 md:w-9 ${n <= lvl.score ? "bg-brass" : "bg-ivory/15"}`} />
                    ))}
                  </span>
                  <span className="display text-4xl md:text-5xl">{lvl.native ? "✦" : lvl.code || lang.level}</span>
                </div>
              </Reveal>
            );
          })}
        </ul>
        <p className="kicker mt-6 text-ivory/50">A1 · A2 · B1 · B2 · C1 · C2 — CEFR / CECRL</p>
      </div>
    </section>
  );
}
