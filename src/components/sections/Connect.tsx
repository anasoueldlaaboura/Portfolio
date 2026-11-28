"use client";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useRef } from "react";
import { RevealWords } from "@/components/motion/Reveal";

/** CTA LinkedIn avec bouton magnétique. */
export default function Connect({ linkedin, labels }: { linkedin?: string | null; labels: { kicker: string; title: string; cta: string; soon: string; open: string } }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 200, damping: 15 });
  const y = useSpring(useMotionValue(0), { stiffness: 200, damping: 15 });
  const onMove = (e: React.PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    x.set((e.clientX - (r.left + r.width / 2)) * 0.3);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.3);
  };
  return (
    <section className="section container-x relative overflow-hidden text-center" aria-labelledby="connect-title">
      <p className="kicker text-bordeaux">{labels.kicker}</p>
      <RevealWords id="connect-title" as="h2" text={labels.title} className="display display-xxl mt-6 leading-[.8]" />
      <div className="mt-14 flex justify-center">
        {linkedin ? (
          <motion.a ref={ref} href={linkedin} target="_blank" rel="noopener noreferrer" data-cursor={labels.open}
            onPointerMove={onMove} onPointerLeave={() => { x.set(0); y.set(0); }} style={{ x, y }}
            className="grid h-44 w-44 place-items-center rounded-full bg-bordeaux text-ivory transition-colors hover:bg-ink md:h-56 md:w-56">
            <span className="kicker px-6">{labels.cta} ↗</span>
          </motion.a>
        ) : (
          <span className="kicker rounded-full border border-dashed border-ink/30 px-6 py-4 text-muted">[LINKEDIN URL] — {labels.soon}</span>
        )}
      </div>
    </section>
  );
}
