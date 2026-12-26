# lightbox 專案知識庫

> 最後壓縮日期：2026-12-25（R2 四層結構升級）
> 本檔為 `lightbox` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 把手機、平板或電腦螢幕變成打開即亮的極簡實體臨摹燈箱：免帳號、免設定、零外部依賴，紙本原稿直接透光描圖，數位原稿留在本機記憶體安全對位。

### 🏛️ 不可動憲法原則
- 手機與平板優先，定位為實體臨摹燈箱：打開即亮白透光，主操作維持極簡（選圖、調光、鎖定）；圖片工具 `#edit` 僅在有圖時出現。
- 同一視窗內鎖定與解鎖絕不改變底圖的位置與比例；放大後超出螢幕由容器裁切，避免行動瀏覽器撐大視窗並推走解鎖鍵。
- 圖片只在本機記憶體處理（單幀畫布長邊上限 `4096px`），不上傳、不保存、不打包進 `offline.html`；重載即清除。
- 沿用既有偏好儲存鍵 `webLightbox.language` 與舊版封存鍵前綴 `archive:webLightbox:<version>:`，更名（`/webLightbox/` → `/lightbox/`）不遷移舊鍵以免遺失使用者偏好。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- （公開倉庫不鏡像私人對話逐字稿；現行專案檔已確認的使用者定位見 `AGENTS.md`／`docs/HANDOFF.md`：`2026-12-18`「手機、平板優先。像實體臨摹燈箱，極簡、安心、穩定。打開直接透光，主操作維持選圖、調光、鎖定。」）

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

> 專門用白話記錄「AI 知道、但真人未必清楚」的平台限制、隱藏假設、技術取捨代價與未來升級選項，供使用者隨時據以下決定。

- `2026-12-18`｜瀏覽器亮度天花板｜調光滑桿只能把白畫面調暗（10%–100%），網頁無權調高硬體螢幕背光；要更亮必須手動調高系統亮度。
- `2026-12-18`｜常亮與系統手勢限制｜Wake Lock 屬盡力而為機制（省電模式、切到背景或部分瀏覽器可能隨時釋放），且網頁無法攔截系統邊緣手勢；失敗時介面會主動提示螢幕可能熄滅。
- `2026-12-18`｜本機畫布與記憶體上限｜高解析手機照片會等比例縮至長邊 `4096px` 再畫進單幀畫布，避免行動分頁爆記憶體閃退；重新載入就會清除圖片。
- `2026-12-20`｜雙快取與共用儲存取捨｜一般分頁自動查版（`browser` cache），主畫面安裝版維持手動更新（`manual` cache）避免描圖中途突變；但 `webLightbox.language` 為同源共用（iOS Safari 與主畫面各自隔離，桌面 Chrome 共用）。v014 改存 `{ schemaVersion: 1, language }` JSON（讀端相容舊純字串），未更新的桌面舊安裝版在按更新前會暫時回退系統語言。
- `2026-12-20`｜歷史封存隔離限制｜`tools/history.mjs` 以靜態正則將 `localStorage.getItem/setItem/removeItem(` 加上 `archive:webLightbox:<version>:` 前綴，因此 `app.js` 嚴禁出現 `localStorage.clear()` 或多餘的裸 `localStorage` 字樣（連註解也要避開）。
- `2026-12-21`｜路徑更名舊圖示需重加｜`/webLightbox/` 移至 `/lightbox/` 後，舊主畫面圖示可能指向舊網址，需從新網址重新加入主畫面。
- `2026-12-25`｜`<dialog>` Top Layer 提示層限制｜`showModal()` 開啟的對話框位於瀏覽器最頂層，外部 `#notice` 會被 `::backdrop` 蓋住；因此分享複製成功 Toast（`#shareToast`）必須放在 `<dialog>` 內並採 `position: fixed` 才浮在最上層且不擠動排版。
- `2026-12-25`｜`.byline` 對比度微調｜舊版 `#706f67` 在 `#ebeae4` 頁首底色對比約 `4.20:1`（未達 WCAG AA `4.5:1`），v014 改用共用 `--ink-muted: #5b5c55` 提升至 `5.57:1`。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-25`｜v014 R2 規範升級、防禦性穩健化與 CI｜升級四層 `KNOWLEDGE.md`、補齊 Design Tokens（`--bg`/`--surface`/`--ink`/`--accent`/`--line`/`--radius`/`--tap-min`）、Open Graph meta（`og:url`/`og:image` 僅放線上 `web:head`）、`prefers-reduced-motion`（長按鎖頭仍保留無動畫實心回饋）、`schemaVersion: 1` 安全讀寫與舊字串遷移、全域 `error`/`unhandledrejection` 逃生出口 `#recovery`（不呼叫 `clear()`，僅移除 `storageKey` 後重載）、`?` 快捷鍵開說明、不擠版面 1.8s `#shareToast` 與可選取網址備援 `input.share-url`、以及 `.github/workflows/verify.yml` + `tools/smoke.mjs`。
- `2026-12-25`｜v013 專家收斂｜R053 分享鍵置於「？」頂端、R037 `from=webApps` 強制走瀏覽器快取並清參數、R034 零 `innerHTML` 粗體渲染、`#brand` 隨 18 語系切換與 `ellipsis` 護住 `320px`、`user-select: none` 僅限縮至 `#plate`/控制區。
- `2026-12-25`｜v012 R042 署名與目錄連結｜頁首純文字可選取 `vXXX by TaiOne`，說明底部單一被動 `#moreApps` 連至 `/webApps/`（18 語系與 `offline.html` 皆保留）。
- `2026-12-20`｜更新與統計隔離｜一般分頁自動查版、安裝版手動更新、`v008` 補齊缺漏 `versions.js`；正式站以 GoatCounter 端點計單次瀏覽（固定路徑與標題、無第三方腳本、排除離線與參數）。
- `2026-12-18`｜調光與解鎖防誤觸｜滑桿 10–100% 調暗、Wake Lock 防休眠（捨棄無聲音訊）；鎖定時 `unit.inert = true`，右上低透明鎖頭長按 1 秒或 `Esc` 解鎖，拒絕 SVG 上傳。

### 踩坑與解法（防重踩）
- `2026-12-25`｜`history.mjs` 靜態隔離正則誤擋註解與方法｜`fixedHTML()` 掃描全文是否含未改寫的 `localStorage` → `app.js` 僅用 `getItem`/`setItem`/`removeItem` 字面呼叫且不在註解出現裸字，並以 `verify.mjs`＋`history.test.mjs` 守門。
- `2026-12-25`｜`#shareStatus` 內嵌文字擠動說明排版｜舊版複製成功顯示在文件流內會推開段落且停留 3.5 秒 → 改為 `<dialog>` 內 `position: fixed` `#shareToast` 1.8 秒自動淡出（失敗時才呈現 `#shareStatus` 可選取網址輸入框）。
- `2026-12-25`｜最小化 `0×0` 重置偏移與損壞圖檔｜視窗 `0×0` 時 `draw()` 計算 `scale = 0` 會將 `view.x/y` 夾成 `0` → 開頭加 `if (!w || !h) return;`，`file.onchange` 擋 `0×0` 圖與空 `getContext('2d')`。
- `2026-12-20`｜鎖定放大圖撐開視窗與舊 SW 缺檔｜`main` 與 `#plate` 用 `overflow: clip` 防撐大推走解鎖鍵；`sw.js` `activate`/`refresh` 補齊 `completeHistoryMenu()`。
- `2026-12-25`｜更名殘留與 R042 白名單｜`tools/browser.cjs` 舊斷言改回 `lightbox.html`；`.release` 明設 `user-select: text`；`verify.mjs`/`history.mjs` 僅精確放行 `#moreApps` 單一連結。

## 📥 第四層：近期討論收件區（待壓縮）

> 日常討論拍板、解坑、換題、收尾或點名記錄時自動追加於此；滿 10 則、超過 180 行、滿 30 天或里程碑完成時壓縮上移並清空。

- `2026-12-26`｜v015 依 REVIEW.md 完成 Top 3 修繕：`#remove` 4 秒 Undo 復原快照＋14px 安全間距、桌面拖放開圖、`#rotate` 保留縮放與旋轉位移、全域方向鍵微調、雙擊畫布重置、`#fit` 重繪畫框準心圖示、說明頁收斂系統更新/版本/白話統計至 `#aboutDetails`（移除介面 `GoatCounter` 字樣）與 18 語系補齊。
