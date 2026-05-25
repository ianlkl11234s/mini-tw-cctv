interface Props {
  counts: { freeway: number; highway: number; city: number };
}

export function Legend({ counts }: Props) {
  const total = counts.freeway + counts.highway + counts.city;
  const fmt = (n: number) => (n > 0 ? n.toLocaleString() : "—");
  return (
    <div className="legend">
      <h3>圖例 / Legend</h3>
      <div className="legend-row hwy">
        <span className="dot" />
        <span className="label">國道</span>
        <span className="count">{fmt(counts.freeway)}</span>
      </div>
      <div className="legend-row prv">
        <span className="dot" />
        <span className="label">省道</span>
        <span className="count">{fmt(counts.highway)}</span>
      </div>
      <div className="legend-row urb">
        <span className="dot" />
        <span className="label">市區</span>
        <span className="count">{fmt(counts.city)}</span>
      </div>
      <div className="legend-total">
        <span>即時點位</span>
        <b>{total > 0 ? total.toLocaleString() : "—"}</b>
      </div>
    </div>
  );
}
