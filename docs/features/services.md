# 服務列表

路徑是 `/services`。讓人用篩選和排序快速找到有問題的服務。整體狀況由首頁的總覽呈現，範圍見 `docs/decisions/0005-launch-scope.md`。

## 一列代表什麼

- 一列是一個**服務**，例如「Blog 前端」「Blog API」。一個專案可以有多個服務，用專案欄位和專案篩選看出歸屬。
- 點擊服務名稱進入服務詳情（`/services/:id`）。
- 列表項目的欄位：`id`、`name`、`project { id, name }`、`type`、`status`、`responseTimeMs`（最近回應時間）、`uptime30d`（30 天可用率）。
- `responseTimeMs` 單位是毫秒。連線失敗或逾時沒有回應時間，值是 `null`，畫面顯示「—」。
- `uptime30d` 單位是百分比，範圍 0–100（99.95 就是 99.95%）。
- 這一版假設每個服務至少檢查過一次，所以沒有「尚無資料」的狀態。做檢查設定表單時再加。

## 狀態

- 三種：正常（`up`）、變慢（`degraded`）、失敗（`down`）。
- 狀態由後端判定，前端只顯示拿到的資料。
- 畫面用 `ServiceStatusBadge` 顯示，文字、圖示、顏色都要有：正常是綠色打勾、變慢是黃色三角驚嘆號、失敗是紅色叉。對照表在 `features/services/constants/`。

## 類型篩選

- 指**服務類型**：前端網頁（`web`）、API（`api`）、PWA（`pwa`）。
- HTTP、SSL 等檢查類型不在列表篩選，放在服務詳情，因為一個服務可能同時有好幾種。

## URL query

前端網址和列表 API 使用同一組 key：

| key | 值 | 預設 |
| --- | --- | --- |
| `status` | `up`、`degraded`、`down`，可多選，用逗號分隔 | 全部 |
| `type` | `web`、`api`、`pwa`，可多選 | 全部 |
| `project` | 專案 id，可多選 | 全部 |
| `q` | 關鍵字 | 無 |
| `sort` | `status`、`responseTime`、`uptime` | `status` |
| `order` | `asc`、`desc` | `asc` |
| `page` | 從 1 開始 | `1` |
| `pageSize` | `20`、`50`、`100` | `20` |

- 例子：`?status=down,degraded&type=pwa&q=blog&sort=uptime&order=asc&page=2`
- 依狀態排序時，`asc` 是失敗 → 變慢 → 正常，把需要處理的排在最前面。
- 依回應時間排序時，沒有回應時間的服務不論升冪或降冪都排最後。
- `q` 比對服務名稱和專案名稱，不分大小寫。
- 預設值不寫進網址。
- 不合法的值：前端忽略那個值並改用預設值，舊的分享連結才不會整頁壞掉；API 回 400。404 頁面只用在路徑或服務 id 不存在。

## 篩選、排序、分頁

- 全部在 API 端處理。示範資料可以切換 240 個或 1 萬個服務，預設 240 個，兩種都固定有 3 個失敗、9 個變慢。
- 每頁筆數可以選 20、50、100。
- 手機的篩選面板改了就套用，不需要按「套用」。關鍵字輸入要 debounce，新的請求會取消舊的請求。

## API

| 路徑 | 回傳 |
| --- | --- |
| `GET /backend/services` | 符合條件的一頁服務與總數 |
| `GET /backend/services/summary` | 三種狀態各幾個、30 天可用率、回應時間中位數，不受篩選影響 |
| `GET /backend/services/status-map` | 各專案所有服務的狀態代碼，給總覽的狀態牆用，見 `overview.md` |
| `GET /backend/projects` | 所有專案的 `id` 和 `name`，給專案篩選當選項 |

## 這一版不做

- 進行中的事件（服務從異常到恢復正常的期間），移到 W10。
- 每個服務過去 24 小時的狀態條與回應趨勢線，移到 W10。
