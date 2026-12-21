---
paths:
  - "**/*.test.ts"
  - "**/vitest.config.ts"
---

# 單元測試（Vitest）

- 檔名 `xxx.test.ts`，放在被測檔案旁邊。Vitest 只會抓 `src/**/*.test.ts`，用 `.spec.ts` 不會執行。
- 從 `vitest` 明確 import `describe`、`it`、`expect`，專案沒有開 globals。
- 測試名稱用繁體中文描述行為（「逾時的服務顯示為異常」），不要描述實作。
- 測使用者看得到的結果或函式的輸出，不要測元件內部變數。
- 除了正常情況，也要測邊界值、錯誤和空資料。
- 修 bug 時先寫一個會失敗的測試，再修正。
- 與時間有關的邏輯用 `vi.useFakeTimers()`，測完還原。不要發出真實的網路請求。

## apps/web

- 環境是 jsdom，用 `@vue/test-utils` 的 `mount`。
- 用到 Pinia 時，每個測試前用 `setActivePinia(createPinia())` 重置。

## apps/worker

- 測試透過 `@cloudflare/vitest-plugin` 在 Workers 執行環境裡跑，不是 Node.js。
- 呼叫 handler 的寫法參考 `apps/worker/src/index.test.ts`。
- API 測試除了狀態碼，也要用 `@orbit/schema` 驗證回應內容。

## packages/schema

- 目前沒有 `test:unit` 指令，在這裡新增的測試不會執行。schema 有驗證邏輯需要測試時（例如 discriminated union 的邊界），先提出要補上 Vitest 和指令。
