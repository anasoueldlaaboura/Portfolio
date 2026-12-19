"use client";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";

/** Fenêtre de détail commune à toute la section LIFE (livres, centres d'intérêt…). */
export default function LifeDialog({ open, onClose, label, closeLabel, children }:
  { open: boolean; onClose: () => void; label: string; closeLabel: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
    if (!open && ref.current?.open) ref.current.close();
    // Pendant que la fenêtre est ouverte : la page derrière ne défile plus (défilement fluide arrêté + page bloquée),
    // c'est la fenêtre qui reçoit la molette / le doigt.
    if (!open) return;
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    const html = document.documentElement;
    const prev = html.style.overflow;
    lenis?.stop();
    html.style.overflow = "hidden";
    return () => { lenis?.start(); html.style.overflow = prev; };
  }, [open]);
  return (
    <dialog ref={ref} aria-label={label} data-lenis-prevent onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto max-h-[90vh] w-[min(94vw,980px)] overflow-y-auto overscroll-contain bg-ivory p-0 text-ink backdrop:bg-ink/60 backdrop:backdrop-blur-sm">
      {open && (
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="relative p-6 md:p-10">
          <button type="button" onClick={onClose} className="kicker ulink absolute right-6 top-6 z-10 md:right-10 md:top-10" autoFocus>{closeLabel} ✕</button>
          {children}
        </motion.div>
      )}
    </dialog>
  );
}
