import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "../actions";
import { hasSupabase } from "@/lib/supabase/env";
import { getAdmin, serverClient } from "@/lib/supabase/server";

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  if (!hasSupabase) redirect("/admin/login");
  const admin = await getAdmin();
  if (!admin) {
    const { data: { user } } = await (await serverClient()).auth.getUser();
    if (!user) redirect("/admin/login");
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
    <div className="min-h-screen bg-ivory">
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/admin" className="serif text-2xl">Anas<span className="text-bordeaux">.</span> <span className="kicker ml-2 text-muted">Admin</span></Link>
          <nav className="flex items-center gap-5 text-sm">
            <a href="/" target="_blank" className="ulink">Voir le site ↗</a>
            <form action={signOut}><button className="text-muted hover:text-bordeaux">Déconnexion</button></form>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}
