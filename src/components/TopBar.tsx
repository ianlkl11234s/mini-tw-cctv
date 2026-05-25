import { SOURCE_ORDER, SOURCE_META, STYLE_LABEL, type MapStyleKey } from "../data/cctvTypes";
import type { Filters, Mode } from "../types";

interface Props {
  filters: Filters;
  onToggleFilter: (key: "all" | keyof Filters) => void;
  mode: Mode;
  setMode: (m: Mode) => void;
  styleKey: MapStyleKey;
  setStyle: (s: MapStyleKey) => void;
  onClear: () => void;
  wallCount: number;
}

const ALL_KEYS: MapStyleKey[] = ["roaming", "dark", "streets"];

export function TopBar({ filters, onToggleFilter, mode, setMode, styleKey, setStyle, onClear, wallCount }: Props) {
  const allOn = filters.freeway && filters.highway && filters.city;
  return (
    <div className="topbar">
      <div className="brand">
        <div className="glyph" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M3 8h13l4 3v6a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" stroke="#FFB779" strokeWidth="1.4" />
            <circle cx="9" cy="13" r="2.2" stroke="#FFB779" strokeWidth="1.4" />
            <path d="M16 11h2" stroke="#5BE3D1" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </div>
        <div>
          <h1>
            Mini CCTV TW <span className="mark">夜路漫遊</span>
          </h1>
          <p>台灣即時路況攝影機 · 即時影像牆</p>
        </div>
      </div>

      <div className="group">
        <span className="gl-label-tc">來源篩選</span>
        <button className={`chip cam-all ${allOn ? "active" : ""}`} onClick={() => onToggleFilter("all")} type="button">
          <span className="swatch" />
          全部
        </button>
        {SOURCE_ORDER.map((key) => (
          <button
            key={key}
            className={`chip cam-${key} ${filters[key] ? "active" : ""}`}
            onClick={() => onToggleFilter(key)}
            type="button"
          >
            <span className="swatch" />
            {SOURCE_META[key].label}
          </button>
        ))}
      </div>

      <div className="group">
        <span className="gl-label-tc">選擇模式</span>
        <div className="seg">
          <button className={mode === "pin" ? "on" : ""} onClick={() => setMode("pin")} type="button">
            手動釘選
          </button>
          <button className={mode === "route" ? "on" : ""} onClick={() => setMode("route")} type="button">
            沿路排列
          </button>
        </div>
        <button className="ghost-btn danger" onClick={onClear} disabled={wallCount === 0} type="button">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          </svg>
          清空牆
        </button>
      </div>

      <div className="spacer" />

      <div className="group" style={{ borderRight: "none" }}>
        <span className="gl-label-tc">底圖樣式</span>
        <div className="seg">
          {ALL_KEYS.map((key) => (
            <button key={key} className={styleKey === key ? "on" : ""} onClick={() => setStyle(key)} type="button">
              {STYLE_LABEL[key]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
