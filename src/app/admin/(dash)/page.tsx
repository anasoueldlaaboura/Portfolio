import AdminMenu from "@/components/admin/AdminMenu";
import { MENU } from "@/lib/admin/menu";
import { getEntity } from "@/lib/admin/schema";
import { getAdmin } from "@/lib/supabase/server";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const admin = await getAdmin();
  const db = admin!.supabase;

  // Nombre d'éléments par section (pour les listes)
  const counts: Record<string, number> = {};
  await Promise.all(MENU.flatMap((g) => g.items).map(async (item) => {
    const e = getEntity(item.entity);
    if (!e || e.singleton) return;
    let q = db.from(e.table).select("*", { count: "exact", head: true });
    if (e.filter) q = q.eq(e.filter.column, e.filter.value);
    counts[item.entity] = (await q).count ?? 0;
  }));
  const { data: settings } = await db.from("settings").select("*").eq("id", 1).single();

  return (
    <>
      <h1 className="display text-6xl">Bonjour Anas<span className="text-bordeaux">.</span></h1>
      <p className="mt-3 text-muted">Ton site, section par section, dans le même ordre que le portfolio. Clique sur une section pour la modifier.</p>
      <AdminMenu menu={MENU} counts={counts} sections={(settings?.sections ?? {}) as Record<string, boolean>} saved={saved} />
    </>
  );
}
