// Génère supabase/seed.sql à partir de src/content/seed.json
// Usage : node scripts/gen-seed.mjs
import { readFileSync, writeFileSync } from "node:fs";

const seed = JSON.parse(readFileSync(new URL("../src/content/seed.json", import.meta.url), "utf8"));
const q = (v) => {
  if (v === null || v === undefined) return "null";
  if (Array.isArray(v) && v.every((x) => typeof x === "string")) return `array[${v.map(q).join(",")}]::text[]`;
  if (typeof v === "object") return `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`;
  if (typeof v === "boolean" || typeof v === "number") return String(v);
  return `'${String(v).replace(/'/g, "''")}'`;
};
const jsonArrayCols = new Set(["images", "links", "photos", "languages"]);
const val = (k, v) => (jsonArrayCols.has(k) ? `'${JSON.stringify(v ?? []).replace(/'/g, "''")}'::jsonb` : Array.isArray(v) && v.length === 0 ? "'{}'::text[]" : q(v));

let out = "-- Généré par scripts/gen-seed.mjs — contenu issu du CV (aucune donnée inventée)\n\n";
for (const single of ["profile", "settings"]) {
  const row = seed[single];
  const cols = Object.keys(row);
  out += `update public.${single} set ${cols.map((c) => `${c} = ${val(c, row[c])}`).join(", ")} where id = 1;\n\n`;
}
for (const [table, rows] of Object.entries(seed)) {
  if (!Array.isArray(rows) || rows.length === 0) continue;
  out += `delete from public.${table};\n`;
  rows.forEach((row, i) => {
    const r = { ...row, sort: row.sort ?? i };
    const cols = Object.keys(r);
    out += `insert into public.${table} (${cols.join(", ")}) values (${cols.map((c) => val(c, r[c])).join(", ")});\n`;
  });
  out += "\n";
}
writeFileSync(new URL("../supabase/seed.sql", import.meta.url), out);
console.log("supabase/seed.sql written");
