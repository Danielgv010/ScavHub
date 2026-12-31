"use client";
import { geoArea, geoNaturalEarth1, geoPath } from "d3-geo";
import { select } from "d3-selection";
import { zoom, zoomIdentity } from "d3-zoom";
import { useEffect, useMemo, useRef, useState } from "react";
import { useToast } from "@/components/toast";
import { useI18n } from "@/features/i18n/provider";
import { setMark } from "./actions";
import { PARENTS } from "./parents";
import { COLORS, STATUSES, type Status } from "./status";

type Place = { type: "Feature"; properties: { id: string; en: string; es: string }; geometry: any };
const W = 960, H = 520;

// The largest landmass, so distant islands don't distort framing or colour bands.
function mainland(g: any) {
  if (g.type !== "MultiPolygon") return g;
  return g.coordinates
    .map((coordinates: any) => ({ type: "Polygon" as const, coordinates }))
    .reduce((a: any, b: any) => (geoArea(b) > geoArea(a) ? b : a));
}

async function load(file: string): Promise<Place[]> {
  const res = await fetch(`/geo/${file}.json`);
  if (!res.ok) throw new Error();
  return (await res.json()).features.filter((f: Place) => f.geometry);
}

export function WorldMap({ initial }: { initial: Record<string, Status> }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const lang = locale === "es-ES" ? "es" : "en";
  const [marks, setMarks] = useState(initial);
  const [world, setWorld] = useState<Place[]>([]);
  const [regions, setRegions] = useState<{ id: string; places: Place[] } | null>(null);
  const [country, setCountry] = useState<Place | null>(null);
  const [region, setRegion] = useState<Place | null>(null);
  const [error, setError] = useState("");
  const [view, setView] = useState({ k: 1, transform: "" });
  const svg = useRef<SVGSVGElement>(null);
  const zoomer = useRef(zoom<SVGSVGElement, unknown>().scaleExtent([1, 150]).extent([[0, 0], [W, H]]).translateExtent([[0, 0], [W, H]]));

  useEffect(() => { load("world").then(setWorld).catch(() => setError(t.loadError)); }, [t]);
  useEffect(() => {
    zoomer.current.on("zoom", (e) => setView({ k: e.transform.k, transform: e.transform.toString() }));
    select(svg.current!).call(zoomer.current);
  }, []);
  const resetZoom = () => select(svg.current!).call(zoomer.current.transform, zoomIdentity);

  const open = regions && regions.id === country?.properties.id ? regions.places : null;
  // One projection for everything, so regions sit exactly on top of their country.
  const path = useMemo(
    () => geoPath(world.length
      ? geoNaturalEarth1().fitExtent([[8, 8], [W - 8, H - 8]], { type: "FeatureCollection", features: world })
      : geoNaturalEarth1()),
    [world],
  );
  const draw = (places: Place[]) => places.map((place) => ({ place, d: path(place) ?? "" }));
  const base = useMemo(() => draw(world), [world, path]);
  const overlay = useMemo(() => draw(open ?? []), [open, path]);

  function zoomTo(p: Place) {
    const [[x0, y0], [x1, y1]] = path.bounds(mainland(p.geometry));
    const k = Math.max(1, Math.min(150, 0.8 / Math.max((x1 - x0) / W, (y1 - y0) / H)));
    select(svg.current!).call(
      zoomer.current.transform,
      zoomIdentity.translate(W / 2, H / 2).scale(k).translate(-(x0 + x1) / 2, -(y0 + y1) / 2),
    );
  }
  const selected = region ?? country;
  const countries = useMemo(
    () => [...world].sort((a, b) => a.properties[lang].localeCompare(b.properties[lang])),
    [world, lang],
  );

  function back() { setRegions(null); setRegion(null); setError(""); resetZoom(); }
  function pickCountry(p: Place | null) {
    setRegions(null); setRegion(null); setError(""); setCountry(p);
    if (p) zoomTo(p); else resetZoom();
  }
  // Load the selected country's regions. Selecting another country replaces them.
  useEffect(() => {
    const id = country?.properties.id;
    if (!id) return;
    let stale = false;
    load(id)
      .then((places) => { if (!stale) setRegions({ id, places }); })
      .catch(() => { if (!stale) setError(t.loadError); });
    return () => { stale = true; };
  }, [country, t]);

  // Countries with regions tagged differently from the country itself.
  const mixed = useMemo(() => {
    const found: Record<string, Set<Status>> = {};
    for (const [code, status] of Object.entries(marks)) {
      const id = PARENTS[code] ?? (code.includes("-") ? code.split("-")[0] : null);
      if (!id) continue;
      if (status !== marks[id]) (found[id] ??= new Set()).add(status);
    }
    return Object.entries(found).map(([id, statuses]) => ({
      id,
      colors: [marks[id] ? COLORS[marks[id]] : "var(--land)", ...[...statuses].map((x) => COLORS[x])],
    }));
  }, [marks]);
  async function mark(status: Status | null) {
    const code = selected!.properties.id;
    const previous = marks[code];
    const apply = (s?: Status | null) =>
      setMarks(({ [code]: _, ...rest }) => (s ? { ...rest, [code]: s } : rest));
    apply(status);
    setError("");
    try { await setMark(code, status); toast(t.savedChanges); } catch { apply(previous); setError(t.saveError); }
  }
  const fill = (id: string) => {
    if (mixed.some((m) => m.id === id)) return `url(#mix-${id})`;
    const s = marks[id] ?? (open?.some((p) => p.properties.id === id) ? marks[country!.properties.id] : undefined);
    return s ? COLORS[s] : "var(--land)";
  };

  return (
    <section className="flex flex-col gap-3">
      <h2 className="heading">{t.map}</h2>
      <div className="relative">
      <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex gap-2">
        <select
          aria-label={t.pick}
          className="pointer-events-auto h-10 min-w-0 max-w-60 flex-1 rounded-full border border-(--hint) bg-surface px-4 text-sm hover:border-accent"
          value={country?.properties.id ?? ""}
          onChange={(e) => pickCountry(world.find((p) => p.properties.id === e.target.value) ?? null)}
        >
          <option value="">{t.pick}</option>
          {countries.map((p) => <option key={p.properties.id} value={p.properties.id}>{p.properties[lang]}</option>)}
        </select>
        {country && <button className="pointer-events-auto ml-auto h-10 rounded-full border border-(--hint) bg-bg px-4 text-sm hover:border-accent" onClick={() => { back(); setCountry(null); }}>{t.world}</button>}
      </div>
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="block aspect-[3/4] w-full touch-none rounded-2xl border border-line bg-sea md:aspect-[960/520]">
        <defs>
          {/* Mixed tags: one fixed band per colour, which scales with the country. */}
          {mixed.map(({ id, colors }) => {
            const country = world.find((p) => p.properties.id === id);
            if (!country) return null;
            const [[x1, y1], [x2, y2]] = path.bounds(mainland(country.geometry));
            return (
              <linearGradient key={id} id={`mix-${id}`} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
                {colors.flatMap((c, i) => [0, 1].map((edge) => (
                  <stop key={c + edge} offset={(i + edge) / colors.length} style={{ stopColor: c }} />
                )))}
              </linearGradient>
            );
          })}
        </defs>
        <g transform={view.transform}>
          {/* The open country's own shape is left out: its edges differ slightly from its regions. */}
          {[...base.filter((b) => !open || b.place.properties.id !== country!.properties.id), ...overlay].map(({ place, d }) => {
            const id = place.properties.id;
            const isRegion = open?.includes(place) ?? false;
                        return (
              <path
                key={(isRegion ? "r:" : "c:") + id}
                d={d}
                fill={fill(id)}
                stroke="var(--border)"
                strokeWidth={0.5}
                vectorEffect="non-scaling-stroke"
                className="cursor-pointer transition-[filter] hover:brightness-85"
                onClick={() => {
                  if (isRegion) setRegion(place);
                  else { setRegion(null); setError(""); setCountry(place); }
                }}
              >
                <title>{place.properties[lang]}</title>
              </path>
            );
          })}
          {[
            { place: country, color: "var(--accent)", width: 2 },
            { place: region, color: "var(--fg)", width: 2 },
          ].map(({ place, color, width }) => place && (
            <path
              key={color}
              d={path(place) ?? ""}
              fill="none"
              stroke={color}
              strokeWidth={width}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
            />
          ))}
        </g>
      </svg>
      {selected && (
        <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-surface/95 shadow-sm p-3 text-sm">
          <strong className="w-full">
            {region && (
              <button className="text-accent underline" onClick={() => setRegion(null)}>{country!.properties[lang]}</button>
            )}
            {region && " / "}{selected.properties[lang]}
          </strong>
          {STATUSES.map((s) => (
            <button
              key={s}
              aria-pressed={marks[selected.properties.id] === s}
              onClick={() => mark(s)}
              className="flex h-9 items-center gap-2 rounded-full border border-(--hint) px-3 transition-colors hover:border-accent hover:bg-(--wash) aria-pressed:border-fg aria-pressed:bg-card"
            >
              <span className="size-3 rounded-full" style={{ background: COLORS[s] }} />{t[s]}
            </button>
          ))}
          <button className="h-9 px-3 text-accent underline-offset-4 hover:underline" onClick={() => mark(null)}>{t.clear}</button>
        </div>
      )}
      {error && <p role="alert" className="absolute inset-x-3 top-16 rounded-xl bg-bg p-2 text-center text-danger">{error}</p>}
      </div>
    </section>
  );
}
