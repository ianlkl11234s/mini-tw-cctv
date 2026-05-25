import { WALL_MAX } from "../data/cctvTypes";
import type { CctvProps } from "../types";

/** 攝影機唯一鍵（CCTVID 為主，缺則退串流 URL / 座標） */
export function camId(p: CctvProps): string {
  return p.CCTVID || p.VideoStreamURL || `${p.PositionLon},${p.PositionLat}`;
}

const DIR_LABEL: Record<string, string> = { N: "北上", S: "南下", E: "東向", W: "西向" };
export function dirLabel(d: string): string {
  return DIR_LABEL[d] ?? (d || "");
}

/** 從 CCTVID 嘗試解析里程（純標題裝飾，排序與定位一律用經緯度）。無則回空字串 */
export function parseKm(id: string): string {
  const m = id.match(/-(\d{1,3})\.(\d{3})-/);
  if (!m) return "";
  return `${m[1]}K+${m[2]}`;
}

/** 卡片標題：道路 + 方向 + （可選）里程 */
export function cardTitle(p: CctvProps): string {
  const parts: string[] = [p.RoadName || p.CCTVID || "攝影機"];
  const d = dirLabel(p.RoadDirection);
  if (d) parts.push(d);
  const km = parseKm(p.CCTVID || "");
  if (km) parts.push(km);
  return parts.join("  ");
}

/** 快照 URL 是否有效 */
export function hasSnapshot(p: CctvProps): boolean {
  const u = p.VideoImageURL;
  return !!u && u !== "null" && u !== "undefined" && u.length > 0;
}

/**
 * 沿路排列：取同一條路（同方向優先）所有攝影機，依主軸（經或緯，看哪個方向跨度大）排序，
 * 再以點選的攝影機為中心抓前後共 WALL_MAX 個。
 */
export function buildRoute(clicked: CctvProps, all: CctvProps[]): CctvProps[] {
  const road = clicked.RoadName;
  if (!road) return [clicked];

  let group = all.filter((f) => f.RoadName === road && f.RoadDirection === clicked.RoadDirection);
  if (group.length < 2) group = all.filter((f) => f.RoadName === road);
  if (group.length === 0) return [clicked];

  const lats = group.map((g) => g.PositionLat);
  const lons = group.map((g) => g.PositionLon);
  const latSpread = Math.max(...lats) - Math.min(...lats);
  const lonSpread = Math.max(...lons) - Math.min(...lons);
  const byLat = latSpread >= lonSpread;

  const sorted = [...group].sort((a, b) =>
    byLat ? a.PositionLat - b.PositionLat : a.PositionLon - b.PositionLon,
  );
  if (sorted.length <= WALL_MAX) return sorted;

  const key = camId(clicked);
  let idx = sorted.findIndex((g) => camId(g) === key);
  if (idx < 0) idx = 0;
  let start = Math.max(0, idx - Math.floor(WALL_MAX / 2));
  const end = Math.min(sorted.length, start + WALL_MAX);
  start = Math.max(0, end - WALL_MAX);
  return sorted.slice(start, end);
}
