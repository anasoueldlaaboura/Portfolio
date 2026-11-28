"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { saveSections } from "@/app/admin/actions";
import type { MenuGroup } from "@/lib/admin/menu";
import { getEntity } from "@/lib/admin/schema";

export default function AdminMenu({ menu, counts, sections, saved }: { menu: MenuGroup[]; counts: Record<string, number>; sections: Record<string, boolean>; saved?: string }) {
  const [map, setMap] = useState(sections);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  let n = 0;

  const toggle = (key: string) => {
    const prev = map;
    const next = { ...map, [key]: map[key] === false };
    setMap(next);
    start(async () => {
      const r = await saveSections(next);
      if (!r.ok) { setError(r.error); setMap(prev); } else setError("");
    });
  };

  const savedLabel = saved && getEntity(saved)?.label;

  return (
    <div className="mt-10 space-y-12">
      {savedLabel && <p role="status" className="rounded-md bg-olive/10 px-4 py-3 text-sm text-olive">✓ « {savedLabel} » enregistré — visible sur le site d&apos;ici une minute.</p>}
      {error && <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-sm text-[#a3241f]">{error}</p>}

      {menu.map((g) => (
        <section key={g.title}>
          <h2 className="kicker text-bordeaux">{g.title}</h2>
          <ul className="mt-3 divide-y divide-ink/10 border-y border-ink/10">
            {g.items.map((item) => {
              n += 1;
              const on = item.section ? map[item.section] !== false : true;
              const count = counts[item.entity];
              return (
                <li key={item.entity} className="flex items-center gap-4 py-1">
                  <Link href={`/admin/${item.entity}`} className={`group flex min-w-0 flex-1 items-center gap-5 rounded-md px-2 py-4 transition hover:bg-paper ${on ? "" : "opacity-45"}`}>
                    <span className="kicker w-6 shrink-0 text-muted">{String(n).padStart(2, "0")}</span>
                    <span className="min-w-0 flex-1">
                      <span className="serif block text-2xl leading-tight group-hover:text-bordeaux">{item.label}</span>
                      <span className="block truncate text-sm text-muted">{item.desc}</span>
                    </span>
                    {count !== undefined && <span className="shrink-0 text-sm text-muted">{count} élément{count > 1 ? "s" : ""}</span>}
                    <span aria-hidden className="shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-bordeaux">→</span>
                  </Link>
                  {item.section ? (
                    <button type="button" role="switch" aria-checked={on} aria-label={`Afficher « ${item.label} » sur le site`} disabled={pending}
                      title={on ? "Affichée sur le site" : "Masquée sur le site"} onClick={() => toggle(item.section!)}
                      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? "bg-bordeaux" : "bg-[#d8d2c8]"}`}>
                      <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-6" : "left-1"}`} />
                    </button>
                  ) : (
                    <span className="w-12 shrink-0 text-center text-[0.55rem] uppercase tracking-wider text-muted">Fixe</span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <section>
        <h2 className="kicker text-bordeaux">Réglages</h2>
        <ul className="mt-3 divide-y divide-ink/10 border-y border-ink/10">
          {[
            { href: "/admin/seo", label: "Google & partage", desc: "Titre et description dans Google, image de partage, langue par défaut." },
            { href: "/admin/texts", label: "Tous les petits textes", desc: "Menu, boutons, page projet… tout ce qui n'est pas dans une section." },
          ].map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="group flex items-center gap-5 rounded-md px-2 py-4 transition hover:bg-paper">
                <span className="w-6" />
                <span className="min-w-0 flex-1">
                  <span className="serif block text-2xl group-hover:text-bordeaux">{l.label}</span>
                  <span className="block text-sm text-muted">{l.desc}</span>
                </span>
                <span aria-hidden className="text-muted group-hover:text-bordeaux">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
