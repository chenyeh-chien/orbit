import { test, expect } from '@playwright/test'

test('桌面從側邊選單前往服務頁', async ({ page }) => {
  await page.goto('/')
  const navigation = page.getByRole('navigation', { name: '主選單' })
  await expect(navigation.getByRole('link', { name: '總覽' })).toHaveAttribute(
    'aria-current',
    'page',
  )

  await navigation.getByRole('link', { name: '服務' }).click()

  await expect(page).toHaveURL('/services')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('服務')
})

test.describe('手機', () => {
  test.use({ viewport: { width: 375, height: 667 } })

  test('展開選單換頁後自動收起', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('navigation', { name: '主選單' })).toBeHidden()

    await page.getByRole('button', { name: '開啟選單' }).click()
    await page.getByRole('dialog').getByRole('link', { name: '服務' }).click()

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('服務')
    await expect(page.getByRole('dialog')).toBeHidden()
  })
})
