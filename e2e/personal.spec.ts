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

test('pantry: save ingredients, cook with them, and use them from the home', async ({ page }) => {
  await page.goto('/despensa')
  await expect(page.getByText('Tu despensa está vacía')).toBeVisible()
  const input = page.getByRole('combobox')
  for (const n of ['Huevo', 'Arroz']) {
    await input.fill(n)
    await input.press('Enter')
  }
  await expect(page.getByRole('button', { name: /^Quitar / })).toHaveCount(2)

  await page.reload()
  await expect(page.getByRole('button', { name: /^Quitar / })).toHaveCount(2)

  await page.getByRole('link', { name: 'Ver qué puedo cocinar' }).click()
  await expect(page).toHaveURL(/ingredientes=Huevo%2CArroz|ingredientes=Huevo,Arroz/)
  await expect(page.locator('[data-receta]').first()).toContainText('Arroz con huevo')

  // Home without chips offers the pantry.
  await page.goto('/')
  await page.getByRole('button', { name: /Usar mi despensa/ }).click()
  await expect(page.getByRole('button', { name: 'Quitar Huevo' }).first()).toBeVisible()
  await expect(page.getByRole('button', { name: /Usar mi despensa/ })).toHaveCount(0)
  await expect(page.locator('[data-receta]').first()).toContainText('Arroz con huevo')
})

test('shopping list: add what is missing, buy it and move it to the pantry', async ({ page }) => {
  await page.goto('/?ingredientes=Huevo')
  await page.locator('[data-receta]').filter({ hasText: 'Arroz con huevo' }).first().click()
  const detalle = page.getByRole('dialog')
  const agregar = detalle.getByRole('button', { name: 'Agregar lo que falta' })
  await agregar.click()
  await expect(page.getByText('Agregamos 1 a tu lista de compras')).toBeVisible()
  await agregar.click()
  await expect(page.getByText('Ya está todo en tu lista de compras')).toBeVisible()

  await page.goto('/compras')
  await expect(page.getByRole('checkbox')).toHaveCount(1)
  await expect(page.getByText('1 pendiente', { exact: true })).toBeVisible()
  await page.getByRole('checkbox', { name: /Arroz/ }).check({ force: true })
  await page.getByRole('button', { name: 'Pasar comprados a la despensa' }).click()
  await expect(page.getByText('Tu lista de compras está vacía')).toBeVisible()

  await page.goto('/despensa')
  await expect(page.getByRole('button', { name: 'Quitar Arroz' })).toBeVisible()
})

test('navigation links work, mark the current page and no "coming soon" text is left', async ({ page }) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Secciones' })
  await expect(nav.getByRole('link', { name: 'Recetas' })).toHaveAttribute('aria-current', 'page')
  for (const [nombre, ruta] of [['Despensa', '/despensa'], ['Favoritas', '/favoritas'], ['Compras', '/compras'], ['Recetas', '/']] as const) {
    await nav.getByRole('link', { name: nombre }).click()
    await expect(page).toHaveURL(new RegExp(`${ruta === '/' ? '/$' : ruta}$`))
    await expect(nav.getByRole('link', { name: nombre })).toHaveAttribute('aria-current', 'page')
    expect(await page.content()).not.toContain('Llega en la')
    await expect(page.locator('[aria-disabled="true"]')).toHaveCount(0)
  }
  await page.locator('[data-receta]').first().click()
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Temporizador' })).toHaveCount(0)
  expect(await page.content()).not.toContain('Llega en la')
})

test('the personal screens have no horizontal scroll at 375 px, even with 120 items and long names', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.addInitScript(() => {
    const items = Array.from({ length: 120 }, (_, i) => ({ nombre: i === 0 ? 'x'.repeat(110) : `Producto ${i}`, cantidad: 'una cantidad bastante larga '.repeat(3), comprado: i % 3 === 0 }))
    localStorage.setItem('quecocino:compras', JSON.stringify(items))
    localStorage.setItem('quecocino:despensa', JSON.stringify(Array.from({ length: 20 }, (_, i) => `Ingrediente ${i}`)))
    localStorage.setItem('quecocino:favoritas', JSON.stringify(['arroz-con-huevo', 'huevos-pericos']))
  })
  for (const ruta of ['/compras', '/despensa', '/favoritas']) {
    await page.goto(ruta)
    await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth), ruta).toBeLessThanOrEqual(375)
  }
})
