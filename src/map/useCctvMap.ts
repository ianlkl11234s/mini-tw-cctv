import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import { SOURCE_META, STYLE_URLS, sourceMeta, type MapStyleKey } from "../data/cctvTypes";
import { camId, cardTitle, hasSnapshot } from "../lib/cctv";
import type { CctvProps } from "../types";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN ?? "";

interface WalledFeat {
  lng: number;
  lat: number;
  source: string;
}

interface Opts {
  styleKey: MapStyleKey;
  enabledSources: string[];
  data: GeoJSON.FeatureCollection | null;
  walled: WalledFeat[];
  walledIds: Set<string>;
  mode: "pin" | "route";
  onAdd: (cam: CctvProps) => void;
  onRoute: (cam: CctvProps) => void;
  onRemove: (id: string) => void;
}

// ---- color expressions (match on real `source`) ----
/* eslint-disable @typescript-eslint/no-explicit-any */
const CORE_COLOR: any = [
  "match", ["get", "source"],
  "freeway", SOURCE_META.freeway.core,
  "highway", SOURCE_META.highway.core,
  "city", SOURCE_META.city.core,
  "#888888",
];
const GLOW_COLOR: any = [
  "match", ["get", "source"],
  "freeway", SOURCE_META.freeway.glow,
  "highway", SOURCE_META.highway.glow,
  "city", SOURCE_META.city.glow,
  "#888888",
];

function setPaint(map: mapboxgl.Map, id: string, prop: string, val: unknown) {
  if (!map.getLayer(id)) return;
  try {
    map.setPaintProperty(id, prop as never, val as never);
  } catch {
    /* ignore */
  }
}
function setLayout(map: mapboxgl.Map, id: string, prop: string, val: unknown) {
  if (!map.getLayer(id)) return;
  try {
    map.setLayoutProperty(id, prop as never, val as never);
  } catch {
    /* ignore */
  }
}

// Re-skin dark-v11 into "roaming" (glowing roads) or neutral "dark".
function applyStyleSkin(map: mapboxgl.Map, key: MapStyleKey) {
  const style = map.getStyle();
  if (!style || !style.layers) return;
  if (key === "streets") {
    for (const layer of style.layers) {
      if (layer.type === "symbol" && /label/.test(layer.id)) {
        setPaint(map, layer.id, "text-halo-blur", 0.4);
      }
    }
    return;
  }
  const ROAM = {
    bg: "#03060E", land: "#070B17", landAlt: "#0A1020", water: "#04080F", waterEdge: "#06101E",
    parkAlt: "#0A1410", sand: "#0B0E18", motorway: "#3A2917", motorwayCase: "#FF8A3D",
    trunk: "#2C2618", trunkCase: "#F5C84B", primary: "#1B2230", secondary: "#141A26",
    tertiary: "#0F1520", street: "#0C1220", rail: "#1A2030",
    boundary: "rgba(95,227,211,0.20)", boundaryStrong: "rgba(95,227,211,0.35)",
    label: "rgba(206,216,232,0.78)", labelHalo: "rgba(3,6,14,0.85)", labelMuted: "rgba(110,124,148,0.65)",
  };
  const DARK = {
    bg: "#0A0F18", land: "#0E1422", landAlt: "#121828", water: "#091321", waterEdge: "#0C1827",
    parkAlt: "#101820", sand: "#10162A", motorway: "#2F3A52", motorwayCase: "#475877",
    trunk: "#2A3447", trunkCase: "#3D4C6A", primary: "#1C2236", secondary: "#181E30",
    tertiary: "#141A28", street: "#10162A", rail: "#1A2235",
    boundary: "rgba(150,170,200,0.18)", boundaryStrong: "rgba(150,170,200,0.30)",
    label: "rgba(206,216,232,0.78)", labelHalo: "rgba(10,15,24,0.85)", labelMuted: "rgba(120,134,158,0.6)",
  };
  const P = key === "dark" ? DARK : ROAM;
  setPaint(map, "background", "background-color", P.bg);

  for (const layer of style.layers) {
    const id = layer.id;
    const type = layer.type;
    if (id === "land") setPaint(map, id, "background-color", P.land);
    if (type === "fill") {
      if (/^landuse(-|$)/.test(id) || /landcover/.test(id)) {
        setPaint(map, id, "fill-color", P.landAlt);
        setPaint(map, id, "fill-opacity", 0.6);
      }
      if (/national_park|park|pitch|wood|forest|grass/.test(id)) {
        setPaint(map, id, "fill-color", P.parkAlt);
        setPaint(map, id, "fill-opacity", 0.45);
      }
      if (/water|lake/.test(id) && !/label/.test(id)) setPaint(map, id, "fill-color", P.water);
      if (/sand|beach/.test(id)) setPaint(map, id, "fill-color", P.sand);
      if (/building/.test(id)) {
        setPaint(map, id, "fill-color", P.landAlt);
        setPaint(map, id, "fill-opacity", 0.5);
      }
    }
    if (type === "line" && /waterway/.test(id)) setPaint(map, id, "line-color", P.waterEdge);
    if (type === "line" && /admin/.test(id)) {
      setPaint(map, id, "line-color", /country/.test(id) ? P.boundaryStrong : P.boundary);
      if (key === "roaming") setPaint(map, id, "line-opacity", 0.6);
    }
    if (type === "line" && /^road/.test(id)) {
      const isCase = /-case$/.test(id) || /-case-/.test(id);
      if (/motorway/.test(id)) {
        if (key === "roaming") {
          if (isCase) {
            setPaint(map, id, "line-color", P.motorwayCase);
            setPaint(map, id, "line-opacity", 0.55);
            setPaint(map, id, "line-blur", 1.4);
          } else {
            setPaint(map, id, "line-color", P.motorway);
            setPaint(map, id, "line-opacity", 0.95);
          }
        } else setPaint(map, id, "line-color", isCase ? P.motorwayCase : P.motorway);
      } else if (/trunk/.test(id)) {
        if (key === "roaming") {
          if (isCase) {
            setPaint(map, id, "line-color", P.trunkCase);
            setPaint(map, id, "line-opacity", 0.4);
            setPaint(map, id, "line-blur", 1.2);
          } else {
            setPaint(map, id, "line-color", P.trunk);
            setPaint(map, id, "line-opacity", 0.85);
          }
        } else setPaint(map, id, "line-color", isCase ? P.trunkCase : P.trunk);
      } else if (/primary/.test(id)) {
        setPaint(map, id, "line-color", P.primary);
        if (key === "roaming") setPaint(map, id, "line-opacity", 0.75);
      } else if (/secondary/.test(id)) {
        setPaint(map, id, "line-color", P.secondary);
        if (key === "roaming") setPaint(map, id, "line-opacity", 0.6);
      } else if (/tertiary/.test(id)) {
        setPaint(map, id, "line-color", P.tertiary);
        if (key === "roaming") setPaint(map, id, "line-opacity", 0.45);
      } else if (/rail|transit/.test(id)) {
        setPaint(map, id, "line-color", P.rail);
      } else {
        setPaint(map, id, "line-color", P.street);
        if (key === "roaming") setPaint(map, id, "line-opacity", 0.35);
      }
    }
    if (type === "symbol" && /label/.test(id)) {
      setPaint(map, id, "text-color", P.label);
      setPaint(map, id, "text-halo-color", P.labelHalo);
      setPaint(map, id, "text-halo-width", 1.4);
      setPaint(map, id, "text-halo-blur", 0.4);
      if (/road-/.test(id) || /poi/.test(id)) setPaint(map, id, "text-color", P.labelMuted);
      if (/^poi-label/.test(id) && key === "roaming") setLayout(map, id, "visibility", "none");
    }
  }
}

function sourceFilter(enabled: string[]): any {
  return ["in", ["get", "source"], ["literal", enabled]];
}

function escapeHtml(s: string): string {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c,
  );
}

export function useCctvMap(opts: Opts) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  // latest-value refs
  const dataRef = useRef(opts.data);
  dataRef.current = opts.data;
  const enabledRef = useRef(opts.enabledSources);
  enabledRef.current = opts.enabledSources;
  const styleRef = useRef(opts.styleKey);
  const walledRef = useRef(opts.walled);
  walledRef.current = opts.walled;
  const walledIdsRef = useRef(opts.walledIds);
  walledIdsRef.current = opts.walledIds;
  const modeRef = useRef(opts.mode);
  modeRef.current = opts.mode;
  const cbRef = useRef({ onAdd: opts.onAdd, onRoute: opts.onRoute, onRemove: opts.onRemove });
  cbRef.current = { onAdd: opts.onAdd, onRoute: opts.onRoute, onRemove: opts.onRemove };

  const popupRef = useRef<mapboxgl.Popup | null>(null);

  // ---- init ----
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    let map: mapboxgl.Map;
    try {
      map = new mapboxgl.Map({
        container: containerRef.current,
        style: STYLE_URLS[styleRef.current],
        center: [120.95, 23.85],
        zoom: 7.4,
        minZoom: 5.5,
        maxZoom: 17,
        attributionControl: false,
        logoPosition: "bottom-right",
      });
    } catch (err) {
      console.error("地圖初始化失敗", err);
      setMapError(err instanceof Error ? err.message : "地圖無法載入");
      return;
    }
    mapRef.current = map;
    map.addControl(new mapboxgl.AttributionControl({ compact: true }), "bottom-right");

    const rebuild = () => {
      applyStyleSkin(map, styleRef.current);
      addCameraLayers(map);
      addPulseLayer(map);
      applyFilter(map);
    };
    map.on("load", () => {
      rebuild();
      startPulse(map);
      updateStatus(map);
    });
    map.on("style.load", rebuild);
    map.on("move", () => updateStatus(map));
    map.on("zoom", () => updateStatus(map));

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function addCameraLayers(map: mapboxgl.Map) {
    const data = dataRef.current;
    if (!data) return;
    if (!map.getSource("cameras")) {
      map.addSource("cameras", { type: "geojson", data });
    } else {
      (map.getSource("cameras") as mapboxgl.GeoJSONSource).setData(data);
    }
    if (map.getLayer("cam-core")) return; // layers already present

    map.addLayer({
      id: "cam-halo", type: "circle", source: "cameras",
      paint: {
        "circle-color": GLOW_COLOR,
        "circle-radius": [
          "interpolate", ["linear"], ["zoom"],
          5, ["match", ["get", "source"], "city", 1.5, "freeway", 3.5, "highway", 3, 2],
          9, ["match", ["get", "source"], "city", 3, "freeway", 9, "highway", 7, 5],
          13, ["match", ["get", "source"], "city", 8, "freeway", 18, "highway", 14, 10],
          16, ["match", ["get", "source"], "city", 14, "freeway", 26, "highway", 22, 18],
        ] as never,
        "circle-blur": 1.0,
        "circle-opacity": [
          "interpolate", ["linear"], ["zoom"],
          5, ["match", ["get", "source"], "city", 0.18, 0.3],
          9, ["match", ["get", "source"], "city", 0.22, 0.4],
          13, 0.45, 16, 0.55,
        ] as never,
      },
    });
    map.addLayer({
      id: "cam-core", type: "circle", source: "cameras",
      paint: {
        "circle-color": CORE_COLOR,
        "circle-radius": [
          "interpolate", ["linear"], ["zoom"],
          5, ["match", ["get", "source"], "city", 1.0, "freeway", 1.8, 1.5],
          9, ["match", ["get", "source"], "city", 1.8, "freeway", 3.0, 2.5],
          13, ["match", ["get", "source"], "city", 3.0, "freeway", 4.5, 4.0],
          16, ["match", ["get", "source"], "city", 4.5, "freeway", 6.5, 5.5],
        ] as never,
        "circle-opacity": 1,
      },
    });
    map.addLayer({
      id: "cam-hit", type: "circle", source: "cameras",
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 5, 6, 9, 8, 13, 11, 16, 14] as never,
        "circle-color": "rgba(0,0,0,0)",
      },
    });

    map.on("mouseenter", "cam-hit", () => {
      map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", "cam-hit", () => {
      map.getCanvas().style.cursor = "";
      const el = document.getElementById("hover-label");
      if (el) el.style.display = "none";
    });
    map.on("mousemove", "cam-hit", (e) => {
      const f = e.features?.[0];
      const el = document.getElementById("hover-label");
      if (!f || !el) return;
      const p = f.properties as Record<string, unknown>;
      const meta = sourceMeta(String(p.source ?? ""));
      el.className = "cam-hover-label " + meta.cls;
      const nm = el.querySelector(".nm");
      if (nm) nm.textContent = cardTitle(p as unknown as CctvProps);
      el.style.display = "block";
      el.style.left = e.point.x + "px";
      el.style.top = e.point.y + "px";
    });
    map.on("click", "cam-hit", (e) => {
      const f = e.features?.[0];
      if (!f) return;
      const cam = featureToCam(f);
      openPopup(map, cam);
    });
  }

  function applyFilter(map: mapboxgl.Map) {
    const filt = sourceFilter(enabledRef.current);
    for (const id of ["cam-halo", "cam-core", "cam-hit"]) {
      if (map.getLayer(id)) map.setFilter(id, filt);
    }
  }

  // ---- pulse on walled cameras ----
  function addPulseLayer(map: mapboxgl.Map) {
    if (!map.getSource("cam-pulse")) {
      map.addSource("cam-pulse", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    }
    if (map.getLayer("cam-pulse")) return;
    map.addLayer(
      {
        id: "cam-pulse", type: "circle", source: "cam-pulse",
        paint: { "circle-color": GLOW_COLOR, "circle-radius": 6, "circle-opacity": 0.45, "circle-blur": 0.6 },
      },
      map.getLayer("cam-halo") ? "cam-halo" : undefined,
    );
  }
  const pulseStartRef = useRef(0);
  function startPulse(map: mapboxgl.Map) {
    pulseStartRef.current = performance.now();
    const tick = (now: number) => {
      if (!mapRef.current) return;
      if (map.getSource("cam-pulse")) {
        const feats = walledRef.current.map((w) => ({
          type: "Feature" as const,
          properties: { source: w.source },
          geometry: { type: "Point" as const, coordinates: [w.lng, w.lat] },
        }));
        try {
          (map.getSource("cam-pulse") as mapboxgl.GeoJSONSource).setData({
            type: "FeatureCollection",
            features: feats,
          });
        } catch {
          /* ignore */
        }
        const t = ((now - pulseStartRef.current) % 1800) / 1800;
        const z = map.getZoom();
        const base = z < 9 ? 6 : z < 13 ? 10 : 16;
        setPaint(map, "cam-pulse", "circle-radius", base + base * 1.3 * t);
        setPaint(map, "cam-pulse", "circle-opacity", 0.55 * (1 - t));
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // ---- popup ----
  function featureToCam(f: mapboxgl.GeoJSONFeature): CctvProps {
    const p = (f.properties ?? {}) as Record<string, unknown>;
    const coords = (f.geometry as GeoJSON.Point).coordinates;
    return {
      CCTVID: String(p.CCTVID ?? ""),
      PositionLon: Number(coords[0] ?? 0),
      PositionLat: Number(coords[1] ?? 0),
      VideoStreamURL: String(p.VideoStreamURL ?? ""),
      VideoImageURL: p.VideoImageURL != null ? String(p.VideoImageURL) : undefined,
      RoadName: String(p.RoadName ?? ""),
      RoadDirection: String(p.RoadDirection ?? ""),
      source: String(p.source ?? ""),
      city: p.city != null ? String(p.city) : undefined,
    };
  }

  function openPopup(map: mapboxgl.Map, cam: CctvProps) {
    if (popupRef.current) popupRef.current.remove();
    const meta = sourceMeta(cam.source);
    const id = camId(cam);
    const isWalled = walledIdsRef.current.has(id);
    const snap = hasSnapshot(cam);
    const media = snap
      ? `<div class="pop-media" style="background-image:url('${escapeHtml(cam.VideoImageURL ?? "")}')"><div class="scan"></div></div>`
      : `<div class="pop-media" style="display:grid;place-items:center;color:var(--text-3);font-size:11px">點開看即時影像<div class="scan"></div></div>`;

    let footBtn: string;
    if (isWalled) {
      footBtn = `<button class="remove" data-action="remove">從牆面移除</button>`;
    } else if (modeRef.current === "route") {
      footBtn = `<button data-action="route">排這條路</button>`;
    } else {
      footBtn = `<button data-action="add">加入攝影機牆</button>`;
    }

    const html = `<div class="cam-popup ${meta.cls}">
      <div class="pop-head"><span class="sw"></span><span class="nm">${escapeHtml(cardTitle(cam))}</span><span class="badge">${meta.label}</span></div>
      ${media}
      <div class="pop-meta"><span>${cam.PositionLon.toFixed(4)}, ${cam.PositionLat.toFixed(4)}</span><span>${escapeHtml(cam.CCTVID)}</span></div>
      <div class="pop-foot">${footBtn}</div>
    </div>`;

    const popup = new mapboxgl.Popup({ closeOnClick: true, closeOnMove: false, offset: 14, maxWidth: "240px" })
      .setLngLat([cam.PositionLon, cam.PositionLat])
      .setHTML(html)
      .addTo(map);
    popupRef.current = popup;

    const btn = popup.getElement()?.querySelector("[data-action]");
    btn?.addEventListener("click", () => {
      const action = (btn as HTMLElement).dataset.action;
      if (action === "add") cbRef.current.onAdd(cam);
      else if (action === "route") cbRef.current.onRoute(cam);
      else if (action === "remove") cbRef.current.onRemove(id);
      popup.remove();
      popupRef.current = null;
    });
  }

  function updateStatus(map: mapboxgl.Map) {
    const c = map.getCenter();
    const ctr = document.getElementById("st-center");
    const zm = document.getElementById("st-zoom");
    if (ctr) ctr.textContent = `${c.lng.toFixed(3)}, ${c.lat.toFixed(3)}`;
    if (zm) zm.textContent = map.getZoom().toFixed(2);
  }

  // ---- react to prop changes ----
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !opts.data || !map.isStyleLoaded()) return;
    const src = map.getSource("cameras") as mapboxgl.GeoJSONSource | undefined;
    if (src) src.setData(opts.data);
    else {
      addCameraLayers(map);
      applyFilter(map);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.data]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    applyFilter(map);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.enabledSources]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || styleRef.current === opts.styleKey) return;
    styleRef.current = opts.styleKey;
    map.setStyle(STYLE_URLS[opts.styleKey]);
  }, [opts.styleKey]);

  // ---- imperative controls for React buttons ----
  const controls = {
    zoomIn: () => mapRef.current?.zoomTo((mapRef.current?.getZoom() ?? 8) + 1, { duration: 300 }),
    zoomOut: () => mapRef.current?.zoomTo((mapRef.current?.getZoom() ?? 8) - 1, { duration: 300 }),
    locate: () =>
      mapRef.current?.flyTo({ center: [120.95, 23.85], zoom: 7.4, duration: 1200, essential: true }),
    flyTo: (lng: number, lat: number) =>
      mapRef.current?.flyTo({
        center: [lng, lat],
        zoom: Math.max(14, mapRef.current?.getZoom() ?? 14),
        duration: 1000,
        essential: true,
      }),
  };

  return { containerRef, mapError, controls };
}
