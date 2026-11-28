// Génère src/content/countries.json (code ISO numérique → noms FR/EN) à partir de world-atlas.
// Usage : node scripts/gen-countries.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const countries = require("i18n-iso-countries");
countries.registerLocale(require("i18n-iso-countries/langs/fr.json"));
countries.registerLocale(require("i18n-iso-countries/langs/en.json"));
const world = JSON.parse(readFileSync(require.resolve("world-atlas/countries-110m.json"), "utf8"));
const list = world.objects.countries.geometries
  .filter((g) => g.id)
  .map((g) => {
    const a2 = countries.numericToAlpha2(g.id);
    return { code: g.id, fr: (a2 && countries.getName(a2, "fr")) || g.properties.name, en: (a2 && countries.getName(a2, "en")) || g.properties.name };
  })
  .sort((a, b) => a.fr.localeCompare(b.fr, "fr"));
writeFileSync(new URL("../src/content/countries.json", import.meta.url), JSON.stringify(list));
console.log(list.length, "pays");
