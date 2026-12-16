"use client";
import { useState } from "react";
import Keywords from "@/components/life/Keywords";
import type { Entity, Field, PreviewStyle } from "@/lib/admin/schema";

type L = { fr?: string; en?: string };

const defaultStyle = (f: Field): PreviewStyle => {
  if (f.preview) return f.preview;
  if (f.type === "l10n") return "title";
  if (f.type === "l10n_long") return "body";
  if (f.type === "text") return "title";
  return "none";
};

/** Aperçu en direct du rendu, avec la typographie et les couleurs du site public. */
export default function LivePreview({ entity, values }: { entity: Entity; values: Record<string, unknown> }) {
  const [lang, setLang] = useState<"fr" | "en">("fr");
  const text = (v: unknown) => (v && typeof v === "object" ? ((v as L)[lang] ?? "").trim() : String(v ?? "").trim());

  return (
    <div className="overflow-hidden rounded-lg border border-[#e3ddd3]">
      <div className="flex items-center justify-between border-b border-[#e3ddd3] bg-white px-4 py-2">
        <span className="text-xs font-semibold uppercase tracking-widest text-muted">Aperçu en direct</span>
        <div className="flex gap-1 text-xs font-bold" role="group" aria-label="Langue de l'aperçu">
          {(["fr", "en"] as const).map((l) => (
            <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l}
              className={`rounded px-2 py-1 ${lang === l ? "bg-ink text-white" : "text-muted hover:bg-[#f1ede6]"}`}>{l.toUpperCase()}</button>
          ))}
        </div>
      </div>

      <div className="max-h-[calc(100vh-8rem)] space-y-6 overflow-y-auto bg-ivory p-6 text-ink">
        {entity.fields.map((f) => {
          const v = values[f.name];

          if (f.type === "image" && v) {
            // eslint-disable-next-line @next/next/no-img-element
            return <img key={f.name} src={String(v)} alt="" className="aspect-[4/5] w-full object-cover" />;
          }
          if (f.type === "images" && Array.isArray(v) && v.length) {
            return (
              <div key={f.name} className="grid grid-cols-3 gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {(v as { url: string }[]).map((img) => <img key={img.url} src={img.url} alt="" className="aspect-square w-full object-cover" />)}
              </div>
            );
          }
          if (f.type === "figures" && Array.isArray(v) && v.length) {
            return (
              <dl key={f.name} className="grid grid-cols-2 gap-4">
                {(v as { value: string; label: L }[]).map((fig, i) => (
                  <div key={i} className="flex flex-col-reverse"><dt className="kicker mt-1 text-muted">{text(fig.label)}</dt><dd className="display text-5xl text-bordeaux">{fig.value}</dd></div>
                ))}
              </dl>
            );
          }
          if (f.type === "media" && Array.isArray(v) && v.length) {
            const items = v as { url: string; type: string }[];
            return (
              <div key={f.name} className="grid grid-cols-2 gap-2">
                {items.map((m, i) => m.type === "video"
                  ? <video key={m.url} src={m.url} muted loop autoPlay playsInline className={`${i === 0 ? "col-span-2 aspect-[16/10]" : "aspect-square"} w-full object-cover`} />
                  // eslint-disable-next-line @next/next/no-img-element
                  : <img key={m.url} src={m.url} alt="" className={`${i === 0 ? "col-span-2 aspect-[16/10]" : "aspect-square"} w-full object-cover`} />)}
              </div>
            );
          }
          if (f.type === "practices" && Array.isArray(v) && v.length) {
            // Aperçu de la pile déployée, dans la langue choisie
            return (
              <div key={f.name}>
                <div className="rounded-[3px] bg-bordeaux p-4 text-ivory">
                  <span className="kicker text-brass">{(v as unknown[]).length} {lang === "fr" ? "pratiques" : "practices"}</span>
                </div>
                <ol>
                  {(v as { fr: string; en: string }[]).map((p, i) => (
                    <li key={i} className="mt-1.5 flex justify-between rounded-[3px] border border-ink/15 bg-paper px-4 py-2.5">
                      <span className="serif text-xl">{(lang === "fr" ? p.fr : p.en) || <span className="text-muted">{lang === "fr" ? p.en : p.fr} (à traduire)</span>}</span>
                      <span className="kicker text-brass">{String(i + 1).padStart(2, "0")}</span>
                    </li>
                  ))}
                </ol>
              </div>
            );
          }
          if (f.name === "keywords" && Array.isArray(v) && v.length) {
            return <Keywords key={f.name} words={v as string[]} className="border-y border-ink/15 py-3" />;
          }
          if (f.type === "tags" && Array.isArray(v) && v.length) {
            return (
              <ul key={f.name} className="flex flex-wrap gap-2">
                {(v as string[]).map((t) => <li key={t} className="rounded-full border border-ink/25 px-3 py-1 text-xs">{t}</li>)}
              </ul>
            );
          }
          if (f.type === "languages" && Array.isArray(v) && v.length) {
            return (
              <ul key={f.name} className="grid grid-cols-2 gap-x-6">
                {(v as { name: L; level: string; hello?: string }[]).map((l, i) => (
                  <li key={i} className="border-b border-ink/10 py-2">
                    <span className="serif block text-3xl italic">{l.hello || text(l.name)}</span>
                    <span className="flex justify-between"><span className="serif text-lg">{text(l.name)}</span><span className="kicker text-bordeaux">{l.level}</span></span>
                  </li>
                ))}
              </ul>
            );
          }

          const style = defaultStyle(f);
          const t = text(v);
          if (style === "none" || !t || !["text", "l10n", "l10n_long"].includes(f.type)) return null;
          const showLabel = ["problem", "approach", "data", "solution", "impact", "context", "description", "comment", "about"].includes(f.name);

          return (
            <div key={f.name}>
              {showLabel && <p className="kicker mb-2 text-bordeaux">{f.label}</p>}
              {style === "display" && <p className="display text-4xl">{t}</p>}
              {style === "title" && <p className="serif text-3xl leading-tight">{t}</p>}
              {style === "lede" && <p className="lede italic">{t}</p>}
              {style === "kicker" && <p className="kicker text-muted">{t}</p>}
              {style === "quote" && <p className="serif border-l border-bordeaux pl-4 text-2xl italic leading-snug">{t}</p>}
              {style === "body" && t.split(/\n\s*\n/).map((p, i) => (
                <p key={i} className={`mb-3 leading-relaxed ${i === 0 && f.name === "about" ? "lede" : "text-[0.95rem] text-charcoal"}`}>{p}</p>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
