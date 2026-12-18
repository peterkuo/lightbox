# webLightbox 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 先查 README.md、docs/HANDOFF.md、docs/RIGHTS.md 和 Git 工作區。保留既有修改。新偏好依共用流程維護，不在多個專案重複改寫。
- 修改後執行 `node tools/offline.mjs`、`node --test tools/verify.mjs`。用 `node tools/preview.mjs 43782` 預覽，依 README 執行 `node tools/browser.cjs`，按階段本機存檔。
- 收到明確「存檔並發布」才依共用流程發布。確認該 App 的 GitHub 目的地、隱私、授權與 Pages 設定，乾淨的 main 使用 `node tools/publish.mjs`，不可跳過版本更新。另行等待 Pages 部署並核對線上版號及離線檔。

## 本專案特有需求

- 手機、平板優先。像實體臨摹燈箱，極簡、安心、穩定。打開直接透光，主操作維持選圖、調光、鎖定。圖片工具僅在有圖時出現。
- 同一視窗內鎖定與解鎖不改變底圖的位置或比例。測試放大後的誤觸、長按解鎖、沒有常亮權限的狀態。網頁只能調暗內容，無法直接調高系統亮度或停用系統手勢。
- 圖片只在本機記憶體處理，不上傳、不保存、不打包進離線檔。變更保存方式前確認需求。
