"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveEntity } from "@/app/admin/actions";
import { getEntity, type Field } from "@/lib/admin/schema";
import ImageField, { uploadImage, uploadMedia } from "./ImageField";
import LivePreview from "./LivePreview";
import countries from "@/content/countries.json";

type L = { fr?: string; en?: string };
type V = Record<string, unknown>;

const defaults: Record<Field["type"], unknown> = {
  text: "", textarea: "", slug: "", url: null, image: null, l10n: {}, l10n_long: {}, images: [], links: [], tags: [],
  number: null, select: undefined, boolean: false, date: null, languages: [], country: null, media: [], figures: [], practices: [],
};

export default function EntityForm({ entityKey, id, initial }: { entityKey: string; id: string | null; initial: V }) {
  const entity = getEntity(entityKey)!;
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [values, setValues] = useState<V>(() =>
    Object.fromEntries(entity.fields.map((f) => {
      // Pratiques : on réunit les colonnes FR et EN en lignes { fr, en }
      if (f.type === "practices") {
        const frs = (initial[f.name] as string[] | null) ?? [];
        const ens = (f.pair ? (initial[f.pair] as string[] | null) : null) ?? [];
        return [f.name, frs.map((x, i) => ({ fr: x, en: ens[i] ?? "" }))];
      }
      return [f.name, initial[f.name] ?? (f.type === "select" ? f.options?.[0]?.value : defaults[f.type])];
    })),
  );
  const set = (k: string, v: unknown) => setValues((s) => ({ ...s, [k]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const r = await saveEntity(entityKey, id, values);
      if (!r.ok) { setMsg({ ok: false, text: r.error }); return; }
      // Retour automatique : au menu pour une section, à la liste pour un élément
      router.push(entity.singleton ? `/admin?saved=${entityKey}` : `/admin/${entityKey}?saved=1`);
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="space-y-7">
      {entity.fields.map((f) => (
        <div key={f.name} className="rounded-lg border border-[#e3ddd3] bg-white p-5">
          <FieldInput field={f} value={values[f.name]} onChange={(v) => set(f.name, v)} folder={entityKey} />
          {f.help && <p className="mt-2 text-xs text-muted">{f.help}</p>}
        </div>
      ))}
      <div className="sticky bottom-0 -mx-2 flex items-center gap-4 border-t border-[#e3ddd3] bg-[#f7f5f1]/95 px-2 py-4 backdrop-blur">
        <button type="submit" disabled={pending} className="admin-btn">{pending ? "Enregistrement…" : "Enregistrer et revenir"}</button>
        <button type="button" onClick={() => router.back()} className="admin-btn admin-btn-ghost">Annuler</button>
        {msg && <p role="status" className={`text-sm ${msg.ok ? "text-olive" : "text-[#a3241f]"}`}>{msg.text}</p>}
      </div>
      </div>
      <aside className="lg:sticky lg:top-6 lg:self-start">
        <LivePreview entity={entity} values={values} />
      </aside>
    </form>
  );
}

function FieldInput({ field: f, value, onChange, folder }: { field: Field; value: unknown; onChange: (v: unknown) => void; folder: string }) {
  const id = `f-${f.name}`;
  const label = <label htmlFor={id} className="admin-label">{f.label}{f.required && " *"}</label>;

  switch (f.type) {
    case "text": case "slug": case "url":
      return <>{label}<input id={id} type={f.type === "url" ? "url" : "text"} className="admin-input" value={(value as string) ?? ""} required={f.required}
        onChange={(e) => onChange(f.type === "url" && !e.target.value ? null : f.type === "slug" ? e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") : e.target.value)} /></>;
    case "textarea":
      return <>{label}<textarea id={id} rows={4} className="admin-input" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} /></>;
    case "number":
      return <>{label}<input id={id} type="number" step="any" min={f.min} max={f.max} className="admin-input max-w-48" value={value == null ? "" : String(value)}
        onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} /></>;
    case "date":
      return <>{label}<input id={id} type="date" className="admin-input max-w-56" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value || null)} /></>;
    case "boolean":
      return <label className="flex items-center gap-3 font-medium"><input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4" />{f.label}</label>;
    case "country":
      return <>{label}<select id={id} className="admin-input max-w-sm" value={(value as string) ?? ""} required={f.required}
        onChange={(e) => onChange(e.target.value || null)}>
        <option value="">— Choisir un pays —</option>
        {countries.map((c) => <option key={c.code} value={c.code}>{c.fr}</option>)}</select></>;
    case "select":
      return <>{label}<select id={id} className="admin-input max-w-xs" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)}>
        {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></>;
    case "l10n": case "l10n_long": {
      const v = (value as L) ?? {};
      const long = f.type === "l10n_long";
      return (
        <fieldset>
          <legend className="admin-label">{f.label}{f.required && " *"}</legend>
          <div className="grid gap-3 md:grid-cols-2">
            {(["fr", "en"] as const).map((lang) => (
              <div key={lang}>
                <label htmlFor={`${id}-${lang}`} className="mb-1 block text-xs font-bold text-bordeaux">{lang.toUpperCase()}</label>
                {long
                  ? <textarea id={`${id}-${lang}`} rows={6} className="admin-input" value={v[lang] ?? ""} onChange={(e) => onChange({ ...v, [lang]: e.target.value })} />
                  : <input id={`${id}-${lang}`} className="admin-input" value={v[lang] ?? ""} onChange={(e) => onChange({ ...v, [lang]: e.target.value })} />}
              </div>
            ))}
          </div>
        </fieldset>
      );
    }
    case "tags":
      return <TagsInput id={id} label={label} value={(value as string[]) ?? []} onChange={onChange} />;
    case "practices": {
      const arr = (value as { fr: string; en: string }[]) ?? [];
      const upd = (i: number, patch: Partial<{ fr: string; en: string }>) => onChange(arr.map((x, j) => (j === i ? { ...x, ...patch } : x)));
      const move = (i: number, d: -1 | 1) => {
        const next = [...arr];
        [next[i], next[i + d]] = [next[i + d], next[i]];
        onChange(next);
      };
      return (
        <fieldset>
          <legend className="admin-label">{f.label} <span className="font-normal text-muted">({arr.length})</span></legend>
          {arr.length > 0 && (
            <div className="mb-1 grid grid-cols-[2rem_1fr_1fr_auto] gap-2 px-1 text-xs uppercase tracking-wider text-muted">
              <span>N°</span><span>Français</span><span>English</span><span className="w-[6.5rem]" />
            </div>
          )}
          {arr.map((p, i) => (
            <div key={i} className="mb-2 grid grid-cols-[2rem_1fr_1fr_auto] items-center gap-2">
              <span className="text-center text-sm text-muted">{String(i + 1).padStart(2, "0")}</span>
              <input aria-label={`Pratique ${i + 1} en français`} placeholder="Nom en français" className="admin-input" value={p.fr} onChange={(e) => upd(i, { fr: e.target.value })} />
              <input aria-label={`Pratique ${i + 1} en anglais`} placeholder="Name in English" className="admin-input" value={p.en} onChange={(e) => upd(i, { en: e.target.value })} />
              <span className="flex w-[6.5rem] justify-end gap-1">
                <button type="button" className="admin-btn admin-btn-ghost px-2" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Monter">▲</button>
                <button type="button" className="admin-btn admin-btn-ghost px-2" onClick={() => move(i, 1)} disabled={i === arr.length - 1} aria-label="Descendre">▼</button>
                <button type="button" className="admin-btn admin-btn-danger px-2" onClick={() => onChange(arr.filter((_, j) => j !== i))} aria-label={`Supprimer la pratique ${i + 1}`}>✕</button>
              </span>
            </div>
          ))}
          <button type="button" className="admin-btn admin-btn-ghost mt-1" onClick={() => onChange([...arr, { fr: "", en: "" }])}>+ Ajouter une pratique</button>
        </fieldset>
      );
    }
    case "figures": {
      const arr = (value as { value: string; label: L }[]) ?? [];
      const upd = (i: number, patch: Partial<{ value: string; label: L }>) => onChange(arr.map((x, j) => (j === i ? { ...x, ...patch } : x)));
      return (
        <fieldset>
          <legend className="admin-label">{f.label}</legend>
          {arr.map((fig, i) => (
            <div key={i} className="mb-2 flex gap-2">
              <input aria-label="Chiffre" placeholder="13ᵉ" className="admin-input max-w-24 text-center font-semibold" value={fig.value} onChange={(e) => upd(i, { value: e.target.value })} />
              <input aria-label="Légende FR" placeholder="Légende FR" className="admin-input" value={fig.label?.fr ?? ""} onChange={(e) => upd(i, { label: { ...fig.label, fr: e.target.value } })} />
              <input aria-label="Légende EN" placeholder="Legend EN" className="admin-input" value={fig.label?.en ?? ""} onChange={(e) => upd(i, { label: { ...fig.label, en: e.target.value } })} />
              <button type="button" className="admin-btn admin-btn-danger" onClick={() => onChange(arr.filter((_, j) => j !== i))}>✕</button>
            </div>
          ))}
          <button type="button" className="admin-btn admin-btn-ghost" onClick={() => onChange([...arr, { value: "", label: {} }])}>+ Chiffre</button>
        </fieldset>
      );
    }
    case "media": {
      const arr = (value as { url: string; type: "image" | "video" }[]) ?? [];
      return <MediaInput label={f.label} value={arr} onChange={onChange} folder={folder} />;
    }
    case "image":
      return <>{label}<ImageField id={id} value={(value as string) ?? null} onChange={onChange} folder={folder} /></>;
    case "images": {
      const arr = (value as { url: string; alt?: L }[]) ?? [];
      return (
        <fieldset>
          <legend className="admin-label">{f.label}</legend>
          <ul className="grid gap-3 sm:grid-cols-2">
            {arr.map((img, i) => (
              <li key={img.url} className="flex gap-3 rounded-md border border-[#ebe6de] p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt="" className="h-20 w-20 rounded object-cover" />
                <div className="flex-1 space-y-1">
                  <input aria-label="Alt FR" placeholder="Alt FR" className="admin-input text-xs" value={img.alt?.fr ?? ""} onChange={(e) => onChange(arr.map((x, j) => (j === i ? { ...x, alt: { ...x.alt, fr: e.target.value } } : x)))} />
                  <input aria-label="Alt EN" placeholder="Alt EN" className="admin-input text-xs" value={img.alt?.en ?? ""} onChange={(e) => onChange(arr.map((x, j) => (j === i ? { ...x, alt: { ...x.alt, en: e.target.value } } : x)))} />
                  <button type="button" className="text-xs text-[#a3241f] hover:underline" onClick={() => onChange(arr.filter((_, j) => j !== i))}>Retirer</button>
                </div>
              </li>
            ))}
          </ul>
          <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="mt-3 block text-sm" aria-label={`Ajouter — ${f.label}`}
            onChange={async (e) => {
              const files = Array.from(e.target.files ?? []);
              const urls: { url: string; alt: L }[] = [];
              for (const file of files) {
                try { urls.push({ url: await uploadImage(file, folder), alt: {} }); } catch (err) { alert((err as Error).message); }
              }
              onChange([...arr, ...urls]);
              e.target.value = "";
            }} />
        </fieldset>
      );
    }
    case "links": {
      const arr = (value as { label: string; url: string }[]) ?? [];
      return (
        <fieldset>
          <legend className="admin-label">{f.label}</legend>
          {arr.map((l, i) => (
            <div key={i} className="mb-2 flex gap-2">
              <input aria-label="Libellé" placeholder="Libellé" className="admin-input" value={l.label} onChange={(e) => onChange(arr.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
              <input aria-label="URL" placeholder="https://…" className="admin-input" value={l.url} onChange={(e) => onChange(arr.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} />
              <button type="button" className="admin-btn admin-btn-danger" onClick={() => onChange(arr.filter((_, j) => j !== i))}>✕</button>
            </div>
          ))}
          <button type="button" className="admin-btn admin-btn-ghost" onClick={() => onChange([...arr, { label: "", url: "" }])}>+ Lien</button>
        </fieldset>
      );
    }
    case "languages": {
      const arr = (value as { name: L; level: string; hello?: string }[]) ?? [];
      return (
        <fieldset>
          <legend className="admin-label">{f.label}</legend>
          {arr.map((l, i) => (
            <div key={i} className="mb-2 flex gap-2">
              <input aria-label="Nom FR" placeholder="Français" className="admin-input" value={l.name.fr ?? ""} onChange={(e) => onChange(arr.map((x, j) => (j === i ? { ...x, name: { ...x.name, fr: e.target.value } } : x)))} />
              <input aria-label="Nom EN" placeholder="French" className="admin-input" value={l.name.en ?? ""} onChange={(e) => onChange(arr.map((x, j) => (j === i ? { ...x, name: { ...x.name, en: e.target.value } } : x)))} />
              <input aria-label="Niveau" placeholder="C1" className="admin-input max-w-20" value={l.level} onChange={(e) => onChange(arr.map((x, j) => (j === i ? { ...x, level: e.target.value } : x)))} />
              <input aria-label="Salutation" placeholder="Bonjour" title="Mot affiché en grand (ex. Ciao, Hola)" className="admin-input max-w-32" value={l.hello ?? ""} onChange={(e) => onChange(arr.map((x, j) => (j === i ? { ...x, hello: e.target.value } : x)))} />
              <button type="button" className="admin-btn admin-btn-danger" onClick={() => onChange(arr.filter((_, j) => j !== i))}>✕</button>
            </div>
          ))}
          <p className="mb-2 text-xs text-muted">Nom FR · Nom EN · Niveau (A1→C2 ou « Natif ») · Salutation affichée en grand</p>
          <button type="button" className="admin-btn admin-btn-ghost" onClick={() => onChange([...arr, { name: {}, level: "", hello: "" }])}>+ Langue</button>
        </fieldset>
      );
    }
  }
}

/** Mots-clés : saisie libre, séparés par des virgules (aperçu mis à jour en direct). */
function TagsInput({ id, label, value, onChange }: { id: string; label: React.ReactNode; value: string[]; onChange: (v: unknown) => void }) {
  const [raw, setRaw] = useState(value.join(", "));
  return (
    <>
      {label}
      <input id={id} className="admin-input" value={raw} placeholder="ex. Coucher de soleil, Street food, Amis"
        onChange={(e) => { setRaw(e.target.value); onChange(e.target.value.split(",").map((t) => t.trim()).filter(Boolean)); }} />
      {value.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {value.map((t) => <li key={t} className="rounded-full bg-[#f1ede6] px-2.5 py-0.5 text-xs">{t}</li>)}
        </ul>
      )}
    </>
  );
}

/** Photos & vidéos : envoi multiple, réordonnables, suppression. */
function MediaInput({ label, value, onChange, folder }: { label: string; value: { url: string; type: "image" | "video" }[]; onChange: (v: unknown) => void; folder: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <fieldset>
      <legend className="admin-label">{label}</legend>
      {value.length > 0 && (
        <ul className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {value.map((m, i) => (
            <li key={m.url} className="group relative">
              {m.type === "video"
                ? <video src={m.url} muted className="aspect-square w-full rounded object-cover" />
                // eslint-disable-next-line @next/next/no-img-element
                : <img src={m.url} alt="" className="aspect-square w-full rounded object-cover" />}
              {i === 0 && <span className="absolute left-1 top-1 rounded bg-ink px-1.5 text-[0.6rem] font-bold text-white">COUVERTURE</span>}
              {m.type === "video" && <span className="absolute bottom-1 left-1 rounded bg-ink/80 px-1.5 text-[0.6rem] text-white">▶ vidéo</span>}
              <div className="absolute right-1 top-1 flex gap-1 opacity-0 transition group-hover:opacity-100">
                <button type="button" onClick={() => move(i, -1)} aria-label="Avancer" className="rounded bg-white/90 px-1 text-xs">◀</button>
                <button type="button" onClick={() => move(i, 1)} aria-label="Reculer" className="rounded bg-white/90 px-1 text-xs">▶</button>
                <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Retirer" className="rounded bg-white/90 px-1 text-xs text-[#a3241f]">✕</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime" disabled={busy}
        aria-label={`Ajouter — ${label}`} className="block text-sm"
        onChange={async (e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          setBusy(true); setError("");
          const added: { url: string; type: "image" | "video" }[] = [];
          for (const f of files) {
            try { added.push(await uploadMedia(f, folder)); } catch (err) { setError((err as Error).message); }
          }
          onChange([...value, ...added]);
          setBusy(false);
        }} />
      {busy && <p className="mt-1 text-sm text-muted">Envoi en cours…</p>}
      {error && <p role="alert" className="mt-1 text-sm text-[#a3241f]">{error}</p>}
    </fieldset>
  );
}
