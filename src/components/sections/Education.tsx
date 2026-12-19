import Image from "next/image";
import { Reveal, RevealWords } from "@/components/motion/Reveal";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { tr } from "@/lib/l10n";
import type { TimelineItem } from "@/lib/types";

/**
 * Formation : le diplôme marqué « mis en avant » (ici le Master à Paris-Saclay)
 * a droit à une carte claire avec une bande bordeaux (classement) ; les autres diplômes suivent, plus compacts.
 */
export default function Education({ items, locale, dict }: { items: TimelineItem[]; locale: Locale; dict: Dictionary }) {
  if (!items.length) return null;
  const featured = items.find((t) => t.highlight);
  const others = items.filter((t) => t !== featured);

  return (
    <section id="education" className="section bg-paper/60" aria-labelledby="education-title">
      <div className="container-x">
        <Reveal className="kicker text-bordeaux">{dict.education.kicker}</Reveal>
        <RevealWords id="education-title" as="h2" text={dict.education.title} className="display display-l mt-4" />

        {featured && (() => {
          // Le classement : le 1er élément (« 13ᵉ », « #13 ») en grand dans la bande, le reste en petit dessous
          const badge = tr(featured.badge, locale).trim();
          const [rank, ...rest] = badge.split(/\s+/);
          const rankDetail = rest.join(" ").replace(/\s*—\s*/g, " · ");
          return (
            <Reveal className="mt-14 grid border border-ink/15 bg-paper md:grid-cols-[10rem_minmax(0,1fr)]">
              {/* Bande bordeaux : le classement mis en valeur */}
              {badge ? (
                <div className="flex items-center gap-5 bg-bordeaux px-6 py-5 text-ivory md:flex-col md:justify-between md:gap-6 md:px-5 md:py-8 md:text-center">
                  <span aria-hidden className="hidden text-lg text-brass md:block">✦</span>
                  <span className="display text-5xl leading-none md:text-6xl">{rank}</span>
                  <span className="serif text-base italic leading-snug text-[#e3cfa4]">{rankDetail}</span>
                </div>
              ) : <div aria-hidden className="hidden bg-bordeaux md:block" />}

              <div className="grid gap-6 p-6 md:grid-cols-[minmax(0,1fr)_auto] md:gap-10 md:p-10">
                <div className="min-w-0">
                  <p className="kicker flex flex-wrap items-center gap-x-3 text-brass">{badge ? null : <span aria-hidden>✦</span>}{dict.education.flagship}<span className="text-muted">· {featured.period}</span></p>
                  <FlagshipTitle text={tr(featured.title, locale)} />
                  <p className="serif mt-4 text-2xl italic text-bordeaux">
                    {featured.organization}
                    {tr(featured.team, locale) && <span className="kicker ml-3 not-italic text-muted">{tr(featured.team, locale)}</span>}
                  </p>
                  {tr(featured.description, locale) && <p className="mt-5 max-w-3xl text-sm leading-relaxed text-charcoal md:text-base">{tr(featured.description, locale)}</p>}
                </div>
                {featured.logo_url && (
                  <Image src={featured.logo_url} alt={featured.organization} width={1280} height={450} sizes="200px"
                    className="h-10 w-auto self-start md:h-14" />
                )}
              </div>
            </Reveal>
          );
        })()}

        {others.length > 0 && (
          <ol className={`grid gap-px bg-ink/15 ${featured ? "mt-px md:grid-cols-2" : "mt-14 md:grid-cols-3"}`}>
            {others.map((t, i) => (
              <Reveal as="li" key={t.id} delay={i * 0.1} className="flex flex-col bg-ivory p-8 md:p-10">
                {t.logo_url && <Image src={t.logo_url} alt={t.organization} width={400} height={140} sizes="160px" className="mb-6 h-9 w-auto self-start object-contain" />}
                <p className="kicker text-bordeaux">{t.period}</p>
                <h3 className="serif mt-4 text-3xl leading-tight">{tr(t.title, locale)}</h3>
                <p className="mt-2 font-semibold">{t.organization}</p>
                {tr(t.team, locale) && <p className="text-sm text-muted">{tr(t.team, locale)}</p>}
                {tr(t.description, locale) && <p className="mt-5 text-sm leading-relaxed text-charcoal/80">{tr(t.description, locale)}</p>}
              </Reveal>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

/**
 * Titre du diplôme phare : le nom du diplôme en très grand, la spécialité (à partir de « parcours » / « track »)
 * en dessous, plus petite. Ex. « Master MIAGE » + « parcours Informatique décisionnelle ».
 */
function FlagshipTitle({ text }: { text: string }) {
  // Coupe avant « parcours » / « track »…, ou sur un tiret long « — »
  const m = text.match(/^(.*?)\s+((?:parcours|track|specialization|spécialité)\s.*)$/i) ?? text.match(/^(.*?)\s+[—–]\s+(.*)$/);
  if (!m) return <h3 className="display mt-4 text-4xl leading-[1.05] md:text-5xl">{text}</h3>;
  return (
    <h3 className="mt-4">
      <span className="display block text-4xl leading-[1.05] md:text-5xl">{m[1]}</span>
      <span className="serif mt-2 block text-xl leading-snug text-charcoal md:text-2xl">{m[2]}</span>
    </h3>
  );
}
