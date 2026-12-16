"use client";
import { animate, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Reveal, RevealWords } from "@/components/motion/Reveal";

type Reason = { id: string; title: string; proof: string };
type Figure = { value: string; label: string };

/** Chiffre qui défile de 0 à sa valeur quand il apparaît (« 13ᵉ » → 0…13 puis « ᵉ »). */
function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  // Un préfixe (+, ~, <…) et un suffixe (ᵉ, +, %…) sont gardés tels quels, seul le nombre s'anime
  const match = value.match(/^(\D*?)(\d+)(.*)$/);
  const prefix = match ? match[1] : "";
  const target = match ? Number(match[2]) : null;
  const suffix = match ? match[3] : "";
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView || target === null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(target); return; }
    const c = animate(0, target, { duration: 1.4, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, target]);

  return <span ref={ref} aria-label={value}>{target === null ? value : <><span aria-hidden>{prefix}{n}</span><span aria-hidden>{suffix}</span></>}</span>;
}

/**
 * « Pourquoi moi » : la section pensée pour un recruteur de graduate program.
 * Une bande de chiffres clés, puis 4 raisons de me recruter, chacune avec sa preuve.
 * Tout se modifie dans l'admin (Pourquoi moi + Chiffres clés).
 */
export default function WhyMe({ reasons, figures, labels }: { reasons: Reason[]; figures: Figure[]; labels: { kicker: string; title: string } }) {
  if (!reasons.length && !figures.length) return null;
  return (
    <section id="why-me" className="section container-x" aria-labelledby="why-title">
      <Reveal className="kicker text-bordeaux">{labels.kicker}</Reveal>
      <RevealWords id="why-title" as="h2" text={labels.title} className="display display-xl mt-4" />

      {/* Chiffres clés */}
      {figures.length > 0 && (
        <dl className="mt-14 grid grid-cols-2 gap-px bg-ink/15 md:grid-cols-4">
          {figures.map((f, i) => (
            <Reveal key={i} delay={i * 0.08} className="flex flex-col items-center justify-start bg-ivory px-3 py-8 text-center md:px-6 md:py-10">
              <dt className="kicker order-2 mt-3 text-muted">{f.label}</dt>
              <dd className="display order-1 text-6xl leading-none text-bordeaux md:text-7xl"><CountUp value={f.value} /></dd>
            </Reveal>
          ))}
        </dl>
      )}

      {/* Raisons + preuves */}
      {reasons.length > 0 && (
        <ol className="mt-16 grid gap-x-16 md:grid-cols-2">
          {reasons.map((r, i) => (
            <Reveal as="li" key={r.id} delay={(i % 2) * 0.1} className="group border-t border-ink/15 py-10">
              <div className="flex items-baseline gap-5">
                <span className="kicker text-brass">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="display display-m transition-colors duration-500 group-hover:text-bordeaux">{r.title}</h3>
                  {r.proof && <p className="mt-4 max-w-xl text-lg leading-relaxed text-charcoal">{r.proof}</p>}
                </div>
              </div>
            </Reveal>
          ))}
        </ol>
      )}
    </section>
  );
}
