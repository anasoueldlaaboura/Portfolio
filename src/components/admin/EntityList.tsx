"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteEntity, reorder, toggleFlag } from "@/app/admin/actions";

type Row = { id: string; published: boolean; current?: boolean; title: string; sub: string; thumb: string | null };

export default function EntityList({ entityKey, rows: initial, empty, hasCurrent, single }: { entityKey: string; rows: Row[]; empty: string; hasCurrent?: boolean; single?: boolean }) {
  const [rows, setRows] = useState(initial);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) setError(r.error ?? "Erreur"); else { setError(""); router.refresh(); }
    });

  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= rows.length) return;
    const next = [...rows];
    [next[i], next[j]] = [next[j], next[i]];
    setRows(next);
    run(() => reorder(entityKey, next.map((r) => r.id)));
  };

  if (!rows.length) return <p className="mt-10 rounded-lg border border-dashed border-[#d8d2c8] p-10 text-center text-muted">{empty}</p>;

  return (
    <>
      {error && <p role="alert" className="mt-6 rounded-md bg-red-50 p-3 text-sm text-[#a3241f]">{error}</p>}
      <ul className={`mt-8 divide-y divide-[#ebe6de] rounded-lg border border-[#e3ddd3] bg-white ${pending ? "opacity-70" : ""}`}>
        {rows.map((r, i) => (
          <li key={r.id} className="flex items-center gap-4 p-3">
            <div className="flex flex-col">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Monter" className="px-1 text-muted hover:text-ink disabled:opacity-20">▲</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label="Descendre" className="px-1 text-muted hover:text-ink disabled:opacity-20">▼</button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {r.thumb ? <img src={r.thumb} alt="" className="h-12 w-12 rounded object-cover" /> : <div className="h-12 w-12 rounded bg-[#f1ede6]" />}
            <Link href={`/admin/${entityKey}/${r.id}`} className="min-w-0 flex-1">
              <p className="truncate font-medium">{r.title || "(sans titre)"}</p>
              {r.sub && <p className="truncate text-sm text-muted">{r.sub}</p>}
            </Link>
            {hasCurrent && (
              <button type="button" aria-pressed={!!r.current} title="Afficher dans le bandeau « Currently »"
                onClick={() => {
                  const v = !r.current;
                  setRows(rows.map((x) => (x.id === r.id ? { ...x, current: v } : single && v ? { ...x, current: false } : x)));
                  run(() => toggleFlag(entityKey, r.id, "is_current", v));
                }}
                className={`whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold transition ${r.current ? "border-bordeaux bg-bordeaux text-white" : "border-[#d8d2c8] text-muted hover:border-bordeaux hover:text-bordeaux"}`}>
                {r.current ? "● En ce moment" : "○ En ce moment"}
              </button>
            )}
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={r.published}
                onChange={(e) => {
                  const v = e.target.checked;
                  setRows(rows.map((x) => (x.id === r.id ? { ...x, published: v } : x)));
                  run(() => toggleFlag(entityKey, r.id, "published", v));
                }} />
              Visible
            </label>
            <Link href={`/admin/${entityKey}/${r.id}`} className="admin-btn admin-btn-ghost">Modifier</Link>
            <button type="button" className="admin-btn admin-btn-danger"
              onClick={() => {
                if (!confirm(`Supprimer « ${r.title} » ? Cette action est définitive.`)) return;
                setRows(rows.filter((x) => x.id !== r.id));
                run(() => deleteEntity(entityKey, r.id));
              }}>
              Supprimer
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
