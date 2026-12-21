---
paths:
  - "apps/web/src/**/*.vue"
---

# Vue 元件

- 一律使用 `<script setup lang="ts">`，區塊順序為 script、template、style。
- Props 和 emits 用型別宣告：先用 `interface` 定義 `Props` 和 `Emits`，再寫 `defineProps<Props>()`、`defineEmits<Emits>()`；雙向綁定用 `defineModel`。
- 不要修改 props。能從現有狀態算出來的值用 `computed`，不要用 `watch` 同步另一個 `ref`。
- 元件負責顯示與互動。抓資料、計時器或可重複使用的狀態邏輯移到 composable。
- `v-for` 的 `key` 用資料的 id，不要用 index。
- 會抓資料的畫面都要處理四種狀態：載入中、錯誤、沒有資料、有資料。
- 基礎元件（按鈕、輸入框、對話框等）優先使用 shadcn-vue，放在 `src/shared/ui/`。沒有適合的才自己寫。
- `<script>` 裡由上而下的排列順序：
  1. import
  2. interface/type
  3. defineProps/defineEmits/defineModel
  4. store/composable
  5. ref/reactive（幾乎都用 `ref`）/computed
  6. methods/functions
  7. watchEffect/watch
  8. provide/inject
  9. lifecycle hooks（`onMounted`、`onUnmounted`）
  10. defineExpose

## 樣式

- 優先使用 Tailwind CSS utilities；需要依條件組合或合併 class 時用 shadcn-vue 的 `cn()`。
- Class 名稱要完整寫出，不要用字串拼接（`bg-${color}-500` 不會被 Tailwind 產生）。
- 先寫手機版，再用 `sm:`、`md:`、`lg:` 往上加。手機版要好操作，不只是不跑版。
- 需要支援暗色模式，顏色要同時考慮亮色與暗色。

## 無障礙

目標是 Lighthouse Accessibility 95 分以上。shadcn-vue 只處理元件本身的語意和鍵盤操作，以下仍要自己確認：

- 動作用 `<button>`，導頁用 `<RouterLink>`，不要用 `<div>` 做按鈕。
- 輸入欄位要有對應的 `<label>`，只有圖示的按鈕要有 `aria-label`。
- 表單錯誤訊息用 `aria-describedby` 連到欄位，送出失敗時 focus 第一個錯誤欄位。
- 所有操作都能用鍵盤完成，並看得到 focus 位置。
- 亮色和暗色主題的文字對比度都要達到 WCAG AA。
- 服務狀態不能只靠顏色區分，要搭配文字或圖示。

## i18n

- 2027-01-10 之後才做。在那之前介面只用繁體中文，文字直接寫在元件裡。
- 不要安裝 `vue-i18n`，也不要在 `src/locales/` 新增內容。
