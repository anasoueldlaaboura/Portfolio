import { notFound } from "next/navigation";
import { Reveal, ScrollWords } from "@/components/motion/Reveal";
import About from "@/components/sections/About";
import Bookshelf from "@/components/sections/Bookshelf";
import Connect from "@/components/sections/Connect";
import Footer from "@/components/sections/Footer";
import Gallery from "@/components/sections/Gallery";
import Hero from "@/components/sections/Hero";
import HumanTransition from "@/components/sections/HumanTransition";
import Interests, { InterestsMobile } from "@/components/sections/Interests";
import Music from "@/components/sections/Music";
import Now from "@/components/sections/Now";
import Places from "@/components/sections/Places";
import SelectedWork from "@/components/sections/SelectedWork";
import Tools from "@/components/sections/Tools";
import WhatIDo from "@/components/sections/WhatIDo";
import Ticker from "@/components/site/Ticker";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getSiteData } from "@/lib/data";
import { tr } from "@/lib/l10n";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const d = await getSiteData();
  const { profile, settings } = d;

  const ticker = d.now_items.filter((n) => n.in_ticker).map((n) => ({ label: tr(n.label, locale), value: tr(n.value, locale) }));
  const interests = d.interests.map((i) => ({ id: i.id, title: tr(i.title, locale), description: tr(i.description, locale), image: i.image_url }));

  return (
    <>
      <main id="main">
        {/* 1. HERO */}
        <Hero name={profile.name} tagline={tr(profile.tagline, locale)} headline={tr(profile.headline, locale)}
          domain={tr(profile.domain, locale)} location={profile.location} portrait={profile.portrait_url}
          portraitAlt={tr(profile.portrait_alt, locale)} labels={dict.hero} />

        {/* 2. CURRENTLY — ticker */}
        <div className="border-y border-ink/15 py-5"><Ticker items={ticker} /></div>

        {/* 3. INTRODUCTION */}
        <section className="section container-x" aria-label="Introduction">
          <Reveal className="kicker text-muted">{profile.full_name}</Reveal>
          <ScrollWords text={tr(profile.intro, locale)} className="display display-m mt-8 max-w-6xl" />
        </section>

        {/* 4. PROFESSIONNEL : about → expertise → travaux → outils */}
        <About profile={profile} timeline={d.timeline} locale={locale} dict={dict} />
        <WhatIDo items={d.expertise} locale={locale} dict={dict} />
        <SelectedWork projects={d.projects} locale={locale} dict={dict} />
        <Tools tools={d.tools} locale={locale} dict={dict} />

        {/* 5. PIVOT : DATA → LIFE */}
        <HumanTransition quote={tr(settings.quote, locale)} words={dict.human.reveal} kicker={dict.human.kicker} />

        {/* 6. LA VIE */}
        <Interests items={interests} />
        <InterestsMobile items={interests} />
        <Bookshelf books={d.books} locale={locale} dict={dict} />
        <Places travels={d.travels} locale={locale} dict={dict} />
        <Music tracks={d.music} dict={dict} />
        <Gallery items={d.gallery} locale={locale} dict={dict} />

        {/* 7. NOW + CONTACT */}
        <Now items={d.now_items} locale={locale} dict={dict} />
        <Connect linkedin={settings.linkedin_url} labels={{ ...dict.connect, open: dict.cursor.open }} />
      </main>
      <Footer name={profile.name} tagline={tr(profile.tagline, locale)} note={tr(settings.footer_note, locale)}
        linkedin={settings.linkedin_url} locale={locale} rights={dict.footer.rights} />
    </>
  );
}
