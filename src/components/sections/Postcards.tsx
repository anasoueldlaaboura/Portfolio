"use client";
import { motion } from "motion/react";
import { useState } from "react";
import Keywords from "@/components/life/Keywords";
import LifeDialog from "@/components/life/LifeDialog";
import MediaGrid from "@/components/life/MediaGrid";
import { RevealWords } from "@/components/motion/Reveal";
import Media from "@/components/site/Media";
import countries from "@/content/countries.json";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { MediaItem, Travel } from "@/lib/types";

const COLORS = ["#7d5a44", "#5b6142", "#a98c5b", "#4a2e22", "#2c2723", "#6d1c28"];
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const ease = [0.22, 1, 0.36, 1] as const;
const PER_ROW = 7;   // au-delà, les cartes passent sur une nouvelle rangée
const CARD_W = 17;   // largeur d'une carte, en % de la table

/**
 * Voyages en cartes postales verticales, éparpillées sur une table.
 * Survol : la carte se soulève et se retourne (verso : mots-clés, timbre, cachet).
 * Clic : la carte s'ouvre avec la photo / vidéo et les mots-clés.
 * Le nombre de cartes suit l'admin : la disposition s'adapte automatiquement.
 */
export default function Postcards({ travels, locale, dict, signature }: { travels: Travel[]; locale: Locale; dict: Dictionary; signature: string }) {
  const [hover, setHover] = useState<string | null>(null);
  const [open, setOpen] = useState<Travel | null>(null);
  if (!travels.length) return null;

  const countryName = (t: Travel) => countries.find((c) => c.code === t.country_code)?.[locale] ?? t.country ?? "";
  const cityOf = (t: Travel) => t.city || countryName(t);
  const rows = Array.from({ length: Math.ceil(travels.length / PER_ROW) }, (_, r) => travels.slice(r * PER_ROW, r * PER_ROW + PER_ROW));

  return (
    <section id="travel" className="section relative overflow-hidden bg-[#2f2119] text-ivory" aria-labelledby="travel-title">
      {/* Table en bois, très discrète */}
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-40 [background:repeating-linear-gradient(92deg,transparent_0_38px,rgba(0,0,0,.18)_38px_40px),radial-gradient(ellipse_at_50%_0%,rgba(169,140,91,.18),transparent_60%)]" />

      <div className="container-x relative">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <RevealWords id="travel-title" as="h2" text={dict.travel.title} className="display display-xl max-w-5xl" />
          <p className="kicker text-ivory/60">{String(travels.length).padStart(2, "0")} {dict.travel.count}</p>
        </div>

        {/* Desktop : éventail de cartes sur la table */}
        <div className="mt-14 hidden space-y-10 md:block">
          {rows.map((row, r) => {
            const n = row.length;
            const step = n <= 4 ? 19 : 14; // peu de cartes : on les écarte davantage
            const span = n > 1 ? Math.min(100 - CARD_W - 1, (n - 1) * step) : 0;
            const start = (100 - CARD_W - span) / 2;
            return (
              <ul key={r} className="relative" style={{ height: `calc(${CARD_W * 1.5}vw * 0.92 + 3vw)`, maxHeight: 520 }}>
                {row.map((t, i) => {
                  const h = hash(t.id);
                  const tilt = ((h % 11) - 5) * 1.2;
                  const left = start + (n > 1 ? (span * i) / (n - 1) : 0);
                  const on = hover === t.id;
                  return (
                    <li key={t.id} className="absolute [perspective:1400px]"
                      style={{ left: `${left}%`, top: `${(h % 4) * 0.8}vw`, width: `${CARD_W}%`, zIndex: on ? 30 : i }}
                      onPointerEnter={() => setHover(t.id)} onPointerLeave={() => setHover(null)}>
                      <motion.button type="button" onClick={() => setOpen(t)} data-cursor={dict.cursor.open}
                        aria-label={`${cityOf(t)}, ${countryName(t)}${t.year ? ` — ${t.year}` : ""}`}
                        className="relative block aspect-[2/3] w-full text-left [transform-style:preserve-3d]"
                        initial={{ opacity: 0, y: 60, rotate: tilt }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                        animate={{ rotate: on ? 0 : tilt, rotateY: on ? 180 : 0, scale: on ? 1.08 : 1 }}
                        transition={{ duration: 0.8, ease }}>
                        <Recto t={t} city={cityOf(t)} />
                        <Verso t={t} city={cityOf(t)} country={countryName(t)} signature={signature} />
                      </motion.button>
                    </li>
                  );
                })}
              </ul>
            );
          })}
        </div>

        {/* Mobile : cartes en file, on fait défiler du doigt, un tap ouvre la carte */}
        <ul className="-mx-[var(--gutter)] mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[var(--gutter)] pb-6 md:hidden">
          {travels.map((t) => (
            <li key={t.id} className="w-[62vw] shrink-0 snap-center" style={{ rotate: `${((hash(t.id) % 7) - 3) * 0.8}deg` }}>
              <button type="button" onClick={() => setOpen(t)} className="relative block aspect-[2/3] w-full text-left" aria-label={`${cityOf(t)}, ${countryName(t)}`}>
                <Recto t={t} city={cityOf(t)} />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Carte ouverte */}
      <LifeDialog open={!!open} onClose={() => setOpen(null)} label={open ? cityOf(open) : ""} closeLabel={dict.travel.close}>
        {open && (
          <div className="grid gap-8 md:grid-cols-5">
            <div className="md:col-span-2">
              <MediaFace media={open.media?.[0]} alt={cityOf(open)} seed={hash(open.id)} className="aspect-[2/3] w-full" sizes="(min-width:768px) 380px, 90vw" />
            </div>
            <div className="md:col-span-3">
              <p className="kicker text-bordeaux">{countryName(open)}{open.year && ` · ${open.year}`}</p>
              <h3 className="display display-l mt-3 pr-20">{cityOf(open)}</h3>
              <Keywords words={open.keywords} className="mt-8 border-y border-ink/15 py-4" />
              {(open.media?.length ?? 0) > 1 && <div className="mt-8"><MediaGrid items={open.media!.slice(1)} alt={cityOf(open)} sizes="(min-width:768px) 25vw, 50vw" /></div>}
            </div>
          </div>
        )}
      </LifeDialog>
    </section>
  );
}

/** Photo ou vidéo d'une carte (vidéo : lecture en boucle, sans son). */
function MediaFace({ media, alt, seed, className = "", sizes }: { media?: MediaItem; alt: string; seed: number; className?: string; sizes: string }) {
  if (!media) return <div className={className} style={{ background: COLORS[seed % COLORS.length] }} />;
  if (media.type === "video")
    return <video src={media.url} className={`${className} object-cover`} muted loop playsInline autoPlay preload="metadata" aria-label={alt} />;
  return <Media src={media.url} alt={alt} sizes={sizes} className={className} />;
}

function Recto({ t, city }: { t: Travel; city: string }) {
  return (
    <span className="absolute inset-0 block bg-[#fbf8f2] p-2.5 shadow-[0_25px_40px_-15px_rgba(0,0,0,.7)] [backface-visibility:hidden]">
      <span className="relative block h-full w-full overflow-hidden">
        <MediaFace media={t.media?.[0]} alt={city} seed={hash(t.id)} className="absolute inset-0 h-full w-full" sizes="(min-width:768px) 17vw, 62vw" />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
        <span className="serif absolute bottom-3 left-3 text-2xl italic text-ivory drop-shadow">{city}</span>
      </span>
    </span>
  );
}

function Verso({ t, city, country, signature }: { t: Travel; city: string; country: string; signature: string }) {
  const words = (t.keywords ?? []).filter(Boolean);
  return (
    <span aria-hidden className="absolute inset-0 flex flex-col bg-[#fbf8f2] p-4 text-ink shadow-[0_25px_40px_-15px_rgba(0,0,0,.7)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
      <span className="relative block h-16">
        <span className="absolute right-0 top-0 grid h-14 w-11 place-items-center border-2 border-dashed border-brass">
          <span className="kicker text-[0.5rem] text-bordeaux">{country.slice(0, 3).toUpperCase()}</span>
        </span>
        {t.year && <span className="absolute right-7 top-5 grid h-12 w-12 -rotate-12 place-items-center rounded-full border border-bordeaux/50 text-[0.55rem] font-bold text-bordeaux/70">{t.year}</span>}
      </span>
      {words.length > 0 && <span className="serif mt-2 block text-xl italic leading-snug text-chocolate">{words.join(", ")}…</span>}
      <span className="serif mt-2 block text-base italic text-muted">— {signature}</span>
      <span className="mt-auto block space-y-3">
        <span className="serif block border-b border-ink/20 pb-1 text-lg">{city}</span>
        <span className="kicker block border-b border-ink/20 pb-1 text-[0.6rem]">{country}</span>
        {t.year && <span className="kicker block border-b border-ink/20 pb-1 text-[0.6rem]">{t.year}</span>}
      </span>
    </span>
  );
}
