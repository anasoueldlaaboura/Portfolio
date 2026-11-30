import { Reveal, RevealWords } from "@/components/motion/Reveal";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { tr } from "@/lib/l10n";
import type { TimelineItem } from "@/lib/types";

/** Expériences professionnelles : grandes lignes éditoriales, une par poste. */
export default function Experience({ items, earlier = [], locale, dict }: { items: TimelineItem[]; earlier?: TimelineItem[]; locale: Locale; dict: Dictionary }) {
  if (!items.length && !earlier.length) return null;
  const roles = earlier.map((t) => ({ role: tr(t.title, locale), org: t.organization })).filter((r) => r.role);
  return (
    <section id="experience" className="section container-x relative overflow-hidden" aria-labelledby="experience-title">
      <span className="ghost-word -right-[6vw] top-6" aria-hidden>Work</span>
      <Reveal className="kicker text-bordeaux">{dict.experience.kicker}</Reveal>
      <RevealWords id="experience-title" as="h2" text={dict.experience.title} className="display display-xl mt-4 max-w-5xl" />

      <ol className="relative mt-12 md:mt-16">
        {items.map((t, i) => (
          <li key={t.id} className="group grid gap-6 border-t border-ink/15 py-10 md:grid-cols-12 md:py-12">
            <Reveal className="md:col-span-4">
              <span className="display display-l block text-bordeaux/15 transition-colors duration-700 group-hover:text-bordeaux">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="kicker mt-4">{t.period}</p>
              <p className="mt-2 text-lg font-semibold">{t.organization}</p>
              {tr(t.team, locale) && <p className="text-sm text-muted">{tr(t.team, locale)}</p>}
            </Reveal>
            <Reveal delay={0.1} className="md:col-span-8">
              <h3 className="display display-m transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:translate-x-3">{tr(t.title, locale)}</h3>
              {tr(t.description, locale) && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-charcoal">{tr(t.description, locale)}</p>}
              {t.skills.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-2">
                  {t.skills.map((s) => <li key={s} className="rounded-full border border-ink/20 px-3 py-1 text-xs font-medium">{s}</li>)}
                </ul>
              )}
            </Reveal>
          </li>
        ))}
      </ol>

      {/* Expériences passées : en mouvement, compactes */}
      {roles.length > 0 && (
        <Reveal className="mt-4 border-y border-ink/15 py-6">
          <p className="kicker text-bordeaux">{dict.experience.earlier}</p>
          <div className="ticker mt-4" aria-label={roles.map((r) => `${r.role} — ${r.org}`).join(", ")}>
            <div className="ticker-track" style={{ animationDuration: `${Math.max(30, roles.length * 7)}s` }} aria-hidden>
              {[...roles, ...roles, ...roles, ...roles].map((r, i) => (
                <span key={i} className="inline-flex items-baseline gap-3">
                  <span className="serif text-2xl italic md:text-3xl">{r.role}</span>
                  <span className="kicker text-muted">{r.org}</span>
                  <span className="text-brass">✦</span>
                </span>
              ))}
            </div>
          </div>
        </Reveal>
      )}
    </section>
  );
}
