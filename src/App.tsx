import { useCallback, useEffect, useMemo, useState } from "react";
import "mapbox-gl/dist/mapbox-gl.css";
import { useCctvMap } from "./map/useCctvMap";
import { TopBar } from "./components/TopBar";
import { Legend } from "./components/Legend";
import { CameraWall } from "./components/CameraWall";
import { MapControls } from "./components/MapControls";
import { StatusBar } from "./components/StatusBar";
import { ExpandModal } from "./components/ExpandModal";
import { Toast, type ToastState } from "./components/Toast";
import { WALL_MAX, type MapStyleKey } from "./data/cctvTypes";
import { buildRoute, camId } from "./lib/cctv";
import type { CctvProps, Filters, Mode } from "./types";

const ALL_SOURCES: (keyof Filters)[] = ["freeway", "highway", "city"];

export default function App() {
  const [features, setFeatures] = useState<CctvProps[]>([]);
  const [geo, setGeo] = useState<GeoJSON.FeatureCollection | null>(null);
  const [filters, setFilters] = useState<Filters>({ freeway: true, highway: true, city: true });
  const [mode, setMode] = useState<Mode>("pin");
  const [styleKey, setStyleKey] = useState<MapStyleKey>("roaming");
  const [wall, setWall] = useState<CctvProps[]>([]);
  const [expanded, setExpanded] = useState<CctvProps | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  // load real data
  useEffect(() => {
    let alive = true;
    fetch("/geo/cctv.geojson")
      .then((r) => r.json())
      .then((g: GeoJSON.FeatureCollection) => {
        if (!alive) return;
        setGeo(g);
        setFeatures(g.features.map((f) => f.properties as unknown as CctvProps));
      })
      .catch((err) => console.error("載入 cctv.geojson 失敗", err));
    return () => {
      alive = false;
    };
  }, []);

  // streets → light theme on <body>
  useEffect(() => {
    document.body.dataset.style = styleKey;
  }, [styleKey]);

  // auto-hide toast
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1800);
    return () => window.clearTimeout(id);
  }, [toast]);

  const showToast = useCallback((msg: string, kind?: "ok" | "warn") => {
    setToast({ msg, kind, key: Date.now() });
  }, []);

  const counts = useMemo(() => {
    const c = { freeway: 0, highway: 0, city: 0 };
    for (const f of features) {
      if (f.source === "freeway") c.freeway++;
      else if (f.source === "highway") c.highway++;
      else if (f.source === "city") c.city++;
    }
    return c;
  }, [features]);

  const enabledSources = useMemo(
    () => ALL_SOURCES.filter((k) => filters[k]) as string[],
    [filters],
  );

  const walledIds = useMemo(() => new Set(wall.map((c) => camId(c))), [wall]);
  const walled = useMemo(
    () => wall.map((c) => ({ lng: c.PositionLon, lat: c.PositionLat, source: c.source })),
    [wall],
  );

  const addToWall = useCallback(
    (cam: CctvProps) => {
      setWall((prev) => {
        const id = camId(cam);
        if (prev.some((c) => camId(c) === id)) return prev;
        if (prev.length >= WALL_MAX) {
          showToast(`攝影機牆已達上限 (${WALL_MAX})`, "warn");
          return prev;
        }
        showToast("已加入攝影機牆", "ok");
        return [...prev, cam];
      });
    },
    [showToast],
  );

  const routeFill = useCallback(
    (cam: CctvProps) => {
      const list = buildRoute(cam, features);
      setWall(list.slice(0, WALL_MAX));
      showToast(`沿路排列：${cam.RoadName || "此路線"} ${list.length} 支`, "ok");
    },
    [features, showToast],
  );

  const removeCam = useCallback((id: string) => {
    setWall((prev) => prev.filter((c) => camId(c) !== id));
  }, []);

  const clearWall = useCallback(() => {
    setWall([]);
    showToast("牆面已清空", "ok");
  }, [showToast]);

  const toggleFilter = useCallback((key: "all" | keyof Filters) => {
    setFilters((prev) => {
      if (key === "all") {
        const allOn = prev.freeway && prev.highway && prev.city;
        const next = !allOn;
        return { freeway: next, highway: next, city: next };
      }
      return { ...prev, [key]: !prev[key] };
    });
  }, []);

  const { containerRef, mapError, controls } = useCctvMap({
    styleKey,
    enabledSources,
    data: geo,
    walled,
    walledIds,
    mode,
    onAdd: addToWall,
    onRoute: routeFill,
    onRemove: removeCam,
  });

  return (
    <>
      <div ref={containerRef} id="map" />
      <div className="vignette" />
      {mapError && (
        <div className="map-error">
          <div>
            <div className="icon">🗺️</div>
            <p>地圖無法載入</p>
            <p style={{ fontSize: 12 }}>{mapError}（此瀏覽器可能未啟用 WebGL）</p>
          </div>
        </div>
      )}

      <TopBar
        filters={filters}
        onToggleFilter={toggleFilter}
        mode={mode}
        setMode={setMode}
        styleKey={styleKey}
        setStyle={setStyleKey}
        onClear={clearWall}
        wallCount={wall.length}
      />

      <Legend counts={counts} />

      <CameraWall wall={wall} onExpand={setExpanded} onRemove={removeCam} />

      <MapControls onLocate={controls.locate} onZoomIn={controls.zoomIn} onZoomOut={controls.zoomOut} />

      <StatusBar styleKey={styleKey} />

      <div className="cam-hover-label" id="hover-label">
        <span className="sw" />
        <span className="nm">—</span>
      </div>

      <Toast toast={toast} />

      {expanded && <ExpandModal cam={expanded} onClose={() => setExpanded(null)} />}
    </>
  );
}
