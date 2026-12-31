import { describe, expect, it } from 'vitest'

import {
  checkSettingSchema,
  httpCheckConfigSchema,
  serviceSettingsSchema,
  serviceUrlSchema,
  sslCheckConfigSchema,
} from './checks'

describe('httpCheckConfigSchema', () => {
  it('沒有填的欄位使用預設值，而且不檢查內容', () => {
    expect(httpCheckConfigSchema.parse({})).toEqual({
      expectedStatus: 200,
      degradedThresholdMs: 1500,
    })
  })

  it.each([
    { expectedStatus: 100 },
    { expectedStatus: 599 },
    { degradedThresholdMs: 100 },
    { degradedThresholdMs: 9999 },
    { bodyIncludes: 'a'.repeat(200) },
  ])('接受邊界值：%o', (config) => {
    expect(httpCheckConfigSchema.safeParse(config).success).toBe(true)
  })

  it.each([
    { expectedStatus: 99 },
    { expectedStatus: 600 },
    { expectedStatus: 200.5 },
    { degradedThresholdMs: 99 },
    // 等於逾時就永遠不會出現「變慢」
    { degradedThresholdMs: 10_000 },
    { bodyIncludes: '' },
    { bodyIncludes: 'a'.repeat(201) },
  ])('拒絕不合法的值：%o', (config) => {
    expect(httpCheckConfigSchema.safeParse(config).success).toBe(false)
  })

  it('保留指定文字前後的空白，因為比對時會用到', () => {
    expect(httpCheckConfigSchema.parse({ bodyIncludes: ' ok ' }).bodyIncludes).toBe(' ok ')
  })
})

describe('sslCheckConfigSchema', () => {
  it('預設在到期前 14 天提醒', () => {
    expect(sslCheckConfigSchema.parse({})).toEqual({ warnBeforeDays: 14 })
  })

  it.each([0, 61])('拒絕超出 1–60 的天數：%s', (warnBeforeDays) => {
    expect(sslCheckConfigSchema.safeParse({ warnBeforeDays }).success).toBe(false)
  })
})

describe('checkSettingSchema', () => {
  it('依檢查類型套用對應的欄位', () => {
    expect(
      checkSettingSchema.parse({ kind: 'ssl', config: { warnBeforeDays: 7, expectedStatus: 200 } }),
    ).toEqual({ kind: 'ssl', config: { warnBeforeDays: 7 } })
  })

  it('拒絕還沒有支援的檢查類型', () => {
    expect(checkSettingSchema.safeParse({ kind: 'vital', config: {} }).success).toBe(false)
  })
})

describe('serviceUrlSchema', () => {
  it.each([
    'https://example.com',
    'https://example.com:8443/health?full=1',
    // 路徑裡的 @ 不是帳號
    'https://example.com/@orbit',
  ])('接受 https 網址：%s', (url) => {
    expect(serviceUrlSchema.safeParse(url).success).toBe(true)
  })

  it.each([
    '',
    'example.com',
    'http://example.com',
    'https://user@example.com',
    'https://user:pass@example.com',
    'https://:pass@example.com',
    // URL 解析器會把少寫斜線的網址補成 https://user:pass@example.com
    'https:user:pass@example.com',
  ])('拒絕不是 https 或包含帳號密碼的網址：%s', (url) => {
    expect(serviceUrlSchema.safeParse(url).success).toBe(false)
  })
})

describe('serviceSettingsSchema', () => {
  const http = { kind: 'http', config: {} }
  const ssl = { kind: 'ssl', config: {} }
  const settings = {
    name: ' Blog API ',
    projectId: 'p1',
    url: 'https://example.com',
    checks: [http, ssl],
  }

  it('去掉名稱前後的空白，並補上預設值', () => {
    expect(serviceSettingsSchema.parse(settings)).toEqual({
      name: 'Blog API',
      projectId: 'p1',
      type: 'web',
      url: 'https://example.com',
      checks: [
        { kind: 'http', config: { expectedStatus: 200, degradedThresholdMs: 1500 } },
        { kind: 'ssl', config: { warnBeforeDays: 14 } },
      ],
    })
  })

  it.each([
    ['名稱只有空白', { name: '  ' }],
    ['名稱超過 50 字', { name: '字'.repeat(51) }],
    ['沒有選擇專案', { projectId: '' }],
    ['沒有任何檢查', { checks: [] }],
    ['同一種檢查出現兩次', { checks: [http, http] }],
  ])('拒絕不合法的設定：%s', (_reason, override) => {
    expect(serviceSettingsSchema.safeParse({ ...settings, ...override }).success).toBe(false)
  })
})
