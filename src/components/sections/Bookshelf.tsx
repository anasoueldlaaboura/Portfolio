"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import Media from "@/components/site/Media";
import { RevealWords } from "@/components/motion/Reveal";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { tr } from "@/lib/l10n";
import type { Book } from "@/lib/types";

const SPINES = ["#6d1c28", "#4a2e22", "#5b6142", "#2c2723", "#a98c5b", "#7d5a44", "#3d4a3a"];
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

export default function Bookshelf({ books, locale, dict }: { books: Book[]; locale: Locale; dict: Dictionary }) {
  const [open, setOpen] = useState<Book | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) dialog.current?.showModal(); else dialog.current?.close();
  }, [open]);

  const ghosts = books.length === 0;
  const list: Book[] = ghosts
    ? Array.from({ length: 9 }, (_, i) => ({ id: `g${i}`, title: "[BOOK]", author: "", category: {}, status: "read", note: {}, comment: {}, sort: i }))
    : books;

  return (
    <section className="section container-x" aria-labelledby="books-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <RevealWords id="books-title" as="h2" text={dict.books.title} className="display display-xl" />
        <p className="kicker text-muted">{ghosts ? dict.books.empty : `${books.length} — ${dict.books.status.read}`}</p>
      </div>

      <div className="mt-14 overflow-x-auto pb-2">
        <ul className="flex min-w-max items-end gap-1.5 border-b-[6px] border-chocolate px-2 pt-10">
          {list.map((b, i) => {
            const h = hash(b.title + i);
            const height = 220 + (h % 120);
            const width = 38 + (h % 26);
            return (
              <li key={b.id}>
                <motion.button type="button" disabled={ghosts} onClick={() => setOpen(b)} data-cursor={dict.cursor.open}
                  aria-label={`${b.title}${b.author ? ` — ${b.author}` : ""}`}
                  initial={{ y: 60, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={ghosts ? undefined : { y: -18 }}
                  className="relative flex items-center justify-between overflow-hidden px-1 py-4 text-ivory shadow-[inset_-3px_0_0_rgba(0,0,0,.18)] disabled:opacity-40"
                  style={{ height, width, backgroundColor: ghosts ? "#d9ccb6" : SPINES[h % SPINES.length] }}>
                  {b.cover_url && <span className="absolute inset-0 opacity-0 transition-opacity duration-500 hover:opacity-100"><Media src={b.cover_url} alt="" sizes="60px" className="h-full w-full" /></span>}
                  <span className="spine serif mx-auto max-h-full overflow-hidden text-ellipsis whitespace-nowrap text-base">{b.title}</span>
                </motion.button>
              </li>
            );
          })}
        </ul>
      </div>

      <dialog ref={dialog} onClose={() => setOpen(null)} onClick={(e) => e.target === dialog.current && setOpen(null)}
        className="m-auto w-[min(92vw,900px)] bg-ivory p-0 text-ink backdrop:bg-ink/60 backdrop:backdrop-blur-sm">
        <AnimatePresence>
          {open && (
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="grid gap-8 p-6 md:grid-cols-5 md:p-10">
              <Media src={open.cover_url} alt={open.title} sizes="300px" className="aspect-[2/3] md:col-span-2" placeholder="[COVER]" />
              <div className="md:col-span-3">
                <p className="kicker text-bordeaux">{dict.books.status[open.status]}{tr(open.category, locale) && ` · ${tr(open.category, locale)}`}</p>
                <h3 className="display display-m mt-3">{open.title}</h3>
                <p className="serif mt-2 text-xl italic">{open.author}</p>
                {open.rating ? <p className="mt-4 text-brass" aria-label={`${open.rating}/5`}>{"★".repeat(open.rating)}<span className="text-ink/20">{"★".repeat(5 - open.rating)}</span></p> : null}
                {tr(open.note, locale) && <p className="lede mt-6">“{tr(open.note, locale)}”</p>}
                {tr(open.comment, locale) && <p className="mt-4 leading-relaxed text-charcoal">{tr(open.comment, locale)}</p>}
                {open.read_date && <p className="kicker mt-6 text-muted">{open.read_date}</p>}
                <button type="button" onClick={() => setOpen(null)} className="kicker ulink mt-8" autoFocus>{dict.books.close} ✕</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </dialog>
    </section>
  );
}
