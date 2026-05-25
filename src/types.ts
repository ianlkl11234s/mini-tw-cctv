/** cctv.geojson 每個 feature 的 properties（來源：交通部 TDX） */
export interface CctvProps {
  CCTVID: string;
  PositionLon: number;
  PositionLat: number;
  VideoStreamURL: string;
  VideoImageURL?: string;
  RoadName: string;
  RoadDirection: string;
  /** freeway 國道 / highway 省道 / city 市區 */
  source: string;
  city?: string;
  SurveillanceDescription?: string;
}

/** 攝影機牆的填充模式 */
export type Mode = "pin" | "route";

/** 來源篩選的開關狀態 */
export interface Filters {
  freeway: boolean;
  highway: boolean;
  city: boolean;
}
