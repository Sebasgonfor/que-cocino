import { expect, test, type Page } from '@playwright/test'

// WCAG relative-luminance contrast between two CSS rgb() colors, computed in the page.
async function contraste(page: Page, selector: string, opciones: { pseudo?: string; fondoDe: string }) {
  return page.evaluate(
    ({ selector, pseudo, fondoDe }) => {
      const rgb = (c: string) => (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number)
      const lum = (c: string) => {
        const [r, g, b] = rgb(c).map(v => {
          const s = v / 255
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
        })
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      const texto = getComputedStyle(document.querySelector(selector)!, pseudo ?? null).color
      const fondo = getComputedStyle(document.querySelector(fondoDe)!).backgroundColor
      const [a, b] = [lum(texto), lum(fondo)].sort((x, y) => y - x)
      return (a + 0.05) / (b + 0.05)
    },
    { selector, pseudo: opciones.pseudo, fondoDe: opciones.fondoDe },
  )
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} mode`, () => {
    test.use({ colorScheme })

    test('input placeholder passes AA against the field', async ({ page }) => {
      await page.goto('/')
      await expect(page.getByRole('combobox')).toBeVisible()
      const ratio = await contraste(page, '[role=combobox]', { pseudo: '::placeholder', fondoDe: 'div:has(> [role=combobox])' })
      expect(ratio).toBeGreaterThanOrEqual(4.5)
    })

    test('a recipe without photo gets a dark placeholder under white text', async ({ page }) => {
      // Every real recipe has a photo now, so simulate one without it.
      await page.route('**/api/recetas?*', async route => {
        const res = await route.fetch()
        const body = await res.json()
        body.resultados[0].imagen = null
        await route.fulfill({ response: res, json: body })
      })
      await page.goto('/?ingredientes=Pollo')
      const sinFoto = page.locator('[data-sin-foto]').first()
      await expect(sinFoto).toBeVisible()
      const fondo = await sinFoto.evaluate(el => getComputedStyle(el).backgroundImage + getComputedStyle(el).backgroundColor)
      const valores = (fondo.match(/rgb\(([^)]+)\)/g) ?? []).map(c => (c.match(/\d+/g) ?? []).slice(0, 3).map(Number))
      expect(valores.length).toBeGreaterThan(0)
      // Every stop must be dark enough for white text (luminance channel average under 90).
      for (const [r, g, b] of valores) expect((r + g + b) / 3).toBeLessThan(90)
    })
  })
}

test.describe('detail over a light photo', () => {
  test('blurs the page behind the sheet', async ({ page }) => {
    await page.goto('/?receta=huevos-pericos')
    await expect(page.getByRole('dialog')).toBeVisible()
    const filtro = await page.locator('[data-fondo-detalle]').evaluate(el => getComputedStyle(el).backdropFilter)
    expect(filtro).toContain('blur')
  })

  test('darkens the top of the photo under the clear-glass buttons', async ({ page }) => {
    await page.goto('/?receta=huevos-pericos')
    const velo = page.getByRole('dialog').locator('[data-velo]')
    await expect(velo).toBeAttached()
    const fondo = await velo.evaluate(el => getComputedStyle(el).backgroundImage)
    const alfa = Number(fondo.match(/rgba\(0, 0, 0, ([\d.]+)\)/)?.[1] ?? 0)
    expect(alfa).toBeGreaterThanOrEqual(0.4)
  })
  test('the sheet uses a thin, quiet scrollbar', async ({ page }) => {
    await page.goto('/?receta=huevos-pericos')
    const estilo = await page.getByRole('dialog').evaluate(el => {
      const c = getComputedStyle(el)
      return { ancho: c.scrollbarWidth, color: c.scrollbarColor }
    })
    expect(estilo.ancho).toBe('thin')
    expect(estilo.color).not.toBe('auto')
  })
})

test('clickable things show the hand cursor, disabled ones do not', async ({ page }) => {
  await page.goto('/?ingredientes=Huevo')
  const cursor = (sel: string) => page.locator(sel).first().evaluate(el => getComputedStyle(el).cursor)
  await expect(page.locator('[data-receta]').first()).toBeVisible()
  expect(await cursor('[data-receta]')).toBe('pointer')
  expect(await cursor('button[aria-label^="Quitar"]')).toBe('pointer')
  expect(await cursor('nav button[aria-disabled="true"]')).toBe('not-allowed')
})

test('the search field shows one soft focus ring, not two outlines', async ({ page }) => {
  await page.goto('/')
  const input = page.getByRole('combobox')
  await input.focus()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  const estilos = await input.evaluate(el => ({
    input: getComputedStyle(el).outlineStyle,
    campo: getComputedStyle(el.parentElement!).outlineStyle,
    halo: getComputedStyle(el.parentElement!).boxShadow,
  }))
  expect(estilos.input).toBe('none')
  expect(estilos.campo).toBe('none')
  expect(estilos.halo).not.toBe('none')
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`chip remove icon has 3:1 contrast in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme })
    await page.goto('/?ingredientes=Arroz')
    const icono = page.locator('button[aria-label="Quitar Arroz"] svg').last()
    await expect(icono).toBeVisible()
    const [xVsCirculo, circuloVsChip] = await icono.evaluate(svg => {
      const lum = (c: string) => {
        const [r, g, b] = (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number).map(v => {
          const s = v / 255
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
        })
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      const ratio = (a: string, b: string) => {
        const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m)
        return (x + 0.05) / (y + 0.05)
      }
      const circulo = getComputedStyle(svg.querySelector('circle')!).fill
      const x = getComputedStyle(svg.querySelector('path')!).stroke
      const chip = getComputedStyle(svg.closest('button')!).backgroundColor
      return [ratio(x, circulo), ratio(circulo, chip)]
    })
    expect(xVsCirculo).toBeGreaterThanOrEqual(3)
    expect(circuloVsChip).toBeGreaterThanOrEqual(3)
  })
}
