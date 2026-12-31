-- 欄位說明見 docs/features/checks.md 的「儲存內容」。時間一律是 UTC 毫秒。

CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL
) STRICT;

CREATE TABLE services (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects (id),
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  url TEXT NOT NULL,
  -- 儲存服務前會先檢查一次，所以狀態和時間一定有值
  status TEXT NOT NULL,
  response_time_ms INTEGER,
  last_checked_at INTEGER NOT NULL
) STRICT;

CREATE TABLE checks (
  id TEXT PRIMARY KEY,
  service_id TEXT NOT NULL REFERENCES services (id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  config TEXT NOT NULL,
  UNIQUE (service_id, kind)
) STRICT;

-- WITHOUT ROWID：資料直接依主鍵存放，不用另外寫一份主鍵索引，寫入的列數少一半
CREATE TABLE check_results (
  check_id TEXT NOT NULL REFERENCES checks (id) ON DELETE CASCADE,
  checked_at INTEGER NOT NULL,
  result TEXT NOT NULL,
  response_time_ms INTEGER,
  http_status INTEGER,
  error_code TEXT,
  PRIMARY KEY (check_id, checked_at)
) STRICT, WITHOUT ROWID;

CREATE TABLE check_daily_stats (
  check_id TEXT NOT NULL REFERENCES checks (id) ON DELETE CASCADE,
  -- 台北日期，YYYY-MM-DD
  date TEXT NOT NULL,
  total INTEGER NOT NULL,
  degraded INTEGER NOT NULL,
  down INTEGER NOT NULL,
  PRIMARY KEY (check_id, date)
) STRICT, WITHOUT ROWID;
