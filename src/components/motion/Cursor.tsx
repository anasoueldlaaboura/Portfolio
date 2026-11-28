"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Curseur discret : point + anneau.
 * - liens/boutons : l'anneau grossit
 * - [data-cursor="Voir"] : l'anneau devient une pastille avec le libellé
 * - [data-cursor-link] : anneau agrandi sans libellé (ex. pays de la carte, pour ne pas masquer le contenu)
 * Désactivé sur écrans tactiles et en mouvement réduit.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [state, setState] = useState<"idle" | "link" | "label">("idle");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    setEnabled(true);
    document.documentElement.classList.add("has-cursor");

    let x = -100, y = -100, rx = -100, ry = -100, raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    const tick = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    const over = (e: Event) => {
      const el = (e.target as Element).closest<HTMLElement>("[data-cursor], [data-cursor-link], a, button, [role='button'], label, select");
      if (!el) { setState("idle"); setLabel(""); return; }
      const l = el.dataset.cursor;
      if (l) { setState("label"); setLabel(l); } else { setState("link"); setLabel(""); }
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  if (!enabled) return null;
  return (
    <>
      <div ref={ring} className="cursor-ring" data-state={state} aria-hidden><span>{label}</span></div>
      <div ref={dot} className="cursor-dot" aria-hidden />
    </>
  );
}
