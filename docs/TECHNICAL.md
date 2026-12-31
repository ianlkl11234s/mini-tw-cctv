# Mini CCTV TW · 夜路漫遊

> 這是給維護者看的技術文件，專案介紹請看 [README](../README.md)。

台灣即時路況攝影機的獨立瀏覽小站。在地圖上挑攝影機，並排成一面「攝影機牆」同時看多路路況。
從 [Mini Taiwan Pulse](https://github.com/ianlkl11234s/mini-taiwan-pulse) 的 CCTV 圖層抽出，採用「夜路漫遊」視覺設計（claude.ai/design 稿）。

> 互動規格見 [`SPEC.md`](../SPEC.md)。**所有點位與影像皆為真實資料**（交通部 TDX），無模擬。

## 技術棧

React 19 + TypeScript + Vite（port 3722）· Mapbox GL JS v3

## 開發

```bash
npm install
cp .env.example .env   # 填入 VITE_MAPBOX_TOKEN
npm run dev            # http://localhost:3722
npx tsc -b             # 型別檢查
npm run build          # tsc -b + vite build
```

## 資料

- `public/geo/cctv.geojson`（**6,129 真實點位**，交通部 TDX：國道 / 省道 / 市區）
- 點位半動態（季度重跑），影像 URL 即時
- 重建腳本在 `../taipei-gis-analytics/pipelines/transportation/cctv/01_build_cctv.py`

## 視覺設計（夜路漫遊）

- **三種底圖**：夜遊（dark-v11 在程式裡重新染色，公路發琥珀光、隱藏雜亂 POI）／深色／街道
- **街道 = 白天** → 整套 UI 切換為 light theme（藍色 accent #2A6FDB）
- **點位**：兩層光暈（halo + bright core），國道琥珀 / 省道金黃 / 市區青；牆上相機有脈衝動畫
- 玻璃化頂列、左側帶計數圖例、右側攝影機牆、底部 LIVE 狀態列、玻璃 popup、hover label、toast

## 架構

| 檔案 | 職責 |
|---|---|
| `src/map/useCctvMap.ts` | Mapbox 建圖、夜遊染色 skin、halo/core/hit 點位、pulse、玻璃 popup、篩選、底圖切換、狀態列 |
| `src/lib/cctv.ts` | 卡片標題、沿路排序、唯一鍵、快照判斷 |
| `src/data/cctvTypes.ts` | 來源顏色/標籤/class、上限、底圖 style（單一真實來源）|
| `src/components/TopBar.tsx` | 品牌 / 來源篩選 chips（多選）/ 模式 / 清空 / 底圖切換 |
| `src/components/CameraWall.tsx` + `CameraTile.tsx` | 攝影機牆（上限 12）+ 卡片（真實快照輪詢 10s）|
| `src/components/CctvStreamView.tsx` | 放大檢視 live 串流決策樹（國道 iframe / 省道 img / fallback）|
| `src/components/{Legend,MapControls,StatusBar,Toast,ExpandModal}.tsx` | 圖例 / 控制鈕 / 狀態列 / 提示 / 放大 |

## 影像策略（全真實）

- **牆格縮圖**：有靜態快照（多為省道）→ `<img>` 每 10 秒輪詢真實影像；無快照（國道 MJPEG / 市區 HLS）→「點此看即時畫面」affordance
- **放大檢視**：跑連續真實 live。國道 HTTP/2 multipart MJPEG 必須 `<iframe>`；省道 `<img>`；被擋（http 混合內容 / 內網 IP / X-Frame-Options）→ 文字 fallback + 在新分頁開啟
- 不使用任何模擬 / 程序生成的假影像

## 互動模式

- **手動釘選**：點地圖攝影機 → 玻璃 popup → 加入牆（再點移除）
- **沿路排列**：點一台 → popup「排這條路」→ 同路沿經緯度排前後共 12 台

## Phase

- **Phase 1（本版）**：夜路漫遊三底圖 + 手動釘選 + 沿路排列 + 真實快照/串流 + 放大檢視
- **Phase 2**：地圖框選、附近 N 個、「我的牆」localStorage、搜尋
