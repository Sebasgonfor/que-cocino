import { expect, test } from '@playwright/test'

const fondo = (page: import('@playwright/test').Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor)

test.use({ colorScheme: 'light' })

test('follows the system theme by default', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('radio', { name: 'Automático' })).toBeChecked()
  expect(await fondo(page)).toBe('rgb(245, 245, 247)')
})

test('switches to dark and remembers it after a reload', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('radio', { name: 'Oscuro' }).click()
  await expect.poll(() => fondo(page)).toBe('rgb(0, 0, 0)')
  await page.reload()
  await expect(page.getByRole('radio', { name: 'Oscuro' })).toBeChecked()
  expect(await fondo(page)).toBe('rgb(0, 0, 0)')
})

test('light wins over a dark system when chosen', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  expect(await fondo(page)).toBe('rgb(0, 0, 0)')
  await page.getByRole('radio', { name: 'Claro' }).click()
  await expect.poll(() => fondo(page)).toBe('rgb(245, 245, 247)')
})
