import { notFound } from "next/navigation";
import { Reveal, ScrollWords } from "@/components/motion/Reveal";
import About from "@/components/sections/About";
import Education from "@/components/sections/Education";
import Experience from "@/components/sections/Experience";
import Bookshelf from "@/components/sections/Bookshelf";
import Connect from "@/components/sections/Connect";
import Footer from "@/components/sections/Footer";
import Gallery from "@/components/sections/Gallery";
import Hero from "@/components/sections/Hero";
import HumanTransition from "@/components/sections/HumanTransition";
import Interests from "@/components/sections/Interests";
import Languages from "@/components/sections/Languages";
import Vinyls from "@/components/sections/Vinyls";
import Postcards from "@/components/sections/Postcards";
import SelectedWork from "@/components/sections/SelectedWork";
import Tools from "@/components/sections/Tools";
import WhatIDo from "@/components/sections/WhatIDo";
import Ticker from "@/components/site/Ticker";
import { isLocale } from "@/i18n/config";
import { getDict, getSiteData } from "@/lib/data";
import { buildCurrently } from "@/lib/currently";
import { tr } from "@/lib/l10n";
import { isOn, LIFE_SECTIONS, type SectionKey } from "@/lib/sections";

/** Encode email / téléphone pour qu'ils n'apparaissent pas en clair dans le HTML (anti-robots). */
const encodeContact = (v?: string | null) => (v ? Buffer.from(v, "utf8").toString("base64").split("").reverse().join("") : undefined);

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDict(locale);
  const d = await getSiteData();
  const { profile, settings } = d;

  const on = (k: SectionKey) => isOn(settings.sections, k);
  const ticker = buildCurrently(d, locale, dict);
  const interests = d.interests.map((i) => ({
    id: i.id, title: tr(i.title, locale), keywords: i.keywords ?? [],
    media: [...(i.media ?? []), ...(i.image_url && !(i.media ?? []).length ? [{ url: i.image_url, type: "image" as const }] : [])],
  }));
  const work = d.timeline.filter((t) => t.kind === "work");
  const education = d.timeline.filter((t) => t.kind === "education");
  const earlier = d.timeline.filter((t) => t.kind === "side");

  // Chaque section peut être activée/désactivée dans /admin/sections (sauf le Hero).
  return (
    <>
      <main id="main">
        {/* PRÉSENTATION */}
        <Hero name={profile.name} tagline={tr(profile.tagline, locale)} headline={tr(profile.headline, locale)}
          domain={tr(profile.domain, locale)} location={profile.location} portrait={profile.portrait_url}
          portraitAlt={tr(profile.portrait_alt, locale)} labels={dict.hero}
          facts={tr(profile.facts, locale).split("\n").map((f) => f.trim()).filter(Boolean)}
          contact={{ email: encodeContact(profile.email), phone: encodeContact(profile.phone) }} />

        {on("ticker") && ticker.length > 0 && <div className="border-y border-ink/15 py-5"><Ticker items={ticker} /></div>}

        {on("intro") && tr(profile.intro, locale) && (
          <section className="section container-x" aria-label="Introduction">
            <Reveal className="kicker text-muted">{profile.full_name}</Reveal>
            <ScrollWords text={tr(profile.intro, locale)} className="display display-m mt-8 max-w-6xl" />
          </section>
        )}

        {/* PROFESSIONNEL */}
        {on("about") && <About profile={profile} locale={locale} dict={dict} />}
        {on("languages") && <Languages languages={profile.languages} locale={locale} dict={dict} />}
        {on("experience") && <Experience items={work} earlier={on("earlier") ? earlier : []} locale={locale} dict={dict} />}
        {on("education") && <Education items={education} locale={locale} dict={dict} />}
        {on("expertise") && <WhatIDo items={d.expertise} locale={locale} dict={dict} />}
        {on("work") && <SelectedWork projects={d.projects} locale={locale} dict={dict} />}
        {on("tools") && <Tools tools={d.tools} locale={locale} dict={dict} />}

        {/* LA VIE */}
        {LIFE_SECTIONS.some(on) && (
          <div id="life">
            {on("transition") && <HumanTransition quote={tr(settings.quote, locale)} words={dict.human.reveal} kicker={dict.human.kicker} />}
            {on("books") && <Bookshelf books={d.books} dict={dict} />}
            {on("interests") && <Interests items={interests} labels={{ title: dict.interests.title, open: dict.cursor.open, close: dict.books.close }} />}
            {on("travel") && <Postcards travels={d.travels} locale={locale} dict={dict} signature={`${profile.name.charAt(0)}.`} />}
            {on("music") && <Vinyls records={d.music} dict={dict} />}
            {on("gallery") && <Gallery items={d.gallery} locale={locale} dict={dict} />}
          </div>
        )}

        {on("connect") && <Connect linkedin={settings.linkedin_url} labels={{ ...dict.connect, open: dict.cursor.open }} />}
      </main>
      <Footer name={profile.name} tagline={tr(profile.tagline, locale)} note={tr(settings.footer_note, locale)}
        linkedin={settings.linkedin_url} locale={locale} rights={dict.footer.rights} />
    </>
  );
}
