"use client";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

/**
 * Le pivot narratif entre les deux parties du site : « Pro » se dissout, « Person » apparaît,
 * puis la citation traverse l'écran (les deux mots se modifient dans l'admin)
 * et les facettes de la personnalité se révèlent.
 */
export default function HumanTransition({ quote, words, kicker, from, to }: { quote: string; words: string[]; kicker: string; from: string; to: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const dataOpacity = useTransform(p, [0.05, 0.3], [1, 0]);
  const dataBlur = useTransform(p, [0.05, 0.3], ["blur(0px)", "blur(14px)"]);
  const dataScale = useTransform(p, [0.05, 0.3], [1, 1.15]);
  const lifeOpacity = useTransform(p, [0.25, 0.45], [0, 1]);
  const lifeY = useTransform(p, [0.25, 0.45], ["20%", "0%"]);
  const quoteX = useTransform(p, [0.35, 0.95], ["60%", "-60%"]);
  const quoteOpacity = useTransform(p, [0.35, 0.45, 0.9, 1], [0, 1, 1, 0.6]);
  const bg = useTransform(p, [0, 0.3], ["#f4eee3", "#4e121b"]);
  const fg = useTransform(p, [0, 0.3], ["#1d1a17", "#f4eee3"]);

  return (
    <motion.section ref={ref} id="person" style={{ backgroundColor: bg, color: fg }} className="relative h-[240vh]" aria-label={quote}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <p className="kicker container-x absolute top-24 opacity-70">{kicker}</p>

        <div className="relative grid place-items-center">
          <motion.p aria-hidden style={{ opacity: dataOpacity, filter: dataBlur, scale: dataScale }} className="display display-xxl absolute">
            {from}
          </motion.p>
          <motion.p aria-hidden style={{ opacity: lifeOpacity, y: lifeY }} className="display display-xxl italic text-brass">
            {to}
          </motion.p>
        </div>

        <motion.p style={{ x: quoteX, opacity: quoteOpacity }} className="display display-l mt-6 whitespace-nowrap">
          {quote}
        </motion.p>

        <ul className="container-x mt-10 flex flex-wrap gap-x-8 gap-y-2" aria-label={words.join(", ")}>
          {words.map((w, i) => <Facet key={w} word={w} i={i} n={words.length} p={p} />)}
        </ul>
      </div>
    </motion.section>
  );
}

function Facet({ word, i, n, p }: { word: string; i: number; n: number; p: ReturnType<typeof useScroll>["scrollYProgress"] }) {
  const start = 0.55 + (i / n) * 0.3;
  const opacity = useTransform(p, [start, start + 0.06], [0, 1]);
  const y = useTransform(p, [start, start + 0.06], [30, 0]);
  return (
    <motion.li aria-hidden style={{ opacity, y }} className="kicker text-sm">
      <span className="mr-2 text-brass">0{i + 1}</span>{word}
    </motion.li>
  );
}
