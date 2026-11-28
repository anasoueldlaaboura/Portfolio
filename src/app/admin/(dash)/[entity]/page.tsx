import Link from "next/link";
import { notFound } from "next/navigation";
import EntityForm from "@/components/admin/EntityForm";
import EntityList from "@/components/admin/EntityList";
import UiTextsEditor from "@/components/admin/UiTextsEditor";
import { baseDictionaries, flattenDict } from "@/i18n/dictionaries";
import { findMenuItem } from "@/lib/admin/menu";
import { getEntity } from "@/lib/admin/schema";
import { getAdmin } from "@/lib/supabase/server";

export default async function EntityPage({ params, searchParams }: { params: Promise<{ entity: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { entity: key } = await params;
  const { saved } = await searchParams;
  const entity = getEntity(key);
  const admin = await getAdmin();
  if (!entity || !admin) notFound();
  const db = admin.supabase;
  const menu = findMenuItem(key);

  // Titres de la section (textes d'interface), modifiables ici
  let titles = null;
  if (menu?.uiKeys?.length) {
    const { data } = await db.from("ui_texts").select("key, value").in("key", menu.uiKeys);
    const fr = flattenDict(baseDictionaries.fr), en = flattenDict(baseDictionaries.en);
    titles = {
      rows: menu.uiKeys.map((k) => ({ key: k, group: k.split(".")[0], defaults: { fr: fr[k], en: en[k] } })),
      initial: Object.fromEntries((data ?? []).map((r) => [r.key as string, r.value as { fr?: string; en?: string }])),
    };
  }

  const header = (
    <>
      <Link href="/admin" className="kicker ulink text-muted">← Menu</Link>
      <h1 className="display mt-4 text-5xl md:text-6xl">{entity.label}</h1>
      {menu?.desc && <p className="mt-2 text-muted">{menu.desc}</p>}
      {saved && <p role="status" className="mt-6 rounded-md bg-olive/10 px-4 py-3 text-sm text-olive">✓ Enregistré — visible sur le site d&apos;ici une minute.</p>}
    </>
  );

  const titlesBlock = titles && (
    <details className="mt-8 rounded-lg border border-ink/10 bg-white/60 p-5">
      <summary className="cursor-pointer font-semibold">Titres de la section <span className="font-normal text-muted">— facultatif</span></summary>
      <UiTextsEditor rows={titles.rows} groups={{}} initial={titles.initial} single />
    </details>
  );

  if (entity.singleton) {
    const { data } = await db.from(entity.table).select("*").eq("id", 1).single();
    return (
      <>
        {header}
        {titlesBlock}
        <EntityForm entityKey={entity.key} id={null} initial={data ?? {}} />
      </>
    );
  }

  let query = db.from(entity.table).select("*");
  if (entity.filter) query = query.eq(entity.filter.column, entity.filter.value);
  const { data } = await query.order("sort").order("created_at");
  const rows = (data ?? []).map((r) => ({
    id: r.id as string, published: r.published as boolean, current: Boolean(r.is_current),
    title: entity.listTitle(r), sub: entity.listSub?.(r) ?? "",
    thumb: (r.cover_url ?? r.image_url ?? (r.media as { url: string; type: string }[] | undefined)?.find((m) => m.type === "image")?.url ?? null) as string | null,
  }));

  return (
    <>
      {header}
      {titlesBlock}
      <div className="mt-10 flex items-center justify-between">
        <p className="kicker text-muted">{rows.length} élément{rows.length > 1 ? "s" : ""}</p>
        <Link href={`/admin/${entity.key}/new`} className="admin-btn">+ Ajouter</Link>
      </div>
      <EntityList entityKey={entity.key} rows={rows} hasCurrent={entity.fields.some((f) => f.name === "is_current")} single={entity.table === "music"}
        empty={`Rien pour l'instant. Clique sur « + Ajouter ».`} />
    </>
  );
}
