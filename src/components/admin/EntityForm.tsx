"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveEntity } from "@/app/admin/actions";
import { getEntity, type Field } from "@/lib/admin/schema";
import ImageField, { uploadImage } from "./ImageField";
import LivePreview from "./LivePreview";

type L = { fr?: string; en?: string };
type V = Record<string, unknown>;

const defaults: Record<Field["type"], unknown> = {
  text: "", textarea: "", slug: "", url: null, image: null, l10n: {}, l10n_long: {}, images: [], links: [], tags: [],
  number: null, select: undefined, boolean: false, date: null, languages: [],
};

export default function EntityForm({ entityKey, id, initial }: { entityKey: string; id: string | null; initial: V }) {
  const entity = getEntity(entityKey)!;
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [values, setValues] = useState<V>(() =>
    Object.fromEntries(entity.fields.map((f) => [f.name, initial[f.name] ?? (f.type === "select" ? f.options?.[0]?.value : defaults[f.type])])),
  );
  const set = (k: string, v: unknown) => setValues((s) => ({ ...s, [k]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const r = await saveEntity(entityKey, id, values);
      if (!r.ok) { setMsg({ ok: false, text: r.error }); return; }
      setMsg({ ok: true, text: "Enregistré ✓" });
      if (!entity.singleton && !id && r.id) router.replace(`/admin/${entityKey}/${r.id}`);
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
        <button type="submit" disabled={pending} className="admin-btn">{pending ? "Enregistrement…" : "Enregistrer"}</button>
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
    case "tags": {
      const arr = (value as string[]) ?? [];
      return <>{label}<input id={id} className="admin-input" defaultValue={arr.join(", ")} placeholder="SQL, Power BI, Python"
        onBlur={(e) => onChange(e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} />
        <p className="mt-1 text-xs text-muted">Séparés par des virgules.</p></>;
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
      const arr = (value as { name: L; level: string }[]) ?? [];
      return (
        <fieldset>
          <legend className="admin-label">{f.label}</legend>
          {arr.map((l, i) => (
            <div key={i} className="mb-2 flex gap-2">
              <input aria-label="Nom FR" placeholder="Français" className="admin-input" value={l.name.fr ?? ""} onChange={(e) => onChange(arr.map((x, j) => (j === i ? { ...x, name: { ...x.name, fr: e.target.value } } : x)))} />
              <input aria-label="Nom EN" placeholder="French" className="admin-input" value={l.name.en ?? ""} onChange={(e) => onChange(arr.map((x, j) => (j === i ? { ...x, name: { ...x.name, en: e.target.value } } : x)))} />
              <input aria-label="Niveau" placeholder="C1" className="admin-input max-w-20" value={l.level} onChange={(e) => onChange(arr.map((x, j) => (j === i ? { ...x, level: e.target.value } : x)))} />
              <button type="button" className="admin-btn admin-btn-danger" onClick={() => onChange(arr.filter((_, j) => j !== i))}>✕</button>
            </div>
          ))}
          <button type="button" className="admin-btn admin-btn-ghost" onClick={() => onChange([...arr, { name: {}, level: "" }])}>+ Langue</button>
        </fieldset>
      );
    }
  }
}
