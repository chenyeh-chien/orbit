---
paths:
  - "apps/web/e2e/**"
  - "apps/web/playwright.config.ts"
---

# E2E（Playwright）

- 檔名 `xxx.spec.ts`，放在 `apps/web/e2e/specs/`，一個檔案對應一個使用者流程。
- 只測重要流程，細節和邊界情況交給單元測試。
- 定位元素依序使用 `getByRole`、`getByLabel`、`getByText`，都不適合才用 `getByTestId`。不要用 CSS class 或 XPath。
- 用會自動等待的斷言（`await expect(locator).toBeVisible()`），不要用 `waitForTimeout`。
- 每個測試要能單獨執行，不依賴順序或其他測試留下的資料。
- 不要連到正式環境的 API 或真實的監控目標。
- 示範模式完成後，E2E 在示範模式下執行，斷言依賴固定 seed 產生的資料。
- 可以用 CUAWright（公開工具）協助撰寫測試，但只在環境中已經有這個工具時使用，不要自行安裝。產出的測試仍要符合這份規範。

## 目錄（`apps/web/e2e/`）

| 資料夾 | 內容 |
| --- | --- |
| `specs/` | 測試檔 |
| `pages/` | Page Object，一個頁面一個檔案 |
| `components/` | 跨頁面共用區塊的操作（例如導覽列、對話框） |
| `fixtures/` | 用 `test.extend` 定義的 fixture 與測試資料 |
| `setup/` | 測試開始前的準備（例如登入狀態） |
| `utils/` | 與頁面無關的輔助函式 |

有實際需要才新增檔案，不要為了填滿資料夾而多做一層。

## 執行

- 本機：`pnpm test:e2e`，會自動啟動 dev server（5173），已經開著就直接使用。
- CI：先建置 web，再用 preview server（4173）執行。
- 目前只跑 Chromium。第一次執行前要安裝：`pnpm --filter orbit-web exec playwright install chromium`。
- 失敗時先看報告和 trace 找原因，不要用增加重試或逾時來處理。
