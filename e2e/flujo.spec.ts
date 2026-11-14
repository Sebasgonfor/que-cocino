import { expect, test, type Page } from '@playwright/test'

async function buscarAbrirYVolver(page: Page) {
  await page.goto('/')
  const input = page.getByRole('combobox')
  for (const ingrediente of ['Huevos', 'arroz', 'tomates']) {
    await input.fill(ingrediente)
    await input.press('Enter')
  }
  await expect(page.getByRole('button', { name: /^Quitar / })).toHaveCount(3)

  const primera = page.locator('[data-receta]').first()
  await expect(primera).toContainText('Arroz con huevo')
  await expect(primera).toContainText('Tienes todo')

  await primera.click()
  const detalle = page.getByRole('dialog')
  await expect(detalle).toBeVisible()
  await expect(detalle.getByRole('heading', { name: 'Arroz con huevo' })).toBeFocused()
  await expect(page).toHaveURL(/receta=arroz-con-huevo/)

  await page.goBack()
  await expect(detalle).toHaveCount(0)
  await expect(page).not.toHaveURL(/receta=/)
}

test('searches by ingredients, opens the best match and Back closes it', async ({ page }) => {
  await buscarAbrirYVolver(page)
})

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })
  test('runs the same flow', async ({ page }) => {
    await buscarAbrirYVolver(page)
  })
})

test('has no horizontal scroll at 375 px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/?ingredientes=Huevo,Arroz,Tomate')
  await expect(page.locator('[data-receta]').first()).toContainText('Arroz con huevo')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
})

test('an unknown recipe link shows the list and a notice', async ({ page }) => {
  await page.goto('/?receta=pizza')
  await expect(page.getByText('Esa receta ya no está disponible')).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  const { total } = await (await page.request.get('/api/recetas')).json()
  await expect(page.locator('[data-receta]')).toHaveCount(total)
})

test('an unknown ingredient shows the empty state', async ({ page }) => {
  await page.goto('/?ingredientes=Quinoa')
  await expect(page.getByText('Ninguna receta usa eso todavía')).toBeVisible()
})
