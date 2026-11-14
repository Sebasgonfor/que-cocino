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
      const ratio = await contraste(page, '[role=combobox]', { pseudo: '::placeholder', fondoDe: 'div:has(> [role=combobox])' })
      expect(ratio).toBeGreaterThanOrEqual(4.5)
    })

    test('a recipe without photo gets a dark placeholder under white text', async ({ page }) => {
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
