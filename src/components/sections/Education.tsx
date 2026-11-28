import { Reveal, RevealWords } from "@/components/motion/Reveal";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { tr } from "@/lib/l10n";
import type { TimelineItem } from "@/lib/types";

/** Formation : une rangée de "fiches" éditoriales, plus compacte que les expériences. */
export default function Education({ items, locale, dict }: { items: TimelineItem[]; locale: Locale; dict: Dictionary }) {
  if (!items.length) return null;
  return (
    <section id="education" className="section bg-paper/60" aria-labelledby="education-title">
      <div className="container-x">
        <Reveal className="kicker text-bordeaux">{dict.education.kicker}</Reveal>
        <RevealWords id="education-title" as="h2" text={dict.education.title} className="display display-l mt-4" />
        <ol className="mt-14 grid gap-px bg-ink/15 md:grid-cols-3">
          {items.map((t, i) => (
            <Reveal as="li" key={t.id} delay={i * 0.1} className="flex flex-col bg-ivory p-8 md:p-10">
              <p className="kicker text-bordeaux">{t.period}</p>
              <h3 className="serif mt-6 text-3xl leading-tight md:text-4xl">{tr(t.title, locale)}</h3>
              <p className="mt-3 font-semibold">{t.organization}</p>
              {tr(t.team, locale) && <p className="text-sm text-muted">{tr(t.team, locale)}</p>}
              {tr(t.description, locale) && <p className="mt-6 text-sm leading-relaxed text-charcoal/80">{tr(t.description, locale)}</p>}
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
