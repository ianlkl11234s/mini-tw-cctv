# Mini CCTV TW

**在台灣地圖上挑路況攝影機，把好幾台排在一起看。**

點一台攝影機，就能加進你的「攝影機牆」，最多放 12 台。介面只有中文。

[English](README.md) · **繁體中文** · [回報問題](https://github.com/ianlkl11234s/mini-tw-cctv/issues)

這是一個小實驗，沒有公開網站。它是從 [Mini Taiwan Pulse](https://mini-taiwan-pulse.itsmigu.com/)（[程式碼](https://github.com/ianlkl11234s/mini-taiwan-pulse)）的道路攝影機圖層抽出來的。想在線上看路況攝影機，請到那裡。

## 你可以做什麼

- **找攝影機**：約 6,100 台，分布在國道、省道和市區道路。
- **篩選**：三種道路可以分別顯示或隱藏。
- **釘選**：一台一台加到牆上。
- **沿路看**：選一台，牆面就會填入同一條路上鄰近的攝影機。
- **放大**：放大某一台，看它的即時畫面。
- **換底圖**：夜遊、深色、街道三種。

## 使用前請先知道

- **不是每一格都有畫面。** 約 2,500 台提供靜態截圖，每 10 秒更新一次。其他的要放大才能看。
- **有些攝影機在這裡看不到。** 可能是來源禁止嵌入，也可能是網址從外部連不到。你可以試著在新分頁開啟串流。
- **攝影機清單可能過時。** 清單是存在這個 repo 裡的檔案，不會自動更新。

請不要用這個程式做駕駛或安全相關的決定。

## 資料從哪裡來

| 資料 | 來源 |
|---|---|
| 攝影機位置和串流網址 | 交通部 TDX 運輸資料流通服務 |
| 畫面 | 直接從各攝影機管理單位的主機載入 |
| 底圖 | Mapbox |

## 怎麼做到的

- **不同來源用不同播放方式**：國道影像是 MJPEG（連續的 JPEG 圖片串流），放進圖片標籤只會一片黑。國道改用內嵌框架；其他先當圖片載入，[6 秒沒有畫面就改用框架](src/components/CctvStreamView.tsx)。
- **一面牆不用同時開 12 路直播**：每一格[每 10 秒抓一張新截圖](src/components/CameraTile.tsx)，網址加上時間，避免瀏覽器沿用舊圖。放大某一格才播即時影像。
- **看不到時說明原因**：有些網址在網頁上本來就播不出來，例如內網位址。程式[先檢查網址](src/components/CctvStreamView.tsx)，直接顯示原因，不留一個空框。
- **不靠里程資料也能沿路排**：取路名和方向相同的攝影機，看南北和東西哪邊跨得比較長，就[照那個方向排序](src/lib/cctv.ts)，以你選的那台為中心最多取 12 台。彎曲的道路可能排錯順序。
- **用一般底圖改出夜間風格**：程式[逐層替 Mapbox 深色地圖重新上色](src/map/useCctvMap.ts)，讓主要道路發出琥珀色的光。

## 在自己的電腦執行

你需要 [Node.js](https://nodejs.org) 20 以上版本，以及免費的 [Mapbox](https://account.mapbox.com/) access token（載入地圖用的金鑰）。**沒有 token 就看不到地圖，也無法挑攝影機。**

```bash
git clone --depth 1 https://github.com/ianlkl11234s/mini-tw-cctv.git
cd mini-tw-cctv
npm ci
cp .env.example .env
npm run dev
```

執行 `npm run dev` 之前，先把 token 填進 `.env` 的 `VITE_MAPBOX_TOKEN`。然後打開 http://localhost:3722。

使用 React、TypeScript、Vite 和 Mapbox GL JS 製作。設計和檔案結構請看[技術文件](docs/TECHNICAL.md)和[產品規格](SPEC.md)。

## 授權

這個 repo 目前還沒有授權條款。你可以閱讀程式碼；如果想拿去使用，請[先詢問](https://github.com/ianlkl11234s/mini-tw-cctv/issues)。

---

Migu 的個人專案。歡迎到 [Threads](https://www.threads.com/@ianlkl1314) 打招呼。
