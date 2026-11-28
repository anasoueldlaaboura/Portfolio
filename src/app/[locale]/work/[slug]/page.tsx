import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Parallax, Reveal, RevealWords } from "@/components/motion/Reveal";
import Footer from "@/components/sections/Footer";
import Media from "@/components/site/Media";
import { isLocale, locales } from "@/i18n/config";
import { getDict, getProject, getSiteData } from "@/lib/data";
import { tr } from "@/lib/l10n";
import { isOn } from "@/lib/sections";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const { projects } = await getSiteData();
  return locales.flatMap((locale) => projects.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const r = await getProject(slug);
  if (!r) return {};
  return {
    title: tr(r.project.title, locale),
    description: tr(r.project.summary, locale),
    alternates: { canonical: `/${locale}/work/${slug}`, languages: { fr: `/fr/work/${slug}`, en: `/en/work/${slug}` } },
    openGraph: { images: r.project.cover_url ? [{ url: r.project.cover_url }] : undefined },
  };
}

export default async function CaseStudy({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const r = await getProject(slug);
  if (!r || !isOn(r.data.settings.sections, "work")) notFound();
  const { project: p, next, index, data } = r;
  const dict = await getDict(locale);
  const cs = dict.caseStudy;

  const chapters = (["context", "problem", "approach", "data", "solution", "insight", "impact"] as const)
    .map((k) => ({ key: k, label: cs[k], text: tr(p[k], locale) }))
    .filter((c) => c.text);

  return (
    <>
      <main id="main">
        <header className="container-x pt-[calc(var(--nav-h)+4rem)]">
          <Reveal className="flex items-center justify-between kicker">
            <Link href={`/${locale}#work`} className="ulink">← {dict.work.back}</Link>
            <span className="text-muted">{dict.work.caseStudy}</span>
          </Reveal>
          <div className="mt-16 grid items-end gap-6 md:grid-cols-12">
            <span className="display display-xl text-bordeaux md:col-span-2">{String(index + 1).padStart(2, "0")}</span>
            <div className="md:col-span-10">
              <Reveal className="kicker text-muted">{tr(p.category, locale)}</Reveal>
              <RevealWords as="h1" text={tr(p.title, locale)} className="display display-xl mt-3" />
            </div>
          </div>
          {tr(p.summary, locale) && <Reveal delay={0.3}><p className="lede mt-10 max-w-4xl">{tr(p.summary, locale)}</p></Reveal>}

          <Reveal delay={0.4} className="mt-12 grid grid-cols-2 gap-6 border-y border-ink/15 py-6 md:grid-cols-4">
            {p.project_date && <div><p className="kicker text-muted">{cs.date}</p><p className="mt-1">{p.project_date.slice(0, 7)}</p></div>}
            {p.technologies.length > 0 && <div className="col-span-2 md:col-span-2"><p className="kicker text-muted">{cs.stack}</p><p className="mt-1">{p.technologies.join(" · ")}</p></div>}
            {p.skills.length > 0 && <div><p className="kicker text-muted">{cs.skills}</p><p className="mt-1">{p.skills.join(" · ")}</p></div>}
          </Reveal>
        </header>

        <Parallax amount={50} className="container-x mt-16">
          <Media src={p.cover_url} alt={tr(p.title, locale)} priority sizes="100vw" className="aspect-[16/9]" placeholder="[COVER IMAGE]" />
        </Parallax>

        <div className="container-x section">
          {chapters.map((c, i) => (
            <section key={c.key} className="grid gap-6 border-t border-ink/15 py-14 md:grid-cols-12" aria-labelledby={`ch-${c.key}`}>
              <div className="md:col-span-4">
                <div className="md:sticky md:top-24">
                  <span className="kicker text-bordeaux">{String(i + 1).padStart(2, "0")}</span>
                  <h2 id={`ch-${c.key}`} className="display display-m mt-2">{c.label}</h2>
                </div>
              </div>
              <Reveal className="md:col-span-7 md:col-start-6">
                {c.text.split(/\n\s*\n/).map((para, j) => (
                  <p key={j} className={`${c.key === "insight" ? "lede italic text-bordeaux" : "text-lg leading-relaxed"} mb-5`}>{para}</p>
                ))}
              </Reveal>
            </section>
          ))}

          {p.images.length > 0 && (
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {p.images.map((img, i) => (
                <Reveal key={img.url} delay={(i % 2) * 0.1} className={i % 3 === 0 ? "md:col-span-2" : ""}>
                  <Media src={img.url} alt={tr(img.alt, locale)} sizes="(min-width:768px) 50vw, 100vw" className={i % 3 === 0 ? "aspect-[16/9]" : "aspect-[4/3]"} />
                </Reveal>
              ))}
            </div>
          )}

          {p.links.length > 0 && (
            <div className="mt-16">
              <p className="kicker text-muted">{cs.links}</p>
              <ul className="mt-3 flex flex-wrap gap-6">
                {p.links.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer" className="serif ulink text-2xl">{l.label} ↗</a></li>)}
              </ul>
            </div>
          )}
        </div>

        {next && next.slug !== p.slug && (
          <Link href={`/${locale}/work/${next.slug}`} data-cursor={dict.cursor.open} className="group block bg-bordeaux-deep py-24 text-ivory">
            <div className="container-x">
              <p className="kicker text-brass">{dict.work.next} →</p>
              <p className="display display-xl mt-4 transition-transform duration-700 group-hover:translate-x-4 group-hover:italic">{tr(next.title, locale)}</p>
            </div>
          </Link>
        )}
      </main>
      <Footer name={data.profile.name} tagline={tr(data.profile.tagline, locale)} note={tr(data.settings.footer_note, locale)}
        linkedin={data.settings.linkedin_url} locale={locale} rights={dict.footer.rights} />
    </>
  );
}
