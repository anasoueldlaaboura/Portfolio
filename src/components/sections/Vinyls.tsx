"use client";
import { motion } from "motion/react";
import { useState } from "react";
import Keywords from "@/components/life/Keywords";
import LifeDialog from "@/components/life/LifeDialog";
import { RevealWords } from "@/components/motion/Reveal";
import Media from "@/components/site/Media";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Track } from "@/lib/types";

// Pochettes de remplacement (tant qu'il n'y a pas de photo) : couleurs de la palette
const SLEEVES = ["#6d1c28", "#4a2e22", "#5b6142", "#2c2723", "#a98c5b", "#7d5a44"];
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Pochette : la photo si elle existe, sinon une pochette sobre aux couleurs du site. */
function Sleeve({ r, seed, sizes }: { r: Track; seed: number; sizes: string }) {
  return r.cover_url ? (
    <Media src={r.cover_url} alt={`${r.track} — ${r.artist}`} sizes={sizes} className="h-full w-full" />
  ) : (
    <span className="relative grid h-full w-full place-items-center text-ivory" style={{ background: SLEEVES[seed % SLEEVES.length] }}>
      <span aria-hidden className="absolute inset-[14%] rounded-full border border-ivory/25" />
      <span className="serif text-4xl italic opacity-80">{(r.artist || r.track).charAt(0)}</span>
    </span>
  );
}

/**
 * Le mur de vinyles : chaque pochette est accrochée à un clou, légèrement de travers.
 * Survol : elle se redresse et le disque sort de la pochette en tournant. Clic : la fiche.
 * Les données viennent de la table "music" (album = track).
 */
export default function Vinyls({ records, dict }: { records: Track[]; dict: Dictionary }) {
  const [open, setOpen] = useState<Track | null>(null);
  if (!records.length) return null;

  return (
    <section id="vinyls" className="section relative overflow-hidden bg-[#e8dece]" aria-labelledby="vinyls-title">
      {/* Texture de mur, très légère */}
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-50 [background:radial-gradient(ellipse_at_30%_0%,rgba(255,255,255,.55),transparent_60%),radial-gradient(ellipse_at_80%_100%,rgba(74,46,34,.10),transparent_55%)]" />

      <div className="container-x relative">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <RevealWords id="vinyls-title" as="h2" text={dict.vinyls.title} className="display display-xl" />
          <p className="kicker text-muted">{String(records.length).padStart(2, "0")} {dict.vinyls.count}</p>
        </div>

        <ul className="mt-20 grid grid-cols-2 gap-x-8 gap-y-16 sm:grid-cols-3 md:grid-cols-4 md:gap-x-12 md:gap-y-20 lg:grid-cols-5 xl:grid-cols-6">
          {records.map((r, i) => {
            const h = hash(r.track + r.artist + i);
            const tilt = ((h % 7) - 3) * 0.8;              // -2.4° → +2.4°
            const drop = (h % 3) * 14;                     // accrochage « salon » irrégulier
            return (
              <li key={r.id} style={{ marginTop: drop }}>
                <motion.button type="button" onClick={() => setOpen(r)} data-cursor={dict.cursor.open}
                  aria-label={`${r.track} — ${r.artist}`}
                  initial={{ opacity: 0, y: 40, rotate: tilt }} whileInView={{ opacity: 1, y: 0, rotate: tilt }}
                  viewport={{ once: true, margin: "-5% 0px" }} transition={{ duration: 0.9, delay: (i % 4) * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ rotate: 0, y: -8 }}
                  className="group relative block w-full origin-top text-left">
                  {/* Clou + fil */}
                  <span aria-hidden className="absolute -top-9 left-1/2 z-20 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-brass shadow-[0_1px_2px_rgba(0,0,0,.35)]" />
                  <span aria-hidden className="absolute -top-8 left-[22%] right-[22%] z-10 h-8 [background:linear-gradient(to_bottom_right,transparent_49%,rgba(44,39,35,.35)_50%,transparent_51%)_left/50%_100%_no-repeat,linear-gradient(to_bottom_left,transparent_49%,rgba(44,39,35,.35)_50%,transparent_51%)_right/50%_100%_no-repeat]" />

                  <span className="relative block aspect-square">
                    {/* Disque qui sort de la pochette au survol */}
                    <span aria-hidden className="vinyl absolute inset-[4%] transition-[translate] duration-700 ease-[var(--ease-editorial)] group-hover:translate-x-[38%] group-hover:animate-[spin_3s_linear_infinite]" />
                    {/* Pochette */}
                    <span className="relative z-10 block h-full w-full shadow-[0_18px_30px_-12px_rgba(29,26,23,.45),0_2px_4px_rgba(29,26,23,.2)]">
                      <Sleeve r={r} seed={hash(r.track + r.artist)} sizes="(min-width:1280px) 15vw, (min-width:1024px) 18vw, (min-width:640px) 30vw, 45vw" />
                    </span>
                    {r.is_current && (
                      <span className="kicker absolute -bottom-3 left-3 z-20 bg-bordeaux px-2 py-1 text-[0.6rem] text-ivory">● {dict.vinyls.onTurntable}</span>
                    )}
                  </span>

                  {/* Cartel, comme dans une galerie */}
                  <span className="mt-6 block">
                    <span className="serif block text-xl leading-tight transition-colors group-hover:text-bordeaux">{r.track}</span>
                    <span className="kicker mt-1 block text-[0.62rem] text-muted">{r.artist}</span>
                  </span>
                </motion.button>
              </li>
            );
          })}
        </ul>
      </div>

      <LifeDialog open={!!open} onClose={() => setOpen(null)} label={open ? `${open.track} — ${open.artist}` : ""} closeLabel={dict.books.close}>
        {open && (
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div className="relative md:mr-8">
              <div aria-hidden className="vinyl spin absolute left-[3%] top-[3%] aspect-square w-[66%] translate-x-[42%]" />
              <div className="relative z-10 aspect-square w-[72%] shadow-2xl">
                <Sleeve r={open} seed={hash(open.track + open.artist)} sizes="360px" />
              </div>
            </div>
            <div className="relative z-10">
              {open.is_current && <p className="kicker text-bordeaux">● {dict.vinyls.onTurntable}</p>}
              <h3 className="display display-m mt-3 pr-16">{open.track}</h3>
              <p className="serif mt-3 text-2xl italic text-muted">{open.artist}{open.genre && <span className="kicker ml-3 not-italic">{open.genre}</span>}</p>
              <Keywords words={open.keywords} className="mt-8 border-y border-ink/15 py-4" />
              {open.link && <a href={open.link} target="_blank" rel="noopener noreferrer" className="kicker ulink mt-8 inline-block">{dict.vinyls.listen} ↗</a>}
            </div>
          </div>
        )}
      </LifeDialog>
    </section>
  );
}
