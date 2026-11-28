"use client";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useMemo, useRef, type ElementType } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

type Dir = "up" | "down" | "left" | "right" | "none";
const offset = (d: Dir, n = 40) =>
  ({ up: { y: n }, down: { y: -n }, left: { x: n }, right: { x: -n }, none: {} })[d];

export function Reveal({ children, className, delay = 0, from = "up", as = "div" }:
  { children: React.ReactNode; className?: string; delay?: number; from?: Dir; as?: ElementType }) {
  const M = useMemo(() => motion.create(as), [as]);
  return (
    <M className={className} initial={{ opacity: 0, ...offset(from) }} whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }} transition={{ duration: 1, ease, delay }}>
      {children}
    </M>
  );
}

/** Titre révélé mot par mot, chaque mot sort d'un masque. */
export function RevealWords({ text, className, delay = 0, as: Tag = "h2", id }:
  { text: string; className?: string; delay?: number; as?: ElementType; id?: string }) {
  const words = text.split(" ");
  return (
    <Tag id={id} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span className="inline-block" initial={{ y: "105%" }} whileInView={{ y: "0%" }}
            viewport={{ once: true, margin: "-8% 0px" }} transition={{ duration: 1, ease, delay: delay + i * 0.06 }}>
            {w}{i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/** Paragraphe dont les mots s'allument au fil du scroll. */
export function ScrollWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>
      ))}
    </p>
  );
}
function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return <motion.span aria-hidden style={{ opacity }} className="inline-block mr-[0.25em]">{children}</motion.span>;
}

/** Parallaxe verticale légère (transform uniquement, GPU). */
export function Parallax({ children, className, amount = 80 }: { children: React.ReactNode; className?: string; amount?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [amount, -amount]);
  return <motion.div ref={ref} style={{ y }} className={className}>{children}</motion.div>;
}
