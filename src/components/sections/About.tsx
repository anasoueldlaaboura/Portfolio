import { Reveal, RevealWords, Parallax } from "@/components/motion/Reveal";
import Media from "@/components/site/Media";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { tr } from "@/lib/l10n";
import type { Profile } from "@/lib/types";

export default function About({ profile, locale, dict }: { profile: Profile; locale: Locale; dict: Dictionary }) {
  const paragraphs = tr(profile.about, locale).split(/\n\s*\n/).filter(Boolean);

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

        </div>
      </div>

      {profile.portrait_url && (
        <Parallax amount={60} className="pointer-events-none absolute -right-10 bottom-40 hidden w-56 rotate-3 opacity-90 lg:block">
          <Media src={profile.portrait_url} alt="" sizes="224px" className="aspect-[4/5] duotone" />
        </Parallax>
      )}
    </section>
  );
}
