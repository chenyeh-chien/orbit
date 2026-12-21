# 0003：pnpm workspace 分成三個 package，放在 `apps/` 和 `packages/`

- 日期：2026-12-17
- 狀態：已採用（已實作）

- **理由**：
  - web 跑在瀏覽器、worker 跑在 Cloudflare Workers，環境和依賴不同；Zod schema 由前後端共用。
  - 依賴方向是 web → schema ← worker。schema 不能 import Vue 或 Workers 專屬的 API，由工具強制。
  - `apps/` 放會部署的，`packages/` 放被引用的。
- **沒選**：
  - 兩個 package，讓 worker 直接 import web 裡的檔案：會依賴 web 的內部路徑，web 一改結構 worker 就壞。
  - 切得更細：一人專案是過度設計。
- **代價**：多一份 `package.json` 和 tsconfig 要維護。
