---
paths:
  - "apps/worker/**"
  - "packages/schema/**"
---

# Worker API 與共用 schema

## 結構

- `src/index.ts` 只負責路由和分派，邏輯放在 `src/features/<功能>/`。
- 判定邏輯寫成純函式， 與 `fetch`、D1 分開，才能單獨測試。
- 請求相關的狀態不要放在模組最外層的變數，同一個 Worker 實例會被多個請求共用。

## API

- 外部輸入（body、query、路徑參數）先用 `@orbit/schema` 的 schema `safeParse`，失敗回 400。
- 回應格式也定義在 `@orbit/schema`，用 `satisfies` 確認型別。
- 錯誤回應不要包含堆疊、SQL 或密鑰。
- 寫入類 API 一定要在 Worker 端驗證 Owner 身分，不能只靠前端隱藏按鈕。身分來自 GitHub OAuth 登入後的 session cookie，做法見 `AGENTS.md` 的「已決定的做法」。
- 寫入類 API 要檢查 `Origin` 標頭，只接受前端的網域，不符合就回 403。這是 `SameSite=Lax` 之外的第二層 CSRF 防護。
- 密鑰從 `env` binding 取得，不要寫死在程式碼或 `wrangler.jsonc` 裡。

## 排程

- Cron 設定在 `wrangler.jsonc`，每 5 分鐘觸發一次 `scheduled`。
- 一個服務檢查失敗不能影響其他服務（例如用 `Promise.allSettled`）。
- 對外的 `fetch` 要設逾時：`AbortSignal.timeout(...)`。
- 不需要等待的工作用 `ctx.waitUntil()`，不要留下沒有處理的 Promise。

## D1 與設定

- D1 尚未建立，`wrangler.jsonc` 裡是註解佔位，由我建立後再啟用。
- SQL 一律用 `prepare().bind()` 帶參數，不要拼接字串。
- 修改 `wrangler.jsonc` 後執行 `pnpm --filter orbit-api cf-typegen`。不要手動修改 `worker-configuration.d.ts`。
- 不要執行 `wrangler login`、`wrangler deploy`、`wrangler d1 create`。

## packages/schema

- 只放前後端都會用到的 schema 和型別，依賴只有 `zod`。
- `exports` 直接指向 TypeScript 原始碼，沒有建置步驟。
- 修改 schema 會同時影響 web 和 worker，要從根目錄執行全部檢查。
