---
paths:
  - "apps/web/src/**/use*.ts"
  - "apps/web/src/**/composables/**/*.ts"
---

# Composables

- 一個檔案一個 composable，檔名與函式同名（`useServiceFilter.ts` → `useServiceFilter`）。
- 只屬於一個功能的放 `features/<功能>/composables/`，兩個以上功能使用才移到 `shared/`。
- 回傳由 ref 組成的一般物件，讓呼叫端可以解構；不希望外部修改的狀態用 `readonly()` 包起來。
- 參數可能是響應式時，型別用 `MaybeRefOrGetter<T>`，在 `computed` 或 `watch` 裡用 `toValue()` 取值。
- 計時器、事件監聽、未完成的請求要在 `onScopeDispose` 清除或取消。
- 狀態宣告在函式內，不要放在模組最外層。
- 伺服器資料用 TanStack Query 的快取共用（相同 `queryKey` 就是同一份資料），不放 Pinia。Pinia 只放登入者與權限，其他跨元件的 UI 狀態先討論再決定。
- 不涉及響應式的計算寫成一般函式，不需要包成 composable。
- 從 API 拿到的資料先用 `@orbit/schema` 的 schema 驗證再使用，不要用 `as` 轉型。

## TanStack Query（安裝後適用）

- 元件不要直接呼叫 `useQuery`，包成領域 composable（例如 `useServices`）。
- `queryFn` 要把 `signal` 傳進 `fetch`，查詢取消時請求才會跟著取消。
- `queryKey` 要包含模式（示範或真實）和所有會影響結果的參數，避免兩種模式的資料混在一起。
- 列表換頁或改篩選條件時用 `placeholderData: keepPreviousData`，避免畫面閃爍。
