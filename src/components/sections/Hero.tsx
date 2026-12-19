"use client";
import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import Media from "@/components/site/Media";

const ease = [0.22, 1, 0.36, 1] as const;

type Props = {
  name: string; tagline: string; headline: string; domain: string; location?: string | null;
  /** Auteur de la citation affichée sous le prénom */
  quoteAuthor?: string;
  /** Guillemets selon la langue : « … » en FR, “…” en EN */
  locale?: "fr" | "en";
  portrait?: string | null; portraitAlt: string; labels: { scroll: string; basedIn: string; available: string };
  /** Infos pratiques (Permis B, nationalité…) */
  facts?: string[];
  /** Email et téléphone encodés côté serveur : décodés seulement dans le navigateur (anti-robots). */
  contact?: { email?: string; phone?: string };
};

const decode = (v?: string) => {
  if (!v) return "";
  try { return decodeURIComponent(escape(atob(v.split("").reverse().join("")))); } catch { return ""; }
};

export default function Hero({ name, tagline, headline, quoteAuthor = "", locale = "fr", domain, location, portrait, portraitAlt, labels, facts = [], contact }: Props) {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  useEffect(() => { setEmail(decode(contact?.email)); setPhone(decode(contact?.phone)); }, [contact?.email, contact?.phone]);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const nameY = useTransform(scrollYProgress, [0, 1], ["0%", "-35%"]);
  const nameScale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  const parts = tagline.split(/\s*×\s*/);

  return (
    <section ref={ref} className="relative min-h-[100svh] overflow-hidden pt-[var(--nav-h)]" aria-label={name}>
      {/* Bandeau supérieur */}
      <motion.div style={{ opacity: fade }} className="container-x relative z-20 flex items-start justify-between pt-6 kicker text-muted">
        <motion.span initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 1, ease }}>{domain}</motion.span>
      </motion.div>

      {/* Portrait éditorial */}
      <motion.div style={{ y: imgY }} className="absolute right-[6vw] top-[17svh] z-10 w-[44vw] max-w-[440px] md:right-[14vw] md:w-[28vw]">
        <motion.div initial={{ clipPath: "inset(100% 0 0 0)" }} animate={{ clipPath: "inset(0% 0 0 0)" }} transition={{ duration: 1.6, ease, delay: 0.5 }}>
          <Media src={portrait} alt={portraitAlt} priority sizes="(min-width: 768px) 28vw, 46vw" className="aspect-[3/4] duotone" placeholder="[PORTRAIT — ADMIN › PROFILE]" />
        </motion.div>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6, duration: 1 }} className="mt-3 kicker text-muted">
          Nº 01 — {new Date().getFullYear()}
        </motion.p>
      </motion.div>

      {/* Nom géant */}
      <motion.h1 style={{ y: nameY, scale: nameScale }} className="display display-xxl container-x relative z-20 mt-[30svh] origin-left select-none md:mt-[10svh]" aria-label={name}>
        {name.split("").map((c, i) => (
          <span key={i} className="inline-block overflow-hidden align-bottom" aria-hidden>
            <motion.span className="inline-block" initial={{ y: "100%" }} animate={{ y: "0%" }} transition={{ duration: 1.4, ease, delay: 0.15 + i * 0.08 }}>
              {c}
            </motion.span>
          </span>
        ))}
        <motion.span aria-hidden className="text-bordeaux" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>.</motion.span>
      </motion.h1>

      {/* Sous le prénom : la citation (si elle est remplie), sinon les mots de la tagline */}
      <motion.div style={{ opacity: fade }} className="container-x relative z-20 mt-6 max-w-[60vw] max-md:max-w-none md:mt-4">
        {headline.trim() ? (
          <motion.figure initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3, duration: 1, ease }}>
            <blockquote className="serif max-w-2xl text-2xl italic leading-snug md:text-[2rem]">
              <span className="text-brass" aria-hidden>{locale === "fr" ? "« " : "“"}</span>{headline.trim().replace(/^[«"“\s]+|[»"”\s]+$/g, "")}<span className="text-brass" aria-hidden>{locale === "fr" ? " »" : "”"}</span>
            </blockquote>
            {quoteAuthor.trim() && (
              <motion.figcaption className="kicker mt-5 flex items-center gap-3 text-muted"
                initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.8, duration: 0.9, ease }}>
                <span aria-hidden className="h-px w-10 bg-brass" />
                {quoteAuthor}
              </motion.figcaption>
            )}
          </motion.figure>
        ) : (
          <p className="kicker flex flex-wrap items-center gap-x-4 gap-y-2 text-sm md:text-base" aria-label={tagline}>
            {parts.map((p, i) => (
              <motion.span key={i} className="inline-flex items-center gap-4" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.2 + i * 0.15, duration: 0.9, ease }}>
                {i > 0 && <span className="serif text-2xl normal-case text-brass" aria-hidden>×</span>}
                <span aria-hidden>{p}</span>
              </motion.span>
            ))}
          </p>
        )}
      </motion.div>

      {/* Pied du hero */}
      <motion.div style={{ opacity: fade }} className="container-x absolute inset-x-0 bottom-6 z-20 flex items-end justify-between kicker text-muted">
        <p className="flex max-w-[75%] flex-col gap-y-1 md:flex-row md:flex-wrap md:items-center md:gap-x-3">
          {[
            location && <span key="loc">{labels.basedIn} {location}</span>,
            ...facts.map((f) => <span key={f}>{f}</span>),
            email && <a key="mail" href={`mailto:${email}`} className="ulink normal-case tracking-[0.08em] text-ink">{email}</a>,
            phone && <a key="tel" href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="ulink text-ink">{phone}</a>,
          ].filter(Boolean).map((el, i) => (
            <span key={i} className="inline-flex items-center gap-3">
              {i > 0 && <span aria-hidden className="hidden text-brass md:inline">·</span>}
              {el}
            </span>
          ))}
        </p>
        <span className="flex items-center gap-3">
          {labels.scroll}
          <span className="relative block h-10 w-px overflow-hidden bg-ink/15">
            <motion.span className="absolute inset-x-0 top-0 h-1/2 bg-bordeaux" animate={{ y: ["-100%", "200%"] }} transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }} />
          </span>
        </span>
      </motion.div>
    </section>
  );
}
