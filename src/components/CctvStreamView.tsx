import { useEffect, useMemo, useRef, useState } from "react";

interface Props {
  /** VideoStreamURL — MJPEG 串流（freeway/highway/部分 city）或 HTML 播放頁（北市/桃園/台中等 city） */
  streamUrl: string;
  /** VideoImageURL — 部分 highway/city 提供的靜態快照，當 img 來源時優先 */
  imageUrl?: string;
  /** freeway / highway / city — 影像來源分流提示，逐支仍以 runtime fallback 為準 */
  source?: string;
  /** 主色 accent */
  accentColor: string;
}

/** 已確認帶 X-Frame-Options: SAMEORIGIN 的 host，iframe 會被瀏覽器擋掉，直接走文字 fallback */
const XFO_BLOCKLIST = ["atis.ntpc.gov.tw"];

/** 私網 IP host（外部無法存取） */
const PRIVATE_IP_RE = /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/;

type Stage = "img" | "iframe" | "text";

interface Decision {
  blockedReason: string | null;
  imgSrc: string;
  iframeBlocked: boolean;
  host: string;
}

function decide(streamUrl: string, imageUrl: string | undefined): Decision {
  const isHttps = typeof window !== "undefined" && window.location.protocol === "https:";
  let host = "";
  try {
    host = new URL(streamUrl).hostname;
  } catch {
    host = "";
  }

  let blockedReason: string | null = null;
  if (streamUrl.startsWith("wss://")) {
    blockedReason = "此攝影機為 WebSocket 串流，無法內嵌";
  } else if (isHttps && streamUrl.startsWith("http://")) {
    blockedReason = "無法顯示（來源為非加密 http，瀏覽器封鎖）";
  } else if (PRIVATE_IP_RE.test(host)) {
    blockedReason = "此攝影機為內網位址，外部無法存取";
  }

  return {
    blockedReason,
    imgSrc: imageUrl && imageUrl.length > 0 ? imageUrl : streamUrl,
    iframeBlocked: XFO_BLOCKLIST.includes(host),
    host,
  };
}

/**
 * - 明確不可能 → text
 * - 國道（freeway）MJPEG 走 HTTP/2 multipart，<img> 無法解碼會靜默黑畫面（onError 也不觸發），
 *   但 <iframe> 子文件導航可正常渲染 → 直接 iframe
 * - 其餘 → 先試 <img>（MJPEG/JPEG 可顯示），失敗再 fallback
 */
function initialStage(decision: Decision, source?: string): Stage {
  if (decision.blockedReason) return "text";
  if (source === "freeway") return decision.iframeBlocked ? "text" : "iframe";
  return "img";
}

const BOX_STYLE: React.CSSProperties = {
  width: "100%",
  aspectRatio: "16 / 9",
  borderRadius: 6,
  overflow: "hidden",
  background: "#0a0a0a",
  border: "1px solid rgba(255,255,255,0.08)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  position: "relative",
};

export function CctvStreamView({ streamUrl, imageUrl, source, accentColor }: Props) {
  const decision = useMemo(() => decide(streamUrl, imageUrl), [streamUrl, imageUrl]);

  const [stage, setStage] = useState<Stage>(() => initialStage(decision, source));
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setStage(initialStage(decision, source));
    setImgLoaded(false);
  }, [streamUrl, imageUrl, source, decision]);

  // 6 秒內沒 onLoad 也沒 onError（HTTP/2 multipart 等）→ 視為失敗轉 iframe（或 text）
  useEffect(() => {
    if (stage !== "img" || imgLoaded) return;
    const t = window.setTimeout(() => {
      setStage(decision.iframeBlocked ? "text" : "iframe");
    }, 6000);
    return () => window.clearTimeout(t);
  }, [stage, imgLoaded, decision.iframeBlocked]);

  // unmount 時切斷 MJPEG 長連線
  useEffect(() => {
    const el = imgRef.current;
    return () => {
      if (el) {
        try {
          el.src = "";
          el.removeAttribute("src");
        } catch {
          /* noop */
        }
      }
    };
  }, [stage]);

  const openLink = (
    <a
      href={streamUrl}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: "inline-block",
        marginTop: 8,
        color: accentColor,
        fontSize: 12,
        textDecoration: "underline",
        wordBreak: "break-all",
      }}
    >
      在新分頁開啟原始串流 ↗
    </a>
  );

  const textFallback = (msg: string) => (
    <div style={BOX_STYLE} data-cctv-source={source}>
      <span
        style={{
          fontSize: 12,
          color: "rgba(255,255,255,0.55)",
          textAlign: "center",
          padding: "0 16px",
          lineHeight: 1.5,
        }}
      >
        {msg}
      </span>
    </div>
  );

  if (stage === "text") {
    const msg =
      decision.blockedReason ??
      (decision.iframeBlocked
        ? "此攝影機播放頁禁止內嵌，請於新分頁開啟"
        : "無法載入即時畫面，請於新分頁開啟");
    return (
      <div>
        {textFallback(msg)}
        {openLink}
      </div>
    );
  }

  if (stage === "iframe") {
    if (decision.iframeBlocked) {
      return (
        <div>
          {textFallback("此攝影機播放頁禁止內嵌，請於新分頁開啟")}
          {openLink}
        </div>
      );
    }
    return (
      <div>
        <div style={BOX_STYLE} data-cctv-source={source}>
          <iframe
            src={streamUrl}
            title="CCTV 即時畫面"
            loading="lazy"
            sandbox="allow-scripts allow-same-origin"
            style={{ width: "100%", height: "100%", border: 0 }}
          />
        </div>
        {openLink}
      </div>
    );
  }

  // stage === "img"
  return (
    <div>
      <div style={BOX_STYLE} data-cctv-source={source}>
        {!imgLoaded && (
          <span style={{ position: "absolute", fontSize: 12, color: "rgba(255,255,255,0.4)" }}>
            載入中…
          </span>
        )}
        <img
          ref={imgRef}
          src={decision.imgSrc}
          alt="CCTV 即時畫面"
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            setImgLoaded(false);
            setStage(decision.iframeBlocked ? "text" : "iframe");
          }}
          style={{
            maxWidth: "100%",
            maxHeight: "100%",
            objectFit: "contain",
            opacity: imgLoaded ? 1 : 0,
            transition: "opacity 0.2s ease",
          }}
        />
      </div>
      {openLink}
    </div>
  );
}
