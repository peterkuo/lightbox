# lightbox 接手紀錄

## v015 依 REVIEW.md 完成 Top 3 體驗修繕與防誤觸（2026-12-26）

- **`#remove` 4 秒 Undo 防誤觸復原（R099）**：點擊 `#edit` 內的 `#remove` 時保留原畫布快照與 `view` 狀態 4 秒，於 `#notice` 呈現「已移除底圖」與 ≥ 44px 高對比琥珀「復原」鈕（`.notice-action`）；逾時、載入新圖或鎖定時自動歸零釋放記憶體。`#remove` 與 `#fit` 左間距由 `7px` 拉大至 `14px` 並加上淡紅警示 hover/active 色。
- **桌面拖放開圖、旋轉保留縮放與方向鍵微調**：為未鎖定的 `#plate` 補上 Drag & Drop 載圖（含虛線琥珀框 `.dropping` 視覺回饋，複用 `loadImageFile` 解碼與 4096px 記憶體上限）；修正 `#rotate` 不再呼叫 `fit()` 洗掉縮放比（保留 `view.zoom` 並將 `(view.x, view.y)` 順時針旋轉 90° 後 `draw()`）；新增雙擊畫布重置置中；方向鍵微調提升至全域監聽（避開輸入元件），點擊編輯鈕後不再失焦失效；滑桿刻度 `.track::before` 改為 `calc(100% / 18)` 精準對齊每 5% 亮度。
- **「？」說明彈窗階層減法與 `#fit` 圖示重繪**：`#fit` 改為圓角畫框＋中央十字準心圖示以區別 `#expand` 全螢幕；`<dialog>` 第一層精簡為分享、教學、離線下載與安裝指引，將 `#update`、`browserUpdates`、`#updateStatus`、白話線上瀏覽計數（移除 `site.js` 顯示的 `GoatCounter` 技術字眼）與 `<details id="versions">` 收斂進單一折疊 `<details id="aboutDetails">`；補齊 18 語系 `cleared`/`undo`/`aboutSection` 鍵值。
- **驗證結果**：`node tools/offline.mjs` 重建 `v015` 單檔；`node --test tools/verify.mjs` **14/14 PASS**；`stability-lint lightbox` **0 error(s), 0 warn(s)**；`stability-smoke lightbox` **5/5 gates PASS**。

## v014 R2 規範升級、防禦性穩健化、UI 打磨與 CI（2026-12-25）

- **四層知識庫**：將 [KNOWLEDGE.md](KNOWLEDGE.md) 升級為 `webapp-kit` `d6540e5` 最新四層結構（保留既有憲法原則、補入給人看的技術真相與決策依據，精簡 ≤ 150 行）。
- **防禦性前端穩健性**：
  - `app.js`：`webLightbox.language` 讀寫包 `try/catch` 並支援 `schemaVersion: 1` JSON 格式（相容遷移舊純字串、損毀 JSON 安全降級不白屏）；遵循 `history.mjs` 隔離正則，僅使用字面 `getItem`/`setItem`/`removeItem`。
  - 新增全域 `window.error`（略過 benign `ResizeObserver loop`）與 `unhandledrejection`（略過 `AbortError`）逃生出口 `#recovery`（含 18 語系翻譯、`重設設定` 移除 `storageKey` 後重載、`重新載入` 兩顆 ≥ 44px 按鈕，正常畫面隱藏）。
  - `file.onchange` 補上 `getContext('2d')` 空值防護；確認零外部執行期 CDN 依賴（Zero CDN Drift）。
- **系列一致性、R053 微互動與 UI 打磨**：
  - `style.css` 導入共用 CSS Design Tokens（`--bg`、`--surface`、`--ink`、`--ink-muted`、`--accent`、`--accent-warm`、`--accent-glow`、`--line`、`--radius`、`--tap-min: 44px`）、`@media (prefers-reduced-motion: reduce)`（長按鎖頭仍保留無動畫琥珀填滿視覺回饋）；`.byline` 對比度由 `#706f67`（4.20:1）提升為 `#5b5c55`（5.57:1，符合 WCAG AA）。
  - R053 `#share`（置於「？」說明頁頂端，維持主畫面極簡）：複製成功改為 `<dialog>` top-layer 內 `position: fixed` `#shareToast`，不擠動任何排版且約 1.8 秒自動淡出；剪貼簿不可用時降級顯示可點擊全選的 `input.share-url`（不含私人參數）。
  - 補齊 `?` 快捷鍵開啟說明（配合原生 `Esc` 關閉、`Ctrl/⌘+S` 下載離線單檔）；打磨對話框頂列分隔線、backdrop blur、懸浮 `#edit` 毛玻璃工具列、`#offline` 排版與滑桿按壓光環。
  - `index.html` 補齊 `og:type`、`og:title`、`og:description`（`og:url`、`og:image` 僅放線上 `web:head`，避免進入 `offline.html`）。
- **CI 與舊版封存**：新增 `.github/workflows/verify.yml` 與 `tools/smoke.mjs`（支援桌面/手機無頭煙霧測試與 `--url` 線上檢查，`verify.mjs` 擴充覆蓋 OG、Design Tokens、`prefers-reduced-motion`、`schemaVersion`、逃生出口、`?` 快捷鍵與 `#shareToast`）；以 `tools/history.mjs` 封存 `v013`（`3b69735`）至 `history/v013.html` 並重建 `v014` `offline.html`。
- **驗證結果**：`node --test tools/verify.mjs` **14/14 PASS**；無頭 Edge CDP 驗證 `1280×800`、`390×844`、`320×568` × 18 語系（含展開歷史版本、`?`/`Esc`、`#share` 1.8s 不擠版面 Toast 與備援輸入框、`schemaVersion: 1`/舊字串/損毀 JSON、上傳/縮放/旋轉/鎖定解鎖穩定度/調光/清除、`#recovery` 逃生出口與 `file:// offline.html`）全部 PASS，0 `console.error`/0 `pageerror`/0 失敗請求/0 水平溢位。
- **待測與下一步**：實機待測 iPhone/iPad Safari 與 Android Chrome；本輪不修改 `webApps` 公開清單（由協調者統一批次同步）。

## v013 專家收斂與穩定性修補（2026-12-25）

- **穩定性修補**：`app.js` `draw()` 新增 `if (!w || !h) return;` 防止視窗最小化／背景化觸發 `0×0` 尺寸回呼而重置使用者對齊好的底圖位移；`file.onchange` 補上 `0×0` 損壞圖檔防護；`sw.js` 與 `site.js` 補齊 **R037**（從公開清單帶 `from=webApps` 開啟時強制走瀏覽器自動更新快取並清除 `from`/`__launch` 參數）。
- **零干擾規範補齊**：**R053** 分享按鈕置於「？」說明頁頂端（原生 `navigator.share` → 剪貼簿複製 → 可選取網址備援，主畫面維持「選圖／調光／鎖定」）；**R034** 18 語系使用說明以安全 DOM 粗體渲染重點（零 `innerHTML`）；頁首 `#brand` 隨 18 語系切換並以 `text-overflow: ellipsis` 兼顧 `320px` 窄螢幕；`user-select: none` 僅限縮於 `#plate` 與觸控控制區。
- **驗證結果**：`node tools/offline.mjs` 重建 `v013` 單檔；`node --test tools/verify.mjs` **14/14 PASS**（含 R037、R053、R034、R042 測試）；無頭 Edge CDP 確認 `0` 筆 `console.error`/`pageerror`/失敗請求，`1280×800`、`390×844`、`320×568` × 18 語系無溢位/折行/裁切，`file:// offline.html` 運作正常。
- **待測與下一步**：實機待測 iPhone/iPad Safari 與 Android Chrome；v013 已提交並推送至正式站，公開目錄待 `node tools/publish-app.mjs lightbox --sync` 同步完成。

## v012 規範檢查、修補與發布（2026-12-25）

- 補齊 **R042**：頁首版號旁同一行加入獨立、可選取複製之純文字 `by TaiOne`（`v012 by TaiOne`，`.release` 設 `user-select: text`、`dir="ltr"`，未改 `version.js` 版號格式）；「？」說明底部加入另開分頁連結 `https://peterkuo.github.io/webApps/`（18 語系翻譯、`aria-label` 註明另開分頁、無網址參數轉傳，亦保留於 `offline.html`）。
- 更新 `tools/verify.mjs` 與 `tools/history.mjs` 僅精確放行上述單一被動 `#moreApps` 連結，仍嚴格拒絕其他 `href=`/`src=`；`tools/history.test.mjs` 補測拒絕任意外部連結；`tools/history.mjs` 單檔下載檔名同步改為 `lightbox-<version>.html`（保留 `archive:webLightbox:<version>:` 隔離鍵不遷移）。
- 修正 `tools/browser.cjs` 殘留的舊下載檔名斷言（`webLightbox.html` → `lightbox.html`）。
- 新增 [KNOWLEDGE.md](KNOWLEDGE.md) 記錄專案憲法原則、決策、踩坑與待討論項目；依 `publishing.md` 編至 `v012` 並重建 `offline.html`。
- **測試方式與結果**：執行 `node tools/offline.mjs`、`node --test tools/verify.mjs`（14/14 PASS），並以無頭 Edge CDP 驗證 0 筆 `console.error`/`pageerror`/失敗請求、`1280×800`/`390×844`/`320×568` × 18 語系（含展開歷史版本面板）無溢位或裁切、語言 `localStorage` 重載、`?lang=ar` RTL、調光、載圖 `192×192`、縮放/旋轉/置中、鎖定/解鎖位置穩定、清除、歷史版本與 `file:// offline.html` 皆 PASS。
- **已送出共通規範提案**：`R062`（`webapp-kit/template` 同步 R037 `from=webApps` 參考實作與測試）、`R063`（明訂 `320px` 窄螢幕頁首 18 語系長譯名與 R042 版號署名之降解規則）。
- **已知限制與下一步**：待與使用者確認後排入下一版——**R053 分享按鈕位置**（建議歸類純個人即時工具置於「？」頂端）、頁首品牌字是否隨 18 語系切換、**R037** `from=webApps`、**R034** 說明段落重點加粗、`body { user-select: none }` 範圍限縮、18 語系新增文案母語校對，以及 iPhone/iPad Safari 與 Android Chrome 實機驗收。

## v009 更新說明（R030）

- 「？」把更新與下載說明各自放在對應操作旁。另存目前版本不會更新主畫面版。區網 HTTP 無 Service Worker 時不顯示手動更新指示。保留既有更新機制，依本輪授權提交及發布，手機實測待確認。

## v006 正式站瀏覽統計

- 使用 taione 的 GoatCounter，限定正式站 /webLightbox/ 及其 index.html。線上頂層頁面可見時只計一次，僅傳固定路徑、固定標題及隨機防快取值。不載入第三方統計腳本。此設定取代先前統計相關紀錄，搜尋驗證維持原狀。
- 執行 node --test tools/verify.mjs 檢查私人參數隔離及離線、預覽、其他路徑不計數。發布時另核對正式請求，後台收件須獨立確認。

## v005 依開啟方式更新

- 一般分頁在開啟或重載時自動查版，主畫面與獨立安裝版保留舊有 manual 快取，只有從說明按「檢查更新並安裝」才更新。browser 快取獨立，整批取得成功才換版。離線沿用可用快取，下載的 HTML 維持原版。此規則取代下方舊版兩種方式都手動更新的紀錄。
- 保留 version.js 與原專案的操作保護。舊版 Service Worker 尚未交接時，可能需要再開啟一次。實機待測 iPhone、iPad、Android 手機與平板，特別是主畫面與瀏覽器交替開啟。
- 本機驗證通過 Node 測試 9 項。Edge 手機尺寸模擬以先前 Git 版建立快取，再切換新版，確認一般分頁自動升級、模擬主畫面保留原版、手動更新後兩種模式均可離線重開。

### 先前紀錄

- 本次發布目標 v003，分支 main。已驗證 18 份安裝檔及 Edge 本機繁中預填「描圖燈箱」。Node 測試 8 項通過。 上線後核對公開目錄、正式快取與本機清單。

## 主畫面預設名稱

- 安裝名稱跟隨當前介面，包含網址指定、手動選擇與切回自動。 名稱沿用公開目錄，啟動位置不隨語言改變。
- 修改 tools/directory-names.json 或圖示後執行 node tools/offline.mjs，同步更新 home-names.js、18 份安裝檔與單檔離線版。 sw.js 快取各語系安裝檔。
- 本機共用清單已刷新。Edge 手機尺寸模擬驗證 Apple 名稱、瀏覽器解析的安裝檔、語言切換和斷網重開。另測 file:// 離線開啟。 iPhone、iPad 及 Android 的實機新增、圖示文字與啟動仍待驗證。既有圖示不保證自動改名。本次主畫面名稱更新列入 v003，沿用 https://peterkuo.github.io/webLightbox/ 的 main 根目錄部署。

## 舊版手動更新與頂端檢查（歷史紀錄）

本次列入 [webApps](https://peterkuo.github.io/webApps/) 公開目錄，README 加入回程連結。當時首次成功快取後，僅在問號內按「檢查更新並安裝」才查版。新版下次啟動生效。

Edge 模擬手機、平板直橫向與安全區，測過重開、復線不換版、更新失敗保留原版，以及安裝後斷網重開。仍需在 iPhone、iPad 的 Safari 和主畫面實測頂端清晰度及工具列伸縮，Android 手機和平板 Chrome 亦待實機確認。

## 現況與決策

2026-12-18 在獨立 main 以 webapp-kit 建立，初始版號 v001，首次發布目的地已確認。使用者要手機與平板優先的臨摹燈箱，有實體工具的安心感，操作極簡。這次未新增跨專案規範，docs/WEBAPP-RULES.md 已同步共用發布規範，正式站驗收後須附可掃描 QR Code。產品決策只留本專案。

- 首頁直接亮白，紙本原稿不用先選模式。底部只有選圖、調光和鎖定。選圖後才顯示縮放、旋轉、符合畫面及清除。調光為 10–100% 畫面明度，最亮仍受裝置設定限制。
- app.js 以本機圖片的單幀建立畫布，長邊最多 4096 像素。可拖曳、雙指或滾輪縮放、方向鍵微調。只在記憶體保留圖片，重載清除。無效檔保留舊圖。locales.js 的 18 語系沿用共用選擇規則，只儲存 webLightbox.language。
- 鎖定時只隱藏控制列並保留版面基準，外框改為同亮度。放大後超出螢幕的部分由 main 裁切，避免行動瀏覽器擴大視窗並推走解鎖鍵。長按右上鎖頭 1 秒或按 Esc 解鎖。鎖定時請求常亮，前景恢復時重試，失敗會提示。系統手勢仍生效，旋轉裝置或改變視窗會重新計算圖像尺寸，請先定好方向。
- index.html、style.css 管理外觀與安全區。工具列維持原位，圖片工具浮在下緣，鎖定後隱藏。圖示程式和權利紀錄見 tools/icons.mjs、[RIGHTS.md](RIGHTS.md)。
- version.js 提供自動與手動查版依據。site.js 註冊網站快取，download.js 將 Ctrl+S、⌘S 導向問號內的下載連結。offline.html 由原始碼建置，包含 MIT 全文，無網路相依。更新後須重建並提交。

## 驗證

指令和測試相依見 [README](../README.md)。本機預覽用 `node tools/preview.mjs 43782`，另開終端執行 `node tools/browser.cjs`。修改同版號時用新連接埠或新瀏覽器設定檔避開舊快取。

- `node tools/offline.mjs`、`node --test tools/verify.mjs` 成功，5 項通過。檢查正式網址與網站地圖一致性、語系欄位、首選回退、單檔同步、授權、快捷鍵和快取資源。
- Windows 無頭 Chrome 159.0.8154.59、Playwright 1.62.1。320×568、360×800、390×844、768×1024、800×1280 及其橫向，加 1366×768 共 11 尺寸 × 18 語系。控制列和說明無水平溢出，切換語言燈面尺寸穩定。另測手選、重載、網址指定、自動、阿拉伯文方向。
- 模擬觸控驗證單指拖曳、雙指縮放、鎖定時誤觸不移位、短按不解鎖、長按和 Esc 解鎖。另測方向鍵、亮度、旋轉、置中、選圖失敗、清除、全螢幕、模擬安全區及無常亮 API 的提示。
- Chrome 模擬 Ctrl+S、Meta+S 及點選下載所得檔案與建置檔逐位元組相同。新瀏覽器環境斷網以 file:// 單獨開檔，測語言重載、選圖、鎖定與 MIT 全文。網站已測快取離線重載及恢復連線。
- 尚待 iPhone、iPad Safari 與 Android 手機、平板 Chrome 實機，分別測一般瀏覽器與主畫面直橫向、瀏海與手勢區、紙張透光、手掌誤觸、實際常亮與切換前景、照片格式、離線冷啟動和舊快取升級。Mac ⌘S、其他桌面瀏覽器與翻譯母語校對待測。

## 發布

使用者已確認公開的 [peterkuo/lightbox](https://github.com/peterkuo/lightbox)（v010 由 `webLightbox` 更名，歷史紀錄見下方），由 main 根目錄部署至 [正式站](https://peterkuo.github.io/lightbox/)。v001 發布前已核對授權與商標，README、英文 About 與 Website 使用正式入口。index.html 內含自動入口與 18 語系的 hreflang，site.js 依網址指定語言更新 canonical。sitemap.xml 共 19 個網址。GoatCounter、Search Console 驗證及網站地圖提交狀態見上方 v006 與歷史紀錄，勿套用其他專案資料。

在乾淨 main 以 `node tools/publish.mjs` 發布。比對 `git rev-parse HEAD`、`git ls-remote origin refs/heads/main` 與 `gh api repos/peterkuo/lightbox/pages/builds/latest` 的提交與狀態。驗收正式入口的機身版號、version.js、離線版與主要操作，回報時用上方已驗收的正式網址產生並解碼核對 QR Code。

## v010 · 直接更名

- webLightbox 移至 [lightbox](https://peterkuo.github.io/lightbox/)，保留 Git 歷史、舊版封存與原有偏好儲存鍵。舊圖示可能需要從新網址重新加入主畫面。後續使用新專案名稱，較早的紀錄沿用當時路徑。
