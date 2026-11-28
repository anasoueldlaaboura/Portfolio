import { Reveal, RevealWords } from "@/components/motion/Reveal";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { tr } from "@/lib/l10n";
import type { Tool } from "@/lib/types";

export default function Tools({ tools, locale, dict }: { tools: Tool[]; locale: Locale; dict: Dictionary }) {
  if (!tools.length) return null;
  return (
    <section className="section container-x bg-paper/60" aria-labelledby="tools-title">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-4">
          <div className="md:sticky md:top-28">
            <RevealWords id="tools-title" as="h2" text={dict.tools.title} className="display display-l" />
            <p className="kicker mt-6 text-muted">{String(tools.length).padStart(2, "0")} tools</p>
          </div>
        </div>
        <ul className="md:col-span-8">
          {tools.map((t, i) => (
            <Reveal as="li" key={t.id} delay={(i % 4) * 0.05} className="group grid grid-cols-12 items-baseline gap-3 border-t border-ink/15 py-6 last:border-b">
              <span className="kicker col-span-2 text-bordeaux md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
              <div className="col-span-10 md:col-span-5">
                <p className="serif text-3xl leading-none transition-transform duration-500 group-hover:translate-x-2 md:text-4xl">{t.name}</p>
                {t.category && <p className="kicker mt-2 text-muted">{t.category}</p>}
              </div>
              <div className="col-span-12 text-sm md:col-span-4">
                {tr(t.usage, locale) && <p><span className="text-muted">{dict.tools.usedFor} — </span>{tr(t.usage, locale)}</p>}
                {tr(t.context, locale) && <p className="mt-1"><span className="text-muted">{dict.tools.where} — </span>{tr(t.context, locale)}</p>}
              </div>
              <div className="col-span-12 flex items-center gap-3 md:col-span-2 md:justify-end">
                {t.level ? (
                  <span className="flex gap-1" aria-label={`${dict.tools.level} ${t.level}/5`}>
                    {[1, 2, 3, 4, 5].map((n) => <span key={n} className={`h-1.5 w-4 ${n <= t.level! ? "bg-bordeaux" : "bg-ink/15"}`} />)}
                  </span>
                ) : null}
                {t.years ? <span className="kicker">{t.years} {dict.tools.years}</span> : null}
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
