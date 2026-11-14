import { expect, test } from '@playwright/test'

test('opens cooking mode from a recipe, runs a timer and exits back', async ({ page }) => {
  await page.goto('/?receta=huevos-pericos')
  await page.getByRole('button', { name: 'Empezar a cocinar' }).click()

  await expect(page).toHaveURL('/cocinar/huevos-pericos')
  await expect(page.getByText('Pica fino el tomate y la cebolla larga.')).toBeVisible()
  await expect(page.getByText('Paso 1 de 3')).toBeVisible()
  // Immersive: no home chrome.
  await expect(page.getByRole('navigation', { name: 'Secciones' })).toHaveCount(0)

  await page.keyboard.press('ArrowRight')
  await expect(page.getByText('Paso 2 de 3')).toBeVisible()
  await page.getByRole('button', { name: '3 minutos' }).click()
  const reloj = page.getByRole('timer')
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible()
  await expect(reloj).not.toContainText('3:00', { timeout: 5000 })
  await expect(reloj).toContainText(/2:5\d/)

  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('button', { name: /^Volver al paso 2/ })).toBeVisible()

  await page.getByRole('button', { name: 'Salir del modo cocina' }).click()
  await expect(page).toHaveURL(/receta=huevos-pericos/)
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('finishes the recipe', async ({ page }) => {
  await page.goto('/cocinar/huevos-pericos')
  await expect(page.getByText('Paso 1 de 3')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await page.getByRole('button', { name: 'Terminé' }).click()
  await expect(page.getByRole('heading', { name: '¡Buen provecho!' })).toBeVisible()
  await page.getByRole('button', { name: 'Cocinar otra vez' }).click()
  await expect(page.getByText('Paso 1 de 3')).toBeVisible()
})

test('an unknown recipe shows the unavailable message', async ({ page }) => {
  await page.goto('/cocinar/pizza')
  await expect(page.getByText('Esa receta ya no está disponible')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Volver a las recetas' })).toHaveAttribute('href', '/')
})

test('has no horizontal scroll at 375 px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/cocinar/huevos-pericos')
  await expect(page.getByText('Paso 1 de 3')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await page.getByRole('button', { name: '3 minutos' }).click()
  await expect(page.getByRole('timer')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
})
