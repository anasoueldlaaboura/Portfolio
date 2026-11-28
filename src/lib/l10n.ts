import type { Locale } from "@/i18n/config";
import type { L10n } from "./types";

/** Renvoie la valeur dans la langue demandée, sinon l'autre langue, sinon "". */
export function tr(field: L10n | null | undefined, locale: Locale): string {
  if (!field) return "";
  const other: Locale = locale === "fr" ? "en" : "fr";
  return (field[locale] ?? "").trim() || (field[other] ?? "").trim();
}

/** Un placeholder [ENTRE CROCHETS] n'est pas encore rempli. */
export const isPlaceholder = (s: string) => /^\[.*\]$/.test(s.trim());
