interface Props {
  onLocate: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

export function MapControls({ onLocate, onZoomIn, onZoomOut }: Props) {
  return (
    <div className="map-ctrls">
      <button title="定位到台灣中心" onClick={onLocate} type="button">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </svg>
      </button>
      <div className="group-btn">
        <button title="放大" onClick={onZoomIn} type="button">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
        <button title="縮小" onClick={onZoomOut} type="button">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M5 12h14" />
          </svg>
        </button>
      </div>
    </div>
  );
}
