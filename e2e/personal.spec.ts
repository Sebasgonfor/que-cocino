import { expect, test } from '@playwright/test'

test('favorites: save from the home, see them on /favoritas, survive a reload and remove', async ({ page }) => {
  await page.goto('/')
  const guardar = page.getByRole('button', { name: /^Guardar .+ en favoritas$/ }).nth(1)
  await expect(guardar).toBeVisible()
  const nombre = (await guardar.getAttribute('aria-label'))!.replace(/^Guardar (.+) en favoritas$/, '$1')
  await guardar.click()
  await expect(page.getByRole('button', { name: `Quitar ${nombre} de favoritas` })).toHaveAttribute('aria-pressed', 'true')
  // Opening the card is not triggered by the heart.
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await page.goto('/favoritas')
  await expect(page.locator('[data-receta]')).toHaveCount(1)
  await expect(page.locator('[data-receta]').first()).toContainText(nombre)

  await page.reload()
  await expect(page.locator('[data-receta]').first()).toContainText(nombre)

  await page.locator('[data-receta]').first().click()
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Quitar de favoritas' })).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: `Quitar ${nombre} de favoritas` }).click()
  await expect(page.getByText('Aún no tienes favoritas')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ver recetas' })).toHaveAttribute('href', '/')
})
