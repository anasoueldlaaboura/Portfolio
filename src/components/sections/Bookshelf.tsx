"use client";
import { motion } from "motion/react";
import { useState } from "react";
import Keywords from "@/components/life/Keywords";
import LifeDialog from "@/components/life/LifeDialog";
import { RevealWords } from "@/components/motion/Reveal";
import Media from "@/components/site/Media";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Book } from "@/lib/types";

const SPINES = ["#6d1c28", "#4a2e22", "#5b6142", "#2c2723", "#a98c5b", "#7d5a44", "#3d4a3a"];
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Bibliothèque : titre, auteur, couverture, mots-clés. Clic sur un livre = fiche. */
export default function Bookshelf({ books, dict }: { books: Book[]; dict: Dictionary }) {
  const [open, setOpen] = useState<Book | null>(null);
  if (!books.length) return null;

  return (
    <section id="books" className="section container-x" aria-labelledby="books-title">
      <RevealWords id="books-title" as="h2" text={dict.books.title} className="display display-xl" />

      <div className="mt-14 overflow-x-auto pb-2">
        <ul className="flex min-w-max items-end gap-1.5 border-b-[6px] border-chocolate px-2 pt-10">
          {books.map((b, i) => {
            const h = hash(b.title + i);
            return (
              <li key={b.id}>
                <motion.button type="button" onClick={() => setOpen(b)} data-cursor={dict.cursor.open}
                  aria-label={`${b.title}${b.author ? ` — ${b.author}` : ""}`}
                  initial={{ y: 60, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }} whileHover={{ y: -18 }}
                  className="group relative flex items-center overflow-hidden px-1 py-4 text-ivory shadow-[inset_-3px_0_0_rgba(0,0,0,.18)]"
                  style={{ height: 220 + (h % 120), width: 40 + (h % 26), backgroundColor: SPINES[h % SPINES.length] }}>
                  {b.cover_url && (
                    <span className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                      <Media src={b.cover_url} alt="" sizes="80px" className="h-full w-full" />
                    </span>
                  )}
                  <span className="spine serif mx-auto max-h-full overflow-hidden text-ellipsis whitespace-nowrap text-base">{b.title}</span>
                </motion.button>
              </li>
            );
          })}
        </ul>
      </div>

      <LifeDialog open={!!open} onClose={() => setOpen(null)} label={open?.title ?? ""} closeLabel={dict.books.close}>
        {open && (
          <div className="grid gap-8 md:grid-cols-5">
            <Media src={open.cover_url} alt={open.title} sizes="320px" className="aspect-[2/3] md:col-span-2" placeholder="[COVER]" />
            <div className="flex flex-col justify-center md:col-span-3">
              <h3 className="display display-m pr-20">{open.title}</h3>
              {open.author && <p className="serif mt-3 text-2xl italic text-muted">{open.author}</p>}
              <Keywords words={open.keywords} className="mt-10 border-y border-ink/15 py-4" />
            </div>
          </div>
        )}
      </LifeDialog>
    </section>
  );
}
