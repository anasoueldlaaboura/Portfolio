import { Reveal, RevealWords, Parallax } from "@/components/motion/Reveal";
import Media from "@/components/site/Media";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { tr } from "@/lib/l10n";
import type { Profile, TimelineItem } from "@/lib/types";

export default function About({ profile, timeline, locale, dict }: { profile: Profile; timeline: TimelineItem[]; locale: Locale; dict: Dictionary }) {
  const paragraphs = tr(profile.about, locale).split(/\n\s*\n/).filter(Boolean);
  const work = timeline.filter((t) => t.kind === "work");
  const edu = timeline.filter((t) => t.kind === "education");

  return (
    <section id="about" className="section container-x overflow-hidden" aria-labelledby="about-title">
      <span className="ghost-word -left-[4vw] top-10" aria-hidden>Human</span>

      <div className="relative grid gap-12 md:grid-cols-12">
        <Reveal className="kicker text-bordeaux md:col-span-12">{dict.about.kicker}</Reveal>
        <RevealWords id="about-title" as="h2" text={dict.about.title} className="display display-l md:col-span-10" />

        <div className="space-y-6 text-lg leading-relaxed text-charcoal md:col-span-6 md:col-start-1 md:mt-8">
          {paragraphs.map((p, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <p className={i === 0 ? "lede text-ink" : ""}>{p}</p>
            </Reveal>
          ))}
        </div>

        <div className="md:col-span-5 md:col-start-8 md:mt-8">
          <Parallax amount={40}>
            <div className="border-l border-bordeaux pl-6">
              <p className="kicker text-bordeaux">{dict.about.lookingFor}</p>
              <p className="serif mt-3 text-2xl leading-snug md:text-3xl">{tr(profile.looking_for, locale)}</p>
            </div>
          </Parallax>

          {profile.languages?.length > 0 && (
            <Reveal className="mt-14">
              <p className="kicker text-muted">{dict.about.languages}</p>
              <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4">
                {profile.languages.map((l, i) => (
                  <li key={i} className="flex items-baseline justify-between border-b border-ink/10 pb-2">
                    <span className="serif text-2xl">{tr(l.name, locale)}</span>
                    <span className="kicker text-bordeaux">{l.level}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>
      </div>

      {/* Parcours */}
      {timeline.length > 0 && (
        <div className="relative mt-28 md:mt-40">
          <Reveal className="flex items-end justify-between">
            <h3 className="display display-m">{dict.about.path}</h3>
          </Reveal>
          <div className="mt-10 grid gap-16 md:grid-cols-2">
            {[{ label: dict.about.work, items: work }, { label: dict.about.education, items: edu }].map((col) => (
              <div key={col.label}>
                <p className="kicker text-muted">{col.label}</p>
                <ol className="mt-4">
                  {col.items.map((t, i) => (
                    <Reveal as="li" key={t.id} delay={i * 0.06} className="group border-t border-ink/15 py-6">
                      <div className="flex items-baseline justify-between gap-4">
                        <p className="serif text-2xl leading-tight md:text-3xl">{tr(t.title, locale)}</p>
                        <span className="kicker shrink-0 text-muted">{t.period}</span>
                      </div>
                      <p className="mt-1 text-sm font-semibold">
                        {t.organization}
                        {tr(t.team, locale) && <span className="font-normal text-muted"> — {tr(t.team, locale)}</span>}
                      </p>
                      {tr(t.description, locale) && <p className="mt-3 max-w-prose text-sm leading-relaxed text-charcoal/80">{tr(t.description, locale)}</p>}
                      {t.skills.length > 0 && (
                        <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 kicker text-[0.65rem] text-bordeaux">
                          {t.skills.map((s) => <span key={s}>{s}</span>)}
                        </p>
                      )}
                    </Reveal>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      )}

      {profile.portrait_url && (
        <Parallax amount={60} className="pointer-events-none absolute -right-10 bottom-40 hidden w-56 rotate-3 opacity-90 lg:block">
          <Media src={profile.portrait_url} alt="" sizes="224px" className="aspect-[4/5] duotone" />
        </Parallax>
      )}
    </section>
  );
}
