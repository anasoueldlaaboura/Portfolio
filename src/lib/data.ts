import { cache } from "react";
import seed from "@/content/seed.json";
import type { Locale } from "@/i18n/config";
import { getDictionary, type UiOverrides } from "@/i18n/dictionaries";
import { hasSupabase } from "./supabase/env";
import { publicClient } from "./supabase/public";
import type { SiteData } from "./types";

const COLLECTIONS = [
  "timeline", "expertise", "projects", "books", "travels", "tools", "gallery", "music", "now_items", "interests",
] as const;

/** Contenu de démonstration (issu du CV) utilisé tant que Supabase n'est pas configuré. */
function seedData(): SiteData {
  const withIds = <T,>(rows: T[], key: string) =>
    rows.map((r, i) => ({ id: `${key}-${i}`, sort: i, published: true, in_ticker: true, is_current: false, images: [], links: [], photos: [], ...r }));
  const s = seed as unknown as Record<string, unknown[]> & { profile: SiteData["profile"]; settings: SiteData["settings"] };
  const out: Record<string, unknown> = { profile: s.profile, settings: s.settings };
  for (const c of COLLECTIONS) out[c] = withIds((s[c] as unknown[]) ?? [], c);
  out.projects = (out.projects as SiteData["projects"]).filter((p) => p.published !== false);
  return out as SiteData;
}

export const getSiteData = cache(async (): Promise<SiteData> => {
  if (!hasSupabase) return seedData();
  const db = publicClient();
  try {
    const [profile, settings, ...lists] = await Promise.all([
      db.from("profile").select("*").eq("id", 1).single(),
      db.from("settings").select("*").eq("id", 1).single(),
      ...COLLECTIONS.map((c) => db.from(c).select("*").eq("published", true).order("sort").order("created_at")),
    ]);
    if (profile.error || settings.error) throw profile.error ?? settings.error;
    const out: Record<string, unknown> = { profile: profile.data, settings: settings.data };
    COLLECTIONS.forEach((c, i) => (out[c] = lists[i].data ?? []));
    return out as SiteData;
  } catch (e) {
    const err = e as { message?: string; code?: string; details?: string; hint?: string };
    console.error(`[data] Supabase indisponible, repli sur le contenu local — ${err?.code ?? ""} ${err?.message ?? String(e)} ${err?.hint ?? ""}`);
    return seedData();
  }
});

export async function getProject(slug: string) {
  const data = await getSiteData();
  const i = data.projects.findIndex((p) => p.slug === slug);
  if (i === -1) return null;
  return { project: data.projects[i], next: data.projects[(i + 1) % data.projects.length], index: i, data };
}

/** Textes d'interface modifiés depuis l'admin. */
export const getUiOverrides = cache(async (): Promise<UiOverrides> => {
  if (!hasSupabase) return {};
  const { data, error } = await publicClient().from("ui_texts").select("key, value");
  if (error || !data) return {};
  return Object.fromEntries(data.map((r) => [r.key as string, r.value as { fr?: string; en?: string }]));
});

export async function getDict(locale: Locale) {
  return getDictionary(locale, await getUiOverrides());
}
