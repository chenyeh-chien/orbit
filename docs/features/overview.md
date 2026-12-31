# 總覽

路徑是 `/`。讓人一打開就知道整體是否正常、哪個專案有問題。範圍見 `docs/decisions/0005-launch-scope.md`。

## 側邊選單

- 只放已經做好的頁面。這一版是「總覽」（`/`）和「服務」（`/services`）。
- 目前頁面用 `aria-current="page"` 標示。
- 寬度不到 1024px（`lg`）時收成選單按鈕，點擊後從側邊展開，換頁後自動收起。用 `lg` 而不是 `md`，因為 768px 扣掉選單後放不下服務列表的表格。

## 關鍵數字

資料來自 `GET /backend/services/summary`，共五個：

- 失敗、變慢、正常的服務數量。點擊後進入列表並套用該狀態，例如 `/services?status=down`。
- 30 天可用率（`averageUptime30d`）：所有服務可用率的平均。
- 回應時間中位數（`medianResponseTimeMs`）：所有服務最近一次回應時間的中位數，不含沒有回應的服務。用中位數而不是平均，才不會被少數很慢的服務拉高。
- 後兩個沒有資料時是 `null`，畫面顯示「—」。

## 狀態牆

- 一個專案一塊：專案名稱、服務數量、異常數量，以及每個服務一格的狀態格子。
- 專案和格子的順序固定，不因狀態改變而移動，才能比較前後差異。
- 整塊是一個連結，點擊進入 `/services?project=<專案 id>`。
- 不能只靠顏色分辨：異常數量要用文字寫出來。連結的報讀內容包含名稱和數量，例如「Blog：20 個服務，1 個失敗，2 個變慢」。Canvas 本身加上 `aria-hidden="true"`。
- 用 Canvas 繪製，理由見 `docs/decisions/0006-status-wall-canvas.md`。需要重畫的時機：資料更新、主題切換、寬度改變、螢幕的像素比改變。

## API

`GET /backend/services/status-map`，不受篩選影響：

```json
{ "items": [{ "project": { "id": "project-01", "name": "Blog" }, "statuses": "0002010" }] }
```

- `statuses` 一個字元代表一個服務，依服務 id 排序：`0` 正常、`1` 變慢、`2` 失敗。對照表是 `@orbit/schema` 的 `SERVICE_STATUS_CODES`。
- 沒有服務的專案也會回傳，`statuses` 是空字串，畫面顯示「沒有服務」。

## 示範資料量

- 只在示範模式出現，可以選 240 個或 1 萬個服務，預設 240 個。
- 切換鈕放在總覽的狀態牆標題旁。
- 選擇存在 `localStorage`（`orbit-demo-data-size`），重新整理後保留。
- 切換方式：修改 `shared/data-mode` 的 `demoDataSize`，再呼叫 `queryClient.invalidateQueries()`。

## 載入與錯誤

- 關鍵數字和狀態牆各自載入，其中一個失敗不影響另一個。失敗的區塊顯示錯誤和「重試」。

## 這一版不做

- 今天檢查次數：對判斷服務是否正常沒有幫助。
- 進行中的事件、最近動態、回應時間圖、SSL 到期、軌道圖，移到 W10。
