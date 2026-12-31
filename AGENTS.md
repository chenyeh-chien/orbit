# Orbit

監控我自己所有 side project 的平台，涵蓋可用性、回應時間、SSL 憑證到期與前端效能。
使用者目前只有作者本人；同時也是公開的作品集，程式碼會被面試官閱讀，請以好讀、說得出理由為優先。

## 技術棧

- 前端：Vue 3 Composition API、TypeScript strict、Vite、Vue Router、Pinia、Tailwind CSS v4（部署於 Vercel）
- 後端：Cloudflare Workers（Cron Triggers）、D1
- 共用：Zod schema
- 測試：Vitest、Playwright
- 套件管理：pnpm workspace

已決定但尚未安裝，需要時先問再裝，不要改用其他套件：

- 伺服器資料：TanStack Query v5，外面再包一層自己寫的領域 composable。Pinia 只放登入者與權限
- UI：shadcn-vue
- 表單：vee-validate
- 圖表：Chart.js（vue-chartjs），資料先降採樣
- 示範模式：MSW + faker（固定 seed），用 `worker.start()`／`worker.stop()` 切換。訪客固定在示範模式，只有 Owner 可以切換
- AI 篩選：Claude API，只透過 `apps/web/api/` 呼叫

## 目錄

| 路徑 | 內容 |
| --- | --- |
| `apps/web/src/features/<功能>/` | 前端功能，依功能分資料夾 |
| `apps/web/src/features/<功能>/apis/` | 前端呼叫 API 的函式（在瀏覽器執行） |
| `apps/web/src/shared/` | 兩個以上功能共用的程式碼 |
| `apps/web/src/mocks/` | 示範模式的 MSW handler 與 faker 資料 |
| `apps/web/src/views/` | 路由對應的頁面，只負責組合 features |
| `apps/web/src/dev/` | 只在開發環境使用的元件預覽頁（`/__preview`），用法見 `docs/features/component-preview.md` |
| `apps/web/api/` | Vercel serverless function（在伺服器執行，AI 篩選用）；和上面的 `apis/` 不同 |
| `apps/web/e2e/` | Playwright E2E |
| `apps/worker/src/features/<功能>/` | Worker（orbit-api）的功能 |
| `packages/schema/` | `@orbit/schema`，前後端共用的 Zod schema 與型別 |
| `docs/decisions/`、`docs/features/` | 技術決策、功能規格 |

- 功能之間不要互相 import。需要搭配時由 `views/` 組合，用 props 和事件串接；需要共用的程式碼移到 `shared/`。
- `features/<功能>/index.ts` 是功能對外的唯一出口，給 `views/` 和路由使用，只匯出外部需要的元件與型別。外部不要直接 import 功能的內部檔案。
- 跨越前後端的資料格式只定義在 `@orbit/schema`，型別用 `z.infer` 推導，不要另外手寫一份。

各類檔案的細部規範在 `.claude/rules/`。Claude Code 會依路徑自動載入，其他 AI 工具請在修改對應檔案前先讀：
`vue-components.md`、`composables.md`、`worker-api.md`、`testing.md`、`e2e.md`。

## 指令（在根目錄執行）

| 用途 | 指令 |
| --- | --- |
| 安裝 | `pnpm install` |
| 開發（web + worker） | `pnpm dev` |
| 只開 web / worker | `pnpm --filter orbit-web dev` / `pnpm --filter orbit-api dev` |
| Lint / 自動修正 | `pnpm lint` / `pnpm lint:fix` |
| 格式化 | `pnpm format` |
| 型別檢查 | `pnpm type-check` |
| 單元測試 | `pnpm test:unit` |
| E2E | `pnpm test:e2e` |
| 建置 | `pnpm build` |

## 絕對不可以

- 使用 `any`、`v-html`。
- 用 `@ts-ignore`、關閉 lint 規則、刪除或跳過測試來讓檢查通過。過不了就停下來說明原因。
- 讀取、修改、輸出或提交 `.env*`、`.dev.vars`。需要新的環境變數時，告訴我名稱和用途，由我設定。
- 把 API key 或任何密鑰放進前端程式碼，包含 `VITE_` 開頭的變數（會被打包公開）。
- 使用任何公司的程式碼、設定或命名。
- 未經同意安裝套件、部署、建立雲端資源，或執行 `git commit`、`git push`。

## 核心邏輯：先討論，不要直接實作

以下部分由我自己寫，才能在面試時講清楚：

- 檢查結果的判定（正常／異常、門檻值、重試）
- 權限判斷
- 表格狀態與 URL 同步：篩選、排序、分頁和 URL 互轉
- 圖表的效能處理：降採樣、`shallowRef`、`markRaw`
- AI 篩選：把自然語言轉成篩選條件並驗證

每個功能的第一個 composable 也由我自己寫；任務內容和這條衝突時，先提醒我再動手。

碰到時先停下來，說明可行做法、取捨與邊界情況。可以幫忙寫測試案例和 review；我明確要求時才寫實作。

其他畫面由 AI 依我定的規格實作，附上測試並開小的 draft PR，由我 review：

- Vue 元件，以及組合頁面的 `views/`
- 檢查設定的表單：每種檢查類型一個欄位元件，主表單依類型切換（不做 schema 驅動的表單引擎）

## 命名

- 元件：`PascalCase.vue`，至少兩個單字（`ServiceCard.vue`）；頁面以 `View` 結尾。
- Composable：`useXxx.ts`。
- Schema：變數 `xxxSchema`，型別 `Xxx`（`healthResponseSchema` → `HealthResponse`）。
- 測試：單元 `xxx.test.ts`，放在被測檔案旁邊；E2E `xxx.spec.ts`，放在 `apps/web/e2e/specs/`。
- 資料夾：`kebab-case`。
- 註解、文件、測試名稱用繁體中文。註解只寫「為什麼」。
- 格式（換行、縮排、引號）由 Prettier 處理，改完執行 `pnpm format`，不要手動調整。

## 完成的定義

1. `pnpm lint`、`pnpm type-check`、`pnpm test:unit` 全部通過；動到頁面、路由或使用者流程時，`pnpm test:e2e` 也要通過。
2. 新增或修改的行為有對應的測試。
3. 行為或決策有改變時，同步更新 `docs/`。
4. 回報改了什麼、檢查結果，以及沒做或不確定的地方。整份回報放在一個程式碼區塊裡。

最後由我 review PR，且 GitHub CI 通過後才算完成。

## 已決定的做法

1/10 上線前的範圍見 `docs/decisions/0005-launch-scope.md`；移到 W10 的項目不要實作，碰到時先問。

理由與取捨見 `docs/decisions/0001-pre-implementation-decisions.md`。以下都還沒實作：

- **示範資料**：放在 `apps/web/src/mocks/`，分成 `handlers/`（MSW）和 `factories/`（faker，固定 seed）。單元測試共用 `factories/`。只在進入示範模式時動態 import，Owner 的真實模式不載入。
- **Owner 登入**：GitHub OAuth，由 Worker 處理，只允許我的 GitHub 使用者 ID。登入狀態存在 `HttpOnly`、`Secure`、`SameSite=Lax` 的 cookie，不放 `localStorage`。OAuth App 的 callback 網址要用前端網域下的 `/backend/...`，不能填 Worker 的網址，否則 cookie 會屬於 Worker 的網域。
- **前端連 Worker**：一律走同網域的 `/backend/*`，正式環境由 Vercel rewrite、本機由 Vite proxy 轉到 Worker。`/api/*` 保留給 Vercel function。
- **異常通知**：Discord webhook，只在狀態改變時（變成異常、恢復正常）各送一次，不要每次檢查都送。通知失敗不能影響檢查結果的寫入。
- **Claude API 費用**：每月上限 5 美元，在 Claude Console 設定。只有 Owner 會真的呼叫，Vercel function 必須先驗證身分（**驗證方式待定，實作前先問**）；示範模式回傳預先準備好的結果，其中至少一句是會驗證失敗的例句。輸入限制 200 字，並設定 `max_tokens`。
- **介面語言**：繁體中文。
- **PWA**：只做可安裝（manifest 和圖示），不註冊 PWA 的 service worker，不做離線快取。已實測它和 MSW 在同一個 scope 會互相取代。

這份文件沒有寫到的技術選擇，需要用到時先問，不要自行決定。
