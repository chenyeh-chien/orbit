declare namespace Cloudflare {
  /** 只在測試環境存在的 binding，見 vitest.config.ts */
  interface Env {
    DB: D1Database
    TEST_MIGRATIONS: import('cloudflare:test').D1Migration[]
  }
}
