import { applyD1Migrations } from 'cloudflare:test'
import { env } from 'cloudflare:workers'

// 測試直接套用正式的 migration，建表語法有錯時測試就會失敗
await applyD1Migrations(env.DB, env.TEST_MIGRATIONS)
