import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import countries from "@/content/countries.json";
import { tr } from "./l10n";
import type { SiteData } from "./types";

type Item = { label: string; value: string };

/**
 * Construit le bandeau « Currently » automatiquement à partir de tout ce qui est
 * marqué « En ce moment » dans l'admin, puis ajoute les éléments manuels du Ticker.
 */
export function buildCurrently(d: SiteData, locale: Locale, dict: Dictionary): Item[] {
  const c = dict.currently;
  const items: Item[] = [];
  const cur = <T extends { is_current?: boolean }>(list: T[]) => list.filter((x) => x.is_current);

  for (const t of cur(d.timeline)) {
    items.push(t.kind === "education"
      ? { label: c.studying, value: `${tr(t.title, locale)} · ${t.organization}` }
      : { label: c.working, value: `${t.organization} — ${tr(t.title, locale)}` });
  }
  for (const p of cur(d.projects)) items.push({ label: c.building, value: tr(p.title, locale) });
  for (const b of cur(d.books)) items.push({ label: c.reading, value: b.author ? `${b.title} — ${b.author}` : b.title });
  for (const t of cur(d.tools)) items.push({ label: c.learning, value: t.name });
  for (const i of cur(d.interests)) items.push({ label: c.into, value: tr(i.title, locale) });
  for (const t of cur(d.travels)) {
    const country = countries.find((x) => x.code === t.country_code)?.[locale] ?? t.country ?? "";
    items.push({ label: c.exploring, value: t.city ? `${t.city}, ${country}` : country });
  }
  for (const m of cur(d.music)) items.push({ label: c.listening, value: `${m.track} — ${m.artist}` });

  // Éléments ajoutés à la main dans « Ticker »
  for (const n of d.now_items.filter((n) => n.in_ticker)) items.push({ label: tr(n.label, locale), value: tr(n.value, locale) });

  return items.filter((i) => i.value.trim());
}
