import Link from "next/link";
import UiTextsEditor from "@/components/admin/UiTextsEditor";
import { baseDictionaries, DICT_GROUPS, flattenDict } from "@/i18n/dictionaries";
import { getAdmin } from "@/lib/supabase/server";

export default async function TextsPage() {
  const admin = await getAdmin();
  const { data } = admin ? await admin.supabase.from("ui_texts").select("key, value") : { data: [] };
  const overrides = Object.fromEntries((data ?? []).map((r) => [r.key as string, r.value as { fr?: string; en?: string }]));
  const fr = flattenDict(baseDictionaries.fr);
  const en = flattenDict(baseDictionaries.en);
  const rows = Object.keys(en).map((key) => ({ key, group: key.split(".")[0], defaults: { fr: fr[key], en: en[key] } }));
  return (
    <>
      <Link href="/admin" className="kicker ulink text-muted">← Menu</Link>
      <h1 className="display mt-4 text-5xl md:text-6xl">Tous les petits textes</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Titres de sections, boutons, petites phrases. Laisse un champ vide pour garder le texte par défaut (affiché en gris).
      </p>
      <UiTextsEditor rows={rows} groups={DICT_GROUPS} initial={overrides} />
    </>
  );
}
