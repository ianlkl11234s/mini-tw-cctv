import { WALL_MAX } from "../data/cctvTypes";
import { camId } from "../lib/cctv";
import type { CctvProps } from "../types";
import { CameraTile } from "./CameraTile";

interface Props {
  wall: CctvProps[];
  onExpand: (cam: CctvProps) => void;
  onRemove: (id: string) => void;
}

export function CameraWall({ wall, onExpand, onRemove }: Props) {
  return (
    <aside className="wall">
      <div className="wall-head">
        <h2>
          我的攝影機牆{" "}
          <span className="count">
            (<b>{wall.length}</b>/{WALL_MAX})
          </span>
        </h2>
        <span className="hint">
          <span className="pin" />
          點擊地圖上的攝影機即可加入牆面
        </span>
      </div>
      <div className="wall-body">
        {/* prompt tile */}
        <div className="tile empty">
          <div className="tile-head urb">
            <span className="swatch" />
            <span className="name">點選地圖上的攝影機</span>
          </div>
          <div className="tile-media">
            <div>
              <div className="play-circle">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
              <div className="empty-label">點此看即時畫面</div>
              <div className="empty-sub">CLICK A PIN TO ADD</div>
            </div>
          </div>
        </div>

        {wall.map((cam) => (
          <CameraTile key={camId(cam)} cam={cam} onExpand={onExpand} onRemove={onRemove} />
        ))}
      </div>
    </aside>
  );
}
