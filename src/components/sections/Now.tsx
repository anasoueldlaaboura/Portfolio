import { Reveal, RevealWords } from "@/components/motion/Reveal";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { tr } from "@/lib/l10n";
import type { NowItem } from "@/lib/types";

export default function Now({ items, locale, dict }: { items: NowItem[]; locale: Locale; dict: Dictionary }) {
  if (!items.length) return null;
  return (
    <section id="now" className="section container-x" aria-labelledby="now-title">
      <div className="grid gap-8 md:grid-cols-12">
        <div className="md:col-span-5">
          <RevealWords id="now-title" as="h2" text={dict.now.title} className="display display-xxl italic text-bordeaux" />
          <p className="kicker mt-4 text-muted">{dict.now.updated}</p>
        </div>
        <dl className="grid gap-x-10 sm:grid-cols-2 md:col-span-7 md:mt-10">
          {items.map((it, i) => (
            <Reveal key={it.id} delay={i * 0.06} className="border-t border-ink/15 py-6">
              <dt className="kicker text-bordeaux">{tr(it.label, locale)}</dt>
              <dd className="serif mt-2 text-2xl leading-snug md:text-3xl">{tr(it.value, locale)}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
