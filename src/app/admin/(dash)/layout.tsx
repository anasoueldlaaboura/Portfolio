import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "../actions";
import { ENTITIES } from "@/lib/admin/schema";
import { hasSupabase } from "@/lib/supabase/env";
import { getAdmin, serverClient } from "@/lib/supabase/server";

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  if (!hasSupabase) redirect("/admin/login");
  const admin = await getAdmin();
  if (!admin) {
    const { data: { user } } = await (await serverClient()).auth.getUser();
    if (!user) redirect("/admin/login");
    // Connecté mais pas dans la table admins
    return (
      <main className="grid min-h-screen place-items-center p-6 text-center">
        <div className="space-y-4">
          <p className="serif text-3xl">Accès refusé</p>
          <p className="text-sm text-muted">Ce compte n&apos;est pas administrateur.</p>
          <form action={signOut}><button className="admin-btn">Se déconnecter</button></form>
        </div>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-[#e3ddd3] bg-white p-5 md:flex">
        <Link href="/admin" className="serif text-3xl">Anas<span className="text-bordeaux">.</span></Link>
        <p className="mt-1 text-xs text-muted">{admin.user.email}</p>
        <nav className="mt-8 flex-1 space-y-0.5 overflow-y-auto text-sm" aria-label="Admin">
          {ENTITIES.map((e) => (
            <Link key={e.key} href={`/admin/${e.key}`} className="block rounded-md px-3 py-2 hover:bg-[#f1ede6]">{e.label}</Link>
          ))}
          <Link href="/admin/texts" className="block rounded-md px-3 py-2 hover:bg-[#f1ede6]">Textes du site</Link>
        </nav>
        <div className="space-y-2 border-t border-[#e3ddd3] pt-4 text-sm">
          <a href="/" target="_blank" className="block px-3 py-1 hover:underline">Voir le site ↗</a>
          <form action={signOut}><button className="px-3 py-1 text-[#a3241f] hover:underline">Se déconnecter</button></form>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        {/* nav mobile */}
        <nav className="flex gap-3 overflow-x-auto border-b border-[#e3ddd3] bg-white p-3 text-sm md:hidden" aria-label="Admin">
          <Link href="/admin" className="font-semibold">Accueil</Link>
          {ENTITIES.map((e) => <Link key={e.key} href={`/admin/${e.key}`} className="whitespace-nowrap">{e.label}</Link>)}
          <Link href="/admin/texts" className="whitespace-nowrap">Textes du site</Link>
        </nav>
        <main className="mx-auto max-w-7xl p-6 md:p-10">{children}</main>
      </div>
    </div>
  );
}
