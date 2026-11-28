import Link from "next/link";
import type { Locale } from "@/i18n/config";

export default function Footer({ name, tagline, note, linkedin, locale, rights }:
  { name: string; tagline: string; note: string; linkedin?: string | null; locale: Locale; rights: string }) {
  const other = locale === "fr" ? "en" : "fr";
  return (
    <footer className="container-x border-t border-ink/15 pb-10 pt-16">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="display display-l">{name}<span className="text-bordeaux">.</span></p>
          <p className="kicker mt-3">{tagline}</p>
        </div>
        {note && <p className="serif max-w-xs text-xl italic text-muted">{note}</p>}
      </div>
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 kicker text-muted">
        <span>© {new Date().getFullYear()} {name} — {rights}</span>
        <span className="flex gap-6">
          <Link href={`/${other}`} hrefLang={other} className="ulink">{other.toUpperCase()}</Link>
          {linkedin && <a href={linkedin} target="_blank" rel="noopener noreferrer" className="ulink">LinkedIn ↗</a>}
        </span>
      </div>
    </footer>
  );
}
