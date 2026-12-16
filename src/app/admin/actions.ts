"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { entitySchema, getEntity, toColumns } from "@/lib/admin/schema";
import { getAdmin, serverClient } from "@/lib/supabase/server";

type Result = { ok: true; id?: string } | { ok: false; error: string };

async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) throw new Error("Non autorisé");
  return admin.supabase;
}

const refresh = () => revalidatePath("/", "layout");

export async function saveEntity(key: string, id: string | null, payload: unknown): Promise<Result> {
  const entity = getEntity(key);
  if (!entity) return { ok: false, error: "Section inconnue" };
  let db;
  try { db = await requireAdmin(); } catch { return { ok: false, error: "Session expirée ou accès refusé." }; }

  const parsed = entitySchema(entity).safeParse(payload);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = entity.fields.find((f) => f.name === issue?.path[0])?.label ?? String(issue?.path[0] ?? "");
    return { ok: false, error: `${field} : ${issue?.message}` };
  }
  const data = toColumns(entity, parsed.data as Record<string, unknown>);

  // Un seul morceau "en écoute" à la fois
  if (entity.table === "music" && data.is_current) await db.from("music").update({ is_current: false }).neq("id", id ?? "00000000-0000-0000-0000-000000000000");

  if (entity.singleton) {
    const { error } = await db.from(entity.table).update(data).eq("id", 1);
    if (error) return { ok: false, error: error.message };
    refresh();
    return { ok: true };
  }
  if (id) {
    const { error } = await db.from(entity.table).update(data).eq("id", id);
    if (error) return { ok: false, error: error.message };
    refresh();
    return { ok: true, id };
  }
  const extra = entity.filter ? { [entity.filter.column]: entity.filter.value } : {};
  const { data: last } = await db.from(entity.table).select("sort").order("sort", { ascending: false }).limit(1).maybeSingle();
  const { data: row, error } = await db.from(entity.table).insert({ ...data, ...extra, sort: (last?.sort ?? -1) + 1 }).select("id").single();
  if (error) return { ok: false, error: error.message.includes("duplicate") ? "Ce slug existe déjà." : error.message };
  refresh();
  return { ok: true, id: row.id };
}

export async function deleteEntity(key: string, id: string): Promise<Result> {
  const entity = getEntity(key);
  if (!entity || entity.singleton) return { ok: false, error: "Action impossible" };
  try {
    const db = await requireAdmin();
    const { error } = await db.from(entity.table).delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
  } catch { return { ok: false, error: "Accès refusé" }; }
  refresh();
  return { ok: true };
}

/** Bascule rapide depuis la liste : "published" ou "is_current". */
export async function toggleFlag(key: string, id: string, field: "published" | "is_current", value: boolean): Promise<Result> {
  const entity = getEntity(key);
  if (!entity || entity.singleton || !["published", "is_current"].includes(field) || !entity.fields.some((f) => f.name === field))
    return { ok: false, error: "Action impossible" };
  try {
    const db = await requireAdmin();
    // Musique : un seul morceau « en écoute » à la fois (lecteur vinyle)
    if (entity.table === "music" && field === "is_current" && value) await db.from("music").update({ is_current: false }).neq("id", id);
    const { error } = await db.from(entity.table).update({ [field]: Boolean(value) }).eq("id", id);
    if (error) return { ok: false, error: error.message.includes("is_current") ? "Colonne manquante : exécute supabase/migrations/003_currently_map.sql" : error.message };
  } catch { return { ok: false, error: "Accès refusé" }; }
  refresh();
  return { ok: true };
}

/** Réordonne : reçoit la liste d'ids dans le nouvel ordre. */
export async function reorder(key: string, ids: string[]): Promise<Result> {
  const entity = getEntity(key);
  if (!entity || entity.singleton || !Array.isArray(ids) || ids.length > 500) return { ok: false, error: "Action impossible" };
  try {
    const db = await requireAdmin();
    const results = await Promise.all(ids.map((id, i) => db.from(entity.table).update({ sort: i }).eq("id", id)));
    const err = results.find((r) => r.error)?.error;
    if (err) return { ok: false, error: err.message };
  } catch { return { ok: false, error: "Accès refusé" }; }
  refresh();
  return { ok: true };
}

export async function signOut() {
  const supabase = await serverClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/** Enregistre les textes d'interface. Un texte vide = retour à la valeur par défaut. */
export async function saveUiTexts(entries: Record<string, { fr?: string; en?: string }>): Promise<Result> {
  let db;
  try { db = await requireAdmin(); } catch { return { ok: false, error: "Session expirée ou accès refusé." }; }
  const { baseDictionaries, flattenDict } = await import("@/i18n/dictionaries");
  const allowed = new Set(Object.keys(flattenDict(baseDictionaries.en)));
  const upserts: { key: string; value: { fr: string; en: string } }[] = [];
  const resets: string[] = [];
  for (const [key, v] of Object.entries(entries ?? {})) {
    if (!allowed.has(key)) continue;
    const fr = String(v?.fr ?? "").slice(0, 500).trim();
    const en = String(v?.en ?? "").slice(0, 500).trim();
    if (fr || en) upserts.push({ key, value: { fr, en } }); else resets.push(key);
  }
  if (upserts.length) {
    const { error } = await db.from("ui_texts").upsert(upserts);
    if (error) return { ok: false, error: error.message };
  }
  if (resets.length) {
    const { error } = await db.from("ui_texts").delete().in("key", resets);
    if (error) return { ok: false, error: error.message };
  }
  refresh();
  return { ok: true };
}

/** Active / désactive les sections du site. */
export async function saveSections(map: Record<string, boolean>): Promise<Result> {
  let db;
  try { db = await requireAdmin(); } catch { return { ok: false, error: "Session expirée ou accès refusé." }; }
  const { SECTIONS } = await import("@/lib/sections");
  const clean = Object.fromEntries(SECTIONS.map((s) => [s.key, map?.[s.key] !== false]));
  const { error } = await db.from("settings").update({ sections: clean }).eq("id", 1);
  if (error) return { ok: false, error: error.message.includes("sections") ? "Colonne « sections » absente : exécute supabase/migrations/002_sections.sql" : error.message };
  refresh();
  return { ok: true };
}
