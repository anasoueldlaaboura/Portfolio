import Image from "next/image";
import { Reveal, RevealWords } from "@/components/motion/Reveal";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { tr } from "@/lib/l10n";
import type { TimelineItem } from "@/lib/types";

/**
 * Formation : le diplôme marqué « mis en avant » (ici le Master à Paris-Saclay)
 * a droit à une grande carte ; les autres diplômes suivent, plus compacts.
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

        {featured && (
          <Reveal className="relative mt-14 overflow-hidden bg-ink text-ivory">
            {/* Nom de l'université en filigrane */}
            <span aria-hidden className="pointer-events-none absolute -bottom-[0.18em] -right-[0.04em] select-none whitespace-nowrap font-[family-name:var(--font-serif)] text-[clamp(5rem,16vw,15rem)] leading-none text-transparent [-webkit-text-stroke:1px_rgba(244,238,227,0.12)]">
              {featured.organization.replace(/^Université\s+/i, "")}
            </span>
            <div className="relative grid gap-10 p-8 md:grid-cols-12 md:p-14">
              <div className="md:col-span-8">
                {featured.logo_url && (
                  // Mobile : logo en haut de la carte (sur ordinateur, il est à droite du titre)
                  <Image src={featured.logo_url} alt={featured.organization} width={1280} height={450} sizes="180px"
                    className="mb-8 h-10 w-auto opacity-90 [filter:brightness(0)_invert(0.94)_sepia(0.15)] md:hidden" />
                )}
                <p className="kicker flex items-center gap-3 text-brass"><span aria-hidden>✦</span>{dict.education.flagship}<span className="text-ivory/50">· {featured.period}</span></p>
                <h3 className="display display-l mt-6">{tr(featured.title, locale)}</h3>
                <p className="serif mt-4 text-3xl italic md:text-4xl">{featured.organization}</p>
                {tr(featured.team, locale) && <p className="kicker mt-2 text-ivory/60">{tr(featured.team, locale)}</p>}
                {tr(featured.description, locale) && <p className="mt-8 max-w-2xl leading-relaxed text-ivory/80">{tr(featured.description, locale)}</p>}
              </div>
              {(featured.logo_url || tr(featured.badge, locale)) && (
                <div className="flex flex-col justify-between gap-10 md:col-span-4">
                  {featured.logo_url && (
                    // Ordinateur : logo à droite du titre, passé en ivoire pour rester lisible sur le fond sombre
                    <Image src={featured.logo_url} alt={featured.organization} width={1280} height={450} sizes="260px"
                      className="hidden h-16 w-auto self-end opacity-90 [filter:brightness(0)_invert(0.94)_sepia(0.15)] md:mt-14 md:block lg:h-20" />
                  )}
                  {tr(featured.badge, locale) && (
                    <p className="serif border-l-2 border-brass pl-5 text-2xl leading-snug text-brass md:text-3xl">{tr(featured.badge, locale)}</p>
                  )}
                </div>
              )}
            </div>
          </Reveal>
        )}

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
