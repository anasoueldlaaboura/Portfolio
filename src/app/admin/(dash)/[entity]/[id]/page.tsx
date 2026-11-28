import Link from "next/link";
import { notFound } from "next/navigation";
import EntityForm from "@/components/admin/EntityForm";
import { getEntity } from "@/lib/admin/schema";
import { getAdmin } from "@/lib/supabase/server";

export default async function EditPage({ params }: { params: Promise<{ entity: string; id: string }> }) {
  const { entity: key, id } = await params;
  const entity = getEntity(key);
  const admin = await getAdmin();
  if (!entity || entity.singleton || !admin) notFound();

  let initial: Record<string, unknown> = { published: true };
  if (id !== "new") {
    const { data } = await admin.supabase.from(entity.table).select("*").eq("id", id).maybeSingle();
    if (!data || (entity.filter && data[entity.filter.column] !== entity.filter.value)) notFound();
    initial = data;
  }
  return (
    <>
      <Link href={`/admin/${entity.key}`} className="kicker ulink text-muted">← {entity.label}</Link>
      <h1 className="display mt-4 text-5xl">{id === "new" ? `Ajouter — ${entity.singular.toLowerCase()}` : entity.listTitle(initial)}</h1>
      <EntityForm entityKey={entity.key} id={id === "new" ? null : id} initial={initial} />
    </>
  );
}
