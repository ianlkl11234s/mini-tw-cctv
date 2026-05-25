import { useEffect, useState } from "react";
import { SNAPSHOT_REFRESH_MS, sourceMeta } from "../data/cctvTypes";
import { camId, cardTitle, hasSnapshot } from "../lib/cctv";
import type { CctvProps } from "../types";

interface Props {
  cam: CctvProps;
  onExpand: (cam: CctvProps) => void;
  onRemove: (id: string) => void;
}

/** 真實快照輪詢；無快照 / 載入失敗 → 顯示「點此看即時畫面」play affordance */
function Media({ cam, onExpand }: { cam: CctvProps; onExpand: () => void }) {
  const snap = hasSnapshot(cam);
  const [src, setSrc] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!snap) return;
    const base = cam.VideoImageURL ?? "";
    const sep = base.includes("?") ? "&" : "?";
    setFailed(false);
    const bump = () => setSrc(`${base}${sep}_t=${Date.now()}`);
    bump();
    const id = window.setInterval(bump, SNAPSHOT_REFRESH_MS);
    return () => window.clearInterval(id);
  }, [cam.VideoImageURL, snap]);

  const showReal = snap && !failed;
  const shortId = cam.CCTVID ? cam.CCTVID.replace(/^CCTV-?/i, "").slice(0, 14) : "CAM";

  return (
    <div className="tile-media" onClick={onExpand} role="button" tabIndex={0}>
      {showReal && (
        <img className="tile-real" src={src} alt="CCTV" onError={() => setFailed(true)} />
      )}
      {!showReal && (
        <div className="play-hint">
          <div className="pc">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      )}
      <div className="scan" />
      <div className="corner tl" />
      <div className="corner tr" />
      <div className="corner bl" />
      <div className="corner br" />
      <div className="stamp">CAM · {shortId}</div>
      <a
        className="open-btn"
        href={cam.VideoStreamURL}
        target="_blank"
        rel="noopener noreferrer"
        title="開啟原始串流"
        onClick={(e) => e.stopPropagation()}
      >
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 17L17 7M9 7h8v8" />
        </svg>
      </a>
    </div>
  );
}

export function CameraTile({ cam, onExpand, onRemove }: Props) {
  const meta = sourceMeta(cam.source);
  return (
    <div className="tile">
      <div className={`tile-head ${meta.cls}`}>
        <span className="swatch" />
        <span className="name" title={cardTitle(cam)}>
          {cardTitle(cam)}
        </span>
        <span className="live">REC</span>
        <button className="tile-icon" title="放大看即時影像" onClick={() => onExpand(cam)} type="button">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 14v6h6M20 10V4h-6M14 4l6 6M10 20l-6-6" />
          </svg>
        </button>
        <button className="tile-icon" title="從牆面移除" onClick={() => onRemove(camId(cam))} type="button">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
            <path d="M6 6l12 12M6 18L18 6" />
          </svg>
        </button>
      </div>
      <Media cam={cam} onExpand={() => onExpand(cam)} />
    </div>
  );
}
