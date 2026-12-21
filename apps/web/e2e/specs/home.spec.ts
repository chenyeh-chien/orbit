import { test, expect } from '@playwright/test'

test('首頁可以開啟', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Orbit')
})
