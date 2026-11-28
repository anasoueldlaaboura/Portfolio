import Link from "next/link";
import { notFound } from "next/navigation";
import EntityForm from "@/components/admin/EntityForm";
import EntityList from "@/components/admin/EntityList";
import { getEntity } from "@/lib/admin/schema";
import { getAdmin } from "@/lib/supabase/server";

export default async function EntityPage({ params }: { params: Promise<{ entity: string }> }) {
  const { entity: key } = await params;
  const entity = getEntity(key);
  const admin = await getAdmin();
  if (!entity || !admin) notFound();

  if (entity.singleton) {
    const { data } = await admin.supabase.from(entity.table).select("*").eq("id", 1).single();
    return (
      <>
        <h1 className="serif text-4xl">{entity.label}</h1>
        <EntityForm entityKey={entity.key} id={null} initial={data ?? {}} />
      </>
    );
  }

  const { data } = await admin.supabase.from(entity.table).select("*").order("sort").order("created_at");
  const rows = (data ?? []).map((r) => ({
    id: r.id as string, published: r.published as boolean,
    title: entity.listTitle(r), sub: entity.listSub?.(r) ?? "",
    thumb: (r.cover_url ?? r.image_url ?? null) as string | null,
  }));

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="serif text-4xl">{entity.label}</h1>
        <Link href={`/admin/${entity.key}/new`} className="admin-btn">+ Ajouter</Link>
      </div>
      <EntityList entityKey={entity.key} rows={rows} empty={`Aucun élément. Ajoute ton premier ${entity.singular.toLowerCase()}.`} />
    </>
  );
}
