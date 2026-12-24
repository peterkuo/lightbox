# lightbox 專案知識庫

> 最後壓縮日期：2026-12-25（初次整理）
> 本檔只記錄 `lightbox` 專案專屬的關鍵原則、決策與踩坑（壓縮後建議 ≤ 120 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

- **R053 分享按鈕位置**：本專案目前無分享按鈕。建議歸類為「純個人即時工具」，置於「？」說明頁頂端，維持主畫面僅「選圖／調光／鎖定」極簡操作，待使用者拍板後實作。
- **頁首品牌字在地化**：`index.html` 頁首目前固定顯示 `<strong dir="ltr">Lightbox</strong>`；`320px` 窄螢幕已併排 `v012 by TaiOne` 與三顆圖示，若改顯示長譯名（如 `Table lumineuse`、`Световой стол`）需先確認窄螢幕版面取捨。
- **R037 公開清單來源（`from=webApps`）**：`sw.js` 與 `site.js` 尚未辨識並清除 `from=webApps`（僅處理 `__launch`），待下次核准同步 Service Worker 結構時補齊。
- **R034 說明重點加粗**：`locales.js` 說明段落目前為純文字，待確認是否在 18 語系加入安全重點粗體（避免 raw `innerHTML`）。
- **`body { user-select: none }` 範圍**：目前 `.release` 與 `dialog` 已啟用 `user-select: text`；是否進一步將 `none` 限縮至畫布與按鍵區域待確認。

## 🏛️ 第一層：憲法原則（不可動底線）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。

- 手機與平板優先，定位為實體臨摹燈箱：打開即亮白透光，主操作維持極簡（選圖、調光、鎖定）；圖片工具 `#edit` 僅在有圖時出現。
- 同一視窗內鎖定與解鎖絕不改變底圖的位置與比例；放大後超出螢幕由容器裁切，避免行動瀏覽器撐大視窗並推走解鎖鍵。
- 圖片只在本機記憶體處理（單幀畫布長邊上限 `4096px`），不上傳、不保存、不打包進 `offline.html`；重載即清除。
- 沿用既有偏好儲存鍵 `webLightbox.language` 與舊版封存鍵前綴 `archive:webLightbox:<version>:`，更名（`/webLightbox/` → `/lightbox/`）不遷移舊鍵以免遺失使用者偏好。

## ⭐ 第二層：核心重點與現行決策（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-18`｜調光與防休眠｜滑桿僅調暗內容（10–100%），網頁無法調高系統亮度；鎖定時請求 Wake Lock 並於失敗或釋放時提示可能熄滅｜捨棄無聲音訊防休眠。
- `2026-12-18`｜解鎖與誤觸防護｜鎖定時 `unit.inert = true` 停用控制區，右上角低透明鎖頭須長按 1 秒（或按 Esc）解鎖，同時拒絕 SVG 上傳｜捨棄單擊解鎖以免臨摹誤觸。
- `2026-12-20`｜更新與快取隔離｜一般分頁自動查版（`browser` cache），主畫面／安裝版維持手動更新（`manual` cache）；區網 HTTP 無 SW 時不顯示手動更新按鈕；`v008` 啟用時為舊快取補抓缺漏的 `versions.js`｜捨棄合併快取。
- `2026-12-20`｜統計與隱私｜正式站以 GoatCounter 計數端點計單次瀏覽，固定路徑 `/lightbox/` 與標題，排除網址參數與離線使用｜捨棄第三方統計腳本。
- `2026-12-20`｜歷史版本封存｜`tools/history.mjs` 從已確認提交的 `offline.html` 封存並加入 CSP 與獨立儲存鍵，展開「？」歷史清單才按需載入｜捨棄預載歷史檔。
- `2026-12-21`｜路徑更名（v010）｜由 `/webLightbox/` 移至 `/lightbox/`，保留 Git 歷史、舊版封存與原偏好鍵；v011 README 改連既有 `/webApps/` 目錄。
- `2026-12-25`｜補齊 R042 署名與清單連結（v012）｜頁首版號後以純文字可選取顯示 `v012 by TaiOne`，說明底部加入另開分頁連結至 `https://peterkuo.github.io/webApps/`（含 18 語系與 `offline.html`）；僅被動 `<a href>` 放行於離線檢查。

### 踩坑與解法（防重踩）
- `2026-12-20`｜舊版 SW 換版缺檔｜先前背景程式更新頁面後可能未快取新增的 `versions.js` → 於 `sw.js` `activate` / `refresh` 補齊 `completeHistoryMenu()`，不推進安裝版號。
- `2026-12-20`｜鎖定放大圖撐開視窗｜放大圖片超出 `#plate` 若未裁切，行動瀏覽器可能擴大視窗並推走右上解鎖鍵 → `main` 使用 `overflow: clip`，鎖定時維持 `#plate` 在版面中作為變換原點。
- `2026-12-25`｜更名後測試腳本殘留舊檔名｜`v010` 將 `index.html` 下載檔名改為 `lightbox.html`，但 `tools/browser.cjs` 仍斷言 `webLightbox.html` → 已同步修正為 `lightbox.html`。
- `2026-12-25`｜`body { user-select: none }` 阻礙 R042 選字｜頁首 `#version` 原本無法選取複製 → 於 `.release` 明設 `user-select: text; -webkit-user-select: text;`。
- `2026-12-25`｜`offline.html` 離線檢查誤擋 R042 連結｜`tools/verify.mjs` 與 `tools/history.mjs` 原本禁止所有 `href=`／`src=` → 僅精確放行單一被動 `#moreApps` 外部清單連結，其餘外部屬性仍嚴格拒絕。

## 📥 第三層：近期討論收件區（待壓縮）

> 日常討論拍板、解坑、換題或點名記錄時自動追加於此；滿 10 則、超過 180 行、滿 30 天或里程碑完成時壓縮上移並清空。

（目前無）
