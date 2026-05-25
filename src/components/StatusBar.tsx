import { useEffect, useState } from "react";
import { STYLE_LABEL, type MapStyleKey } from "../data/cctvTypes";

interface Props {
  styleKey: MapStyleKey;
}

/** 視角 / 縮放由 map hook 以 id 直接寫入 #st-center / #st-zoom；時鐘與樣式由 React 控制 */
export function StatusBar({ styleKey }: Props) {
  const [clock, setClock] = useState("--:--:--");
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      const p = (n: number) => String(n).padStart(2, "0");
      setClock(`${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="statusbar">
      <span className="live-pip" />
      <span>LIVE</span>
      <span className="sep" />
      <span>
        視角 <b id="st-center">—</b>
      </span>
      <span className="sep" />
      <span>
        縮放 <b id="st-zoom">—</b>
      </span>
      <span className="sep" />
      <span>
        <b>{STYLE_LABEL[styleKey]}</b> · <b>{clock}</b>
      </span>
    </div>
  );
}
