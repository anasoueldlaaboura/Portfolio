"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { browserClient } from "@/lib/supabase/browser";
import { hasSupabase } from "@/lib/supabase/env";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    const { error } = await browserClient().auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) { setError("Identifiants incorrects."); return; }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <main className="grid min-h-screen place-items-center p-6">
      <form onSubmit={submit} className="w-full max-w-sm space-y-5 rounded-xl border border-[#e3ddd3] bg-white p-8 shadow-sm">
        <div>
          <p className="serif text-4xl">Anas<span className="text-bordeaux">.</span></p>
          <p className="mt-1 text-sm text-muted">Administration privée</p>
        </div>
        {!hasSupabase && (
          <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
            Supabase n&apos;est pas encore configuré. Renseigne <code>.env.local</code> (voir README).
          </p>
        )}
        <div>
          <label htmlFor="email" className="admin-label">Email</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="admin-input" />
        </div>
        <div>
          <label htmlFor="password" className="admin-label">Mot de passe</label>
          <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="admin-input" />
        </div>
        {error && <p role="alert" className="text-sm text-[#a3241f]">{error}</p>}
        <button type="submit" disabled={loading || !hasSupabase} className="admin-btn w-full justify-center">{loading ? "Connexion…" : "Se connecter"}</button>
      </form>
    </main>
  );
}
