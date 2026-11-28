"use client";
import { useMemo, useState, useTransition } from "react";
import { saveUiTexts } from "@/app/admin/actions";

type Row = { key: string; group: string; defaults: { fr: string; en: string } };
type Vals = Record<string, { fr?: string; en?: string }>;

export default function UiTextsEditor({ rows, groups, initial, single }: { rows: Row[]; groups: Record<string, string>; initial: Vals; single?: boolean }) {
  const [vals, setVals] = useState<Vals>(initial);
  const [dirty, setDirty] = useState<Set<string>>(new Set());
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const filtered = useMemo(() => {
    const s = q.toLowerCase();
    return rows.filter((r) => !s || [r.key, r.defaults.fr, r.defaults.en, vals[r.key]?.fr, vals[r.key]?.en].some((x) => x?.toLowerCase().includes(s)));
  }, [q, rows, vals]);
  const byGroup = single
    ? [["", filtered] as const]
    : Object.keys(groups).map((g) => [g, filtered.filter((r) => r.group === g)] as const).filter(([, r]) => r.length);

  const set = (key: string, lang: "fr" | "en", v: string) => {
    setVals((s) => ({ ...s, [key]: { ...s[key], [lang]: v } }));
    setDirty((d) => new Set(d).add(key));
    setMsg(null);
  };

  const save = () =>
    start(async () => {
      const payload = Object.fromEntries([...dirty].map((k) => [k, vals[k] ?? {}]));
      const r = await saveUiTexts(payload);
      if (r.ok) { setDirty(new Set()); setMsg({ ok: true, text: "Enregistré ✓ — en ligne d'ici une minute" }); }
      else setMsg({ ok: false, text: r.error });
    });

  return (
    <div className={single ? "mt-4" : "mt-8"}>
      {!single && <input type="search" placeholder="Rechercher un texte…" value={q} onChange={(e) => setQ(e.target.value)} className="admin-input max-w-md" aria-label="Rechercher" />}
      <div className={single ? "space-y-4" : "mt-8 space-y-10"}>
        {byGroup.map(([g, list]) => (
          <section key={g}>
            {g && <h2 className="text-lg font-semibold">{groups[g]}</h2>}
            <ul className="mt-3 divide-y divide-[#ebe6de] rounded-lg border border-[#e3ddd3] bg-white">
              {list.map((r) => {
                const v = vals[r.key] ?? {};
                return (
                  <li key={r.key} className="grid gap-3 p-4 md:grid-cols-[1fr_1fr_1fr]">
                    {(["fr", "en"] as const).map((lang) => (
                      <div key={lang}>
                        <label htmlFor={`${r.key}-${lang}`} className="mb-1 block text-xs font-bold text-bordeaux">{lang.toUpperCase()}</label>
                        <input id={`${r.key}-${lang}`} className="admin-input" value={v[lang] ?? ""} placeholder={r.defaults[lang]}
                          onChange={(e) => set(r.key, lang, e.target.value)} />
                      </div>
                    ))}
                    {/* Aperçu en direct, typo du site */}
                    <div className="rounded-md bg-ivory px-4 py-2" aria-label="Aperçu">
                      <p className="text-[0.65rem] uppercase tracking-widest text-muted">Aperçu</p>
                      <p className="serif text-2xl leading-tight">{v.fr?.trim() || r.defaults.fr}</p>
                      <p className="serif text-lg italic leading-tight text-muted">{v.en?.trim() || r.defaults.en}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <div className={`${single ? "" : "sticky bottom-0"} mt-6 flex items-center gap-4 border-t border-[#e3ddd3] bg-[#f7f5f1]/95 py-4 backdrop-blur`}>
        <button type="button" onClick={save} disabled={pending || dirty.size === 0} className="admin-btn">
          {pending ? "Enregistrement…" : `Enregistrer${dirty.size ? ` (${dirty.size})` : ""}`}
        </button>
        {msg && <p role="status" className={`text-sm ${msg.ok ? "text-olive" : "text-[#a3241f]"}`}>{msg.text}</p>}
      </div>
    </div>
  );
}
