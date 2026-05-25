/**
 * 來源 → 顏色 / 標籤 / CSS class 的單一真實來源。
 * 真實資料 source: freeway 國道 / highway 省道 / city 市區
 * 設計夜路漫遊配色：國道琥珀、省道金黃、市區青。
 */
export const SOURCE_META = {
  freeway: { label: "國道", core: "#FF8A3D", glow: "#FFB779", cls: "hwy" },
  highway: { label: "省道", core: "#F5C84B", glow: "#FFE38A", cls: "prv" },
  city: { label: "市區", core: "#5BE3D1", glow: "#9FF2E5", cls: "urb" },
} as const;

export type KnownSource = keyof typeof SOURCE_META;
export const SOURCE_ORDER: KnownSource[] = ["freeway", "highway", "city"];

export interface SourceMeta {
  label: string;
  core: string;
  glow: string;
  cls: string;
}

export function sourceMeta(source: string): SourceMeta {
  return (SOURCE_META as Record<string, SourceMeta>)[source] ?? {
    label: source || "其他",
    core: "#888888",
    glow: "#888888",
    cls: "urb",
  };
}

/** 攝影機牆同時上限 */
export const WALL_MAX = 12;

/** 縮圖快照輪詢間隔（毫秒） */
export const SNAPSHOT_REFRESH_MS = 10_000;

/** 三種底圖：夜遊 / 深色 都基於 dark-v11 在程式裡重新染色；街道用 streets-v12 */
export type MapStyleKey = "roaming" | "dark" | "streets";
export const STYLE_URLS: Record<MapStyleKey, string> = {
  roaming: "mapbox://styles/mapbox/dark-v11",
  dark: "mapbox://styles/mapbox/dark-v11",
  streets: "mapbox://styles/mapbox/streets-v12",
};
export const STYLE_LABEL: Record<MapStyleKey, string> = {
  roaming: "夜遊",
  dark: "深色",
  streets: "街道",
};
