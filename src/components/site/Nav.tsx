"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

const ease = [0.22, 1, 0.36, 1] as const;

export default function Nav({ locale, dict, name, linkedin, show }: { locale: Locale; dict: Dictionary; name: string; linkedin?: string | null; show: { about: boolean; work: boolean; life: boolean } }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const other: Locale = locale === "fr" ? "en" : "fr";
  const switchHref = pathname.replace(/^\/(fr|en)(?=\/|$)/, `/${other}`) || `/${other}`;

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > 400 && y > last && !open);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [
    { href: `/${locale}`, label: dict.nav.home },
    show.about && { href: `/${locale}#about`, label: dict.nav.about },
    show.work && { href: `/${locale}#work`, label: dict.nav.work },
    show.life && { href: `/${locale}#person-part`, label: dict.nav.life },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50"
        animate={{ y: hidden ? "-110%" : "0%" }}
        transition={{ duration: 0.6, ease }}
      >
        <div className={`container-x flex items-center justify-between transition-all duration-700 ${scrolled ? "h-14 bg-ivory/85 backdrop-blur-md" : "h-[var(--nav-h)]"}`}>
          <Link href={`/${locale}`} className="serif text-2xl tracking-tight" aria-label={name}>
            {name}<span className="text-bordeaux">.</span>
          </Link>

          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-8 kicker">
              {links.slice(1).map((l) => (
                <li key={l.href}><Link href={l.href} className="ulink py-1">{l.label}</Link></li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-5 kicker">
            <Link href={switchHref} hrefLang={other} className="ulink" aria-label={dict.a11y.switchTo} scroll={false}>
              <span className={locale === "fr" ? "text-ink" : "text-muted"}>FR</span>
              <span className="mx-1 text-muted">/</span>
              <span className={locale === "en" ? "text-ink" : "text-muted"}>EN</span>
            </Link>
            {linkedin && (
              <a href={linkedin} target="_blank" rel="noopener noreferrer" className="hidden md:inline-block rounded-full border border-ink/25 px-4 py-2 transition-colors hover:bg-ink hover:text-ivory">
                {dict.nav.connect} ↗
              </a>
            )}
            <button type="button" className="md:hidden" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="mobile-menu">
              {dict.nav.menu}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu" role="dialog" aria-modal="true" aria-label={dict.nav.menu}
            className="fixed inset-0 z-[70] flex flex-col bg-bordeaux-deep text-ivory"
            initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} exit={{ clipPath: "inset(100% 0 0 0)" }}
            transition={{ duration: 0.8, ease }}
          >
            <div className="container-x flex h-[var(--nav-h)] items-center justify-between kicker">
              <span className="serif text-2xl normal-case tracking-tight">{name}.</span>
              <button type="button" onClick={() => setOpen(false)} autoFocus>{dict.nav.close}</button>
            </div>
            <ul className="container-x mt-8 flex flex-1 flex-col gap-2">
              {links.map((l, i) => (
                <li key={l.href} className="overflow-hidden">
                  <motion.div initial={{ y: "110%" }} animate={{ y: "0%" }} transition={{ duration: 0.9, ease, delay: 0.25 + i * 0.07 }}>
                    <Link href={l.href} onClick={() => setOpen(false)} className="display display-l block py-1">
                      <span className="kicker mr-4 align-top text-brass">0{i + 1}</span>{l.label}
                    </Link>
                  </motion.div>
                </li>
              ))}
            </ul>
            <div className="container-x flex items-center justify-between pb-10 kicker">
              {linkedin ? <a href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a> : <span />}
              <Link href={switchHref} onClick={() => setOpen(false)}>{other.toUpperCase()}</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
