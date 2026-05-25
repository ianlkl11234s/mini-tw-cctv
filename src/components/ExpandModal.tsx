import { useEffect } from "react";
import { sourceMeta } from "../data/cctvTypes";
import { cardTitle } from "../lib/cctv";
import type { CctvProps } from "../types";
import { CctvStreamView } from "./CctvStreamView";

interface Props {
  cam: CctvProps;
  onClose: () => void;
}

/** 放大檢視：跑連續 live 串流（國道 iframe / 省道 img / fallback） */
export function ExpandModal({ cam, onClose }: Props) {
  const meta = sourceMeta(cam.source);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className={`modal-head ${meta.cls}`}>
          <span className="sw" />
          <div className="modal-title">
            <strong>{cardTitle(cam)}</strong>
            <small>
              {meta.label} · {cam.CCTVID}
            </small>
          </div>
          <button className="modal-close" onClick={onClose} type="button">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
              <path d="M6 6l12 12M6 18L18 6" />
            </svg>
          </button>
        </div>
        <CctvStreamView
          streamUrl={cam.VideoStreamURL}
          imageUrl={cam.VideoImageURL}
          source={cam.source}
          accentColor={meta.core}
        />
        {cam.SurveillanceDescription && <p className="modal-desc">{cam.SurveillanceDescription}</p>}
      </div>
    </div>
  );
}
