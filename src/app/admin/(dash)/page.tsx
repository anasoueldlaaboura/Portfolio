import Link from "next/link";
import { ENTITIES } from "@/lib/admin/schema";
import { getAdmin } from "@/lib/supabase/server";

export default async function Dashboard() {
  const admin = await getAdmin();
  const counts = await Promise.all(
    ENTITIES.map(async (e) => {
      if (e.singleton || !admin) return null;
      const { count } = await admin.supabase.from(e.table).select("*", { count: "exact", head: true });
      return count ?? 0;
    }),
  );
  return (
    <div>
      <h1 className="serif text-5xl">Bonjour Anas.</h1>
      <p className="mt-2 text-muted">Que veux-tu mettre à jour aujourd&apos;hui ?</p>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ENTITIES.map((e, i) => (
          <li key={e.key}>
            <Link href={`/admin/${e.key}`} className="flex items-baseline justify-between rounded-lg border border-[#e3ddd3] bg-white p-5 transition hover:border-bordeaux">
              <span className="font-semibold">{e.label}</span>
              <span className="text-sm text-muted">{e.singleton ? "Modifier" : `${counts[i]} élément${counts[i] === 1 ? "" : "s"}`}</span>
            </Link>
          </li>
        ))}
        <li>
          <Link href="/admin/texts" className="flex items-baseline justify-between rounded-lg border border-[#e3ddd3] bg-white p-5 transition hover:border-bordeaux">
            <span className="font-semibold">Textes du site</span>
            <span className="text-sm text-muted">Titres, boutons</span>
          </Link>
        </li>
      </ul>
    </div>
  );
}
