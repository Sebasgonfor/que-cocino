import { expect, test } from '@playwright/test'

const tarjetas = (page: import('@playwright/test').Page) => page.locator('[data-receta]')

test('filters by category and max time, keeps them in the URL and clears them', async ({ page }) => {
  await page.goto('/')
  await expect(tarjetas(page)).not.toHaveCount(0)
  const todas = await tarjetas(page).count()

  await page.getByRole('button', { name: 'Postre', exact: true }).click()
  await expect(page).toHaveURL(/categoria=postre/)
  await expect(tarjetas(page)).toHaveCount(4)

  await page.getByRole('button', { name: 'Hasta 15 min' }).click()
  await expect(page).toHaveURL(/tiempoMax=15/)
  await expect(tarjetas(page)).toHaveCount(2)

  await page.getByRole('button', { name: 'Limpiar filtros' }).click()
  await expect(page).not.toHaveURL(/categoria=|tiempoMax=/)
  await expect(tarjetas(page)).toHaveCount(todas)
})

test('restores the filters from a shared link', async ({ page }) => {
  await page.goto('/?categoria=postre&tiempoMax=15')
  await expect(page.getByRole('button', { name: 'Postre', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: 'Hasta 15 min' })).toHaveAttribute('aria-pressed', 'true')
  await expect(tarjetas(page)).toHaveCount(2)
})

test('explains an empty result caused by filters and offers to clear them', async ({ page }) => {
  await page.goto('/?ingredientes=tomate&categoria=postre')
  await expect(page.getByText('Ninguna receta cumple esos filtros')).toBeVisible()
  await page.getByRole('status').getByRole('button', { name: 'Limpiar filtros' }).click()
  await expect(tarjetas(page).first()).toBeVisible()
})
