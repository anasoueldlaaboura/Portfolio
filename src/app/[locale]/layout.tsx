import "@fontsource/cormorant-garamond/300.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource-variable/manrope";
import "../globals.css";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import Cursor from "@/components/motion/Cursor";
import SmoothScroll from "@/components/motion/SmoothScroll";
import Nav from "@/components/site/Nav";
import { isLocale, locales } from "@/i18n/config";
import { getDict, getSiteData } from "@/lib/data";
import { tr } from "@/lib/l10n";
import { isOn, PERSON_SECTIONS } from "@/lib/sections";
import { SITE_URL } from "@/lib/supabase/env";

export const revalidate = 60;
export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export const viewport: Viewport = { themeColor: "#f4eee3" };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { settings, profile } = await getSiteData();
  const title = tr(settings.seo_title, locale) || profile.name;
  const description = tr(settings.seo_description, locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s — ${profile.name}` },
    description,
    alternates: { canonical: `/${locale}`, languages: { fr: "/fr", en: "/en", "x-default": "/en" } },
    openGraph: {
      type: "website", title, description, url: `/${locale}`, siteName: profile.full_name ?? profile.name,
      locale: locale === "fr" ? "fr_FR" : "en_US",
      images: settings.og_image_url ? [{ url: settings.og_image_url }] : undefined,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDict(locale);
  const { profile, settings } = await getSiteData();

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Person",
    name: profile.full_name ?? profile.name, jobTitle: "Data Analyst", url: `${SITE_URL}/${locale}`,
    sameAs: settings.linkedin_url ? [settings.linkedin_url] : undefined,
    address: profile.location ? { "@type": "PostalAddress", addressLocality: profile.location } : undefined,
  };

  return (
    <html lang={locale}>
      <body>
        <a href="#main" className="skip-link">{dict.a11y.skip}</a>
        <SmoothScroll>
          <Nav locale={locale} dict={dict} name={profile.name} linkedin={settings.linkedin_url}
            show={{ about: isOn(settings.sections, "about"), work: isOn(settings.sections, "work"), life: PERSON_SECTIONS.some((k) => isOn(settings.sections, k)) }} />
          {children}
        </SmoothScroll>
        <Cursor />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
