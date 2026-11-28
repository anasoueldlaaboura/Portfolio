import type { Profile } from "./types";

const CEFR: Record<string, number> = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
const CODES: Record<string, string> = {
  french: "FR", italian: "IT", english: "EN", spanish: "ES", german: "DE", arabic: "AR", portuguese: "PT",
  chinese: "ZH", japanese: "JA", russian: "RU", dutch: "NL", turkish: "TR", korean: "KO", polish: "PL",
};

export type LangLevel = { score: number; code: string; native: boolean };

/** "C1" → 5/6 ; "Native" / "Langue maternelle" → 6/6. */
export function parseLevel(level: string): LangLevel {
  const l = (level ?? "").trim().toUpperCase();
  if (/NATI|MATERN/.test(l)) return { score: 6, code: "", native: true };
  const code = Object.keys(CEFR).find((k) => l.includes(k)) ?? "";
  return { score: CEFR[code] ?? 0, code, native: false };
}

export const languageCode = (l: Profile["languages"][number]) =>
  CODES[(l.name.en ?? "").trim().toLowerCase()] ?? (l.name.en ?? l.name.fr ?? "").slice(0, 2).toUpperCase();
