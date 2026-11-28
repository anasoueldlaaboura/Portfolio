"use client";
import { geoEqualEarth, geoPath } from "d3-geo";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, Geometry } from "geojson";
import Keywords from "@/components/life/Keywords";
import MediaGrid from "@/components/life/MediaGrid";
import { Reveal, RevealWords } from "@/components/motion/Reveal";
import countries from "@/content/countries.json";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Travel } from "@/lib/types";

const W = 1000, H = 520;
const ease = [0.22, 1, 0.36, 1] as const;
const NAMES = new Map(countries.map((c) => [c.code, c]));

// Palette du site
const C = {
  visited: "#6d1c28", visitedHover: "#4e121b",   // bordeaux : voyages
  lived: "#5b6142", livedHover: "#434830",       // olive : villes où j'ai vécu
  land: "#e2d8c6", landHover: "#d3c5ab", stroke: "#f4eee3",
};

type Country = { id: string; d: string };

/**
 * Carte du monde : pays visités en bordeaux, pays où j'ai vécu en olive.
 * Survol = nom du pays ; clic = villes, photos/vidéos et mots-clés en mouvement.
 * Fond de carte : Natural Earth (world-atlas, open data), chargé à la demande.
 */
export default function WorldMap({ travels, locale, dict }: { travels: Travel[]; locale: Locale; dict: Dictionary }) {
  const [shapes, setShapes] = useState<Country[] | null>(null);
  const [hover, setHover] = useState<{ id: string; x: number; y: number } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);

  // Voyages groupés par pays
  const byCountry = useMemo(() => {
    const m = new Map<string, Travel[]>();
    for (const t of travels) if (t.country_code) m.set(t.country_code, [...(m.get(t.country_code) ?? []), t]);
    return m;
  }, [travels]);

  useEffect(() => {
    let alive = true;
    import("world-atlas/countries-110m.json").then((mod) => {
      const topo = (mod.default ?? mod) as unknown as Topology<{ countries: GeometryCollection }>;
      const fc = feature(topo, topo.objects.countries) as unknown as { features: Feature<Geometry>[] };
      const feats = fc.features.filter((f) => f.id && f.id !== "010"); // sans l'Antarctique
      const projection = geoEqualEarth().fitExtent([[0, 10], [W, H - 10]], { type: "FeatureCollection", features: feats });
      const path = geoPath(projection);
      if (alive) setShapes(feats.map((f) => ({ id: String(f.id), d: path(f) ?? "" })));
    });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const name = (code: string) => NAMES.get(code)?.[locale] ?? "";
  const livedIn = (code: string) => (byCountry.get(code) ?? []).some((t) => t.kind === "lived");
  const livedCities = travels.filter((t) => t.kind === "lived" && t.country_code).map((t) => t.city || name(t.country_code!));
  const visitedCodes = [...byCountry.keys()].sort((a, b) => name(a).localeCompare(name(b), locale));
  const entries = selected ? byCountry.get(selected) ?? [] : [];
  const cities = entries.filter((t) => t.kind === "lived" && t.city).map((t) => t.city!);
  const visitedCities = entries.filter((t) => t.kind !== "lived" && t.city).map((t) => t.city!);
  const media = entries.flatMap((t) => t.media ?? []);
  const keywords = [...new Set(entries.flatMap((t) => t.keywords ?? []))];

  const move = (e: React.PointerEvent, id: string) => {
    const r = box.current?.getBoundingClientRect();
    if (r) setHover({ id, x: e.clientX - r.left, y: e.clientY - r.top });
  };

  if (!travels.length) return null;

  return (
    <section id="travel" className="section container-x" aria-labelledby="places-title">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <RevealWords id="places-title" as="h2" text={dict.travel.title} className="display display-xl max-w-4xl" />
        <Reveal className="flex gap-10 text-right">
          <div>
            <p className="display display-l text-bordeaux">{String(visitedCodes.length).padStart(2, "0")}</p>
            <p className="kicker mt-1 flex items-center justify-end gap-2 text-muted"><span className="h-2 w-2 rounded-full" style={{ background: C.visited }} />{dict.travel.visited}</p>
          </div>
          {livedCities.length > 0 && (
            <div>
              <p className="display display-l" style={{ color: C.lived }}>{String(livedCities.length).padStart(2, "0")}</p>
              <p className="kicker mt-1 flex items-center justify-end gap-2 text-muted"><span className="h-2 w-2 rounded-full" style={{ background: C.lived }} />{dict.travel.lived}</p>
            </div>
          )}
        </Reveal>
      </div>

      <div ref={box} className="relative mt-12 overflow-clip" onPointerLeave={() => setHover(null)}>
        {shapes ? (
          <motion.svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={dict.travel.title}
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.2 }}>
            {shapes.map((s) => {
              const visited = byCountry.has(s.id);
              const lived = visited && livedIn(s.id);
              const active = hover?.id === s.id || selected === s.id;
              const fill = lived ? (active ? C.livedHover : C.lived) : visited ? (active ? C.visitedHover : C.visited) : hover?.id === s.id ? C.landHover : C.land;
              return (
                <path key={s.id} d={s.d}
                  fill={fill}
                  stroke={C.stroke} strokeWidth={0.6}
                  style={{ transition: "fill .35s" }}
                  data-cursor-link={visited ? "" : undefined}
                  onPointerMove={(e) => move(e, s.id)}
                  onClick={() => visited && setSelected(s.id)}
                />
              );
            })}
          </motion.svg>
        ) : (
          <div className="aspect-[1000/520] w-full animate-pulse bg-paper" aria-hidden />
        )}

        {/* Info-bulle */}
        {hover && name(hover.id) && (
          <div className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[180%] whitespace-nowrap bg-ink px-3 py-2 text-ivory shadow-lg"
            style={{ left: hover.x, top: hover.y }}>
            <span className="serif text-lg">{name(hover.id)}</span>
            {livedIn(hover.id) ? <span className="kicker ml-3 text-brass">{dict.travel.livedHere}</span> : byCountry.has(hover.id) && <span className="ml-3 text-brass">✦</span>}
          </div>
        )}

        {/* Panneau du pays sélectionné */}
        <AnimatePresence>
          {selected && (
            <motion.aside key={selected} role="dialog" aria-label={name(selected)}
              className="absolute inset-y-0 right-0 z-20 w-full overflow-y-auto bg-ivory/95 p-6 shadow-2xl backdrop-blur md:w-[42%] md:p-8"
              initial={{ x: "100%", opacity: 0 }} animate={{ x: "0%", opacity: 1 }} exit={{ x: "100%", opacity: 0 }}
              transition={{ duration: 0.7, ease }}>
              <div className="flex items-start justify-between gap-4">
                <h3 className="display display-m">{name(selected)}</h3>
                <button type="button" onClick={() => setSelected(null)} className="kicker ulink shrink-0"
                  ref={(el) => { el?.focus({ preventScroll: true }); }}>{dict.travel.close} ✕</button>
              </div>
              {cities.length > 0 && (
                <p className="mt-4"><span className="kicker" style={{ color: C.lived }}>{dict.travel.livedHere}</span>
                  <span className="serif ml-3 text-2xl">{cities.join(" · ")}</span></p>
              )}
              {visitedCities.length > 0 && <p className="serif mt-2 text-xl italic text-muted">{visitedCities.join(" · ")}</p>}
              <Keywords words={keywords} className="mt-6 border-y border-ink/15 py-3" />
              <div className="mt-6"><MediaGrid items={media} alt={name(selected)} sizes="(min-width:768px) 20vw, 50vw" /></div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Accès clavier / mobile : liste des pays visités */}
      {visitedCodes.length === 0 ? (
        <p className="serif mt-8 text-2xl italic text-muted">{dict.travel.empty}</p>
      ) : (
        <div className="mt-8 flex flex-wrap items-baseline gap-x-6 gap-y-2">
          <span className="kicker text-muted">{dict.travel.hint}</span>
          {visitedCodes.map((code) => (
            <button key={code} type="button" onClick={() => setSelected(code)} aria-pressed={selected === code}
              className={`serif text-2xl transition-colors ${selected === code ? "italic text-bordeaux" : "hover:text-bordeaux"}`}>
              {name(code)}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
