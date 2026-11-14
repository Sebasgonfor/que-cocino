# ¿Qué cocino? — Fase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship Fase 1 of ¿Qué cocino? (Formativa No1, due Monday 2026-11-16 22:00): a REST API of recipes searchable by ingredients plus an Apple-style frontend that consumes it, deployed on Vercel.

**Architecture:** One Next.js App Router project. Route Handlers under `app/api/` are the backend; they read `data/recetas.json` through pure functions in `lib/recetas/` that hold all matching logic. The frontend is a client page that calls the API with `fetch` (never imports the data directly), keeps search state in the URL, and animates state changes with Motion.

**Tech Stack:** Next.js (latest stable, App Router) · TypeScript strict · Tailwind CSS · shadcn/ui (only where a primitive helps: Dialog) · Motion (`motion/react`) · Vitest · Playwright · GitHub Actions · Vercel.

**Spec:** PRD — https://claude.ai/artifact/VqexxduHYb423osgyrst5m (sections: Fases, Requisitos funcionales RF-01..RF-13, Requisitos no funcionales RNF-01..RNF-08, Lógica de coincidencia, Matriz de estados, Reglas de interacción, Wireframes). Approved visual design (variant D, Apple style) — https://claude.ai/artifact/PPQDMDTX6tZfgzo2fXD2gK (artboards `Apple`, `Apple-Detalle`, `Apple-Movil`, `Apple-Movil-Detalle`).

## Global Constraints

- Fase 1 scope only: RF-01..RF-10. Filters by category/time and `/api/categorias` (RF-11, RF-12) are Fase 2; favorites, shopping list, AI (RF-13) are out.
- Data: `data/recetas.json` (16 recipes, already in the repo). Fields per recipe: `id`, `nombre`, `categoria` (`desayuno|almuerzo|cena|postre|snack`), `tiempo` (min), `porciones`, `dificultad` (`facil|media`), `imagen` (`/fotos/<file>.jpg` or `null`), `ingredientes[{nombre, cantidad, opcional?}]`, `pasos[]`.
- Básicos never count: `sal`, `pimienta`, `aceite`, `agua`, `azucar` (compared normalized).
- Normalization: lowercase, strip accents (NFD), trim, collapse spaces; plural to singular by trying `w`, `w` minus `es`, `w` minus `s` against known ingredient names, else `w` minus trailing `s`. A user word `h` matches ingredient `n` when `n === h` or `n` starts with `h + " "`.
- Coincidencia = `round(100 * tengo / necesarios)` over non-basic, non-optional ingredients. Drop 0%. Sort: coincidencia desc, fewer `faltan` first, lower `tiempo` first. Empty `ingredientes` param = full list sorted by `tiempo`, `coincidencia: null`.
- Error body, always JSON: `{ "error": { "codigo": "<CODE>", "mensaje": "<Spanish sentence>" } }`. Codes: `PARAMETRO_INVALIDO` (400), `NO_ENCONTRADO` (404). No user input may produce a 500 (RNF-06).
- API under 200 ms locally (RNF-01); page usable at 375 px (RNF-05); WCAG 2.2 AA contrast, keyboard and focus, `prefers-reduced-motion` respected (RNF-04); animations use only `transform`/`opacity`, none longer than 480 ms (RNF-03).
- Visual system (variant D): font stack `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", system-ui, sans-serif`; background `#F5F5F7`; surface `#FFFFFF`; text `#1D1D1F`; secondary `#6E6E73`; separators `#E5E5EA`; accent `#007AFF`; success `#34C759` (text on light `#248A3D`); warning `#FF9500`; card radius 22 px (hero 28 px); body text 17 px, never thinner than Regular. Dark mode: background `#000000`, surface `#1C1C1E`, text `#F5F5F7`, secondary `#98989D`, separators `#38383A`.
- Liquid Glass only on the floating control layer (bottom nav bar, action bar, buttons over photos). Content (cards, lists, badges) stays solid. Glass recipe: `background: rgba(255,255,255,.58)`, `border: 1px solid rgba(255,255,255,.88)`, `backdrop-filter: blur(22px) saturate(180%)`, `box-shadow: 0 10px 30px rgba(0,0,0,.16), inset 0 1px 0 rgba(255,255,255,.95)`; over photos use the clear variant `rgba(255,255,255,.22)`.
- Motion: spring-like ease `cubic-bezier(.32,.72,0,1)`, 480 ms for layout/shared transitions, 200 ms for hover/press; card → detail uses a shared `layoutId`.
- Copy in neutral Spanish with tú. Photos credited in `public/fotos/CREDITOS.md` and linked from the footer.
- Every task ends with its Definition of Done from the PRD (tests, states, keyboard, 375 px, reduced motion) and evidence recorded in the commit message body or the task notes.

## Review Focus

1. **Fast typing races:** an older response must never overwrite a newer one (abort previous request; ignore stale results) — test in Task 5.
2. **Unknown ingredient typed** (e.g. "quinoa"): chip is added, API returns `[]`, empty state suggests removing a chip — tests in Task 2 and Task 5.
3. **Deep link with an invalid recipe** (`/?receta=pizza`): page shows the list and a toast "Esa receta ya no está disponible", no crash — test in Task 6.
4. **Weird query strings** (`ingredientes=,,%20,HUEVOS`, very long values, repeated params): API returns 200 with normalized result or 400, never 500 — test in Task 3.
5. **Reduced motion and browsers without View Transitions/backdrop-filter:** everything still works, glass falls back to solid `rgba(255,255,255,.92)` — check in Task 4 (CSS `@supports`) and Task 7 (Playwright with `reducedMotion: 'reduce'`).

---

### Task 1: Walking skeleton deployed

**Files:**
- Create (scaffold): Next.js app at repo root, `vitest.config.ts`, `.github/workflows/ci.yml`, `.nvmrc`
- Create: `lib/recetas/tipos.ts`, `lib/recetas/datos.ts`, `app/api/ingredientes/route.ts`, `tests/api/ingredientes.test.ts`, `README.md`
- Keep: `data/recetas.json`, `public/fotos/*`

**Interfaces:**
- Produces: `type Categoria`, `type Ingrediente = { nombre: string; cantidad: string; opcional?: boolean }`, `type Receta`, `RECETAS: readonly Receta[]` and `listarIngredientes(q?: string): string[]` in `lib/recetas/datos.ts`.

- [ ] **Step 1: Scaffold.** Run `npx create-next-app@latest ../que-cocino-scaffold --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm`, copy its contents into this repo without overwriting `public/fotos` or `data`, delete the scaffold folder. Add `vitest`, `@vitejs/plugin-react`, `vite-tsconfig-paths`. Set `"strict": true`. `git init` if needed, branch `feat/fase-1`.
- [ ] **Step 2: Write the failing test** `tests/api/ingredientes.test.ts`: `GET(new Request('http://x/api/ingredientes'))` returns 200 with a sorted array without básicos (contains `"Huevo"`, not `"Sal"`); `?q=to` returns only names whose normalized form contains "to" (includes `"Tomate"` and `"Pimentón"`, excludes `"Papa"`).
- [ ] **Step 3: Run** `npx vitest run tests/api/ingredientes.test.ts` → FAIL (module not found).
- [ ] **Step 4: Implement** `RECETAS` (typed import of the JSON), `listarIngredientes(q?: string): string[]` (unique display names, básicos excluded, `localeCompare(…, 'es')` sort, normalized `includes` filter) and `GET(req: Request): Response` in `app/api/ingredientes/route.ts`.
- [ ] **Step 5: Run** the test → PASS. Replace `app/page.tsx` with a plain page that fetches `/api/ingredientes` and lists them (temporary).
- [ ] **Step 6: CI.** `.github/workflows/ci.yml`: Node from `.nvmrc`, `npm ci`, `npm run lint`, `npx tsc --noEmit`, `npx vitest run`, `npm run build` on push and PR.
- [ ] **Step 7: Deploy.** User step: create the GitHub repo and connect it to Vercel (user signs in). Verify `https://<project>.vercel.app/api/ingredientes` returns the list.
- [ ] **Step 8: Commit** `feat: walking skeleton with ingredientes endpoint and CI`.

### Task 2: Matching logic (RF-01..RF-04)

**Files:**
- Create: `lib/recetas/normalizar.ts`, `lib/recetas/coincidencia.ts`, `tests/lib/normalizar.test.ts`, `tests/lib/coincidencia.test.ts`

**Interfaces:**
- Consumes: `Receta`, `RECETAS`.
- Produces: `norm(s: string): string`, `canon(word: string, conocidos: ReadonlySet<string>): string`, `esBasico(nombre: string): boolean`, `type Resultado = Receta & { coincidencia: number | null; faltan: string[] }`, `buscar(tengo: readonly string[], recetas?: readonly Receta[]): Resultado[]`.

- [ ] **Step 1: Write failing tests.**
  - `norm(' HUEVO ') === 'huevo'`, `norm('Fríjol') === 'frijol'`.
  - `canon('Huevos', conocidos) === 'huevo'`, `canon('LIMONES', conocidos) === 'limon'`, `canon('quinoa', conocidos) === 'quinoa'`.
  - `buscar(['huevo','arroz','tomate'])` first item `arroz-con-huevo` with `coincidencia: 100`, `faltan: []`; `huevos-pericos` has `coincidencia: 67`, `faltan: ['Cebolla larga']`.
  - `buscar(['cebolla'])` includes `huevos-pericos` at 33 (prefix rule).
  - Recipe needing arroz, huevo and sal gives 100 with `['arroz','huevo']` (básicos excluded).
  - `buscar(['quinoa'])` → `[]`; `buscar([])` → 16 items, `coincidencia: null`, sorted by `tiempo`.
  - Same input twice returns identical order (stable sort).
- [ ] **Step 2: Run** `npx vitest run tests/lib` → FAIL.
- [ ] **Step 3: Implement** per Global Constraints (normalization, prefix match, rounding, sort keys). `buscar` dedupes `tengo` after `canon`.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat: ingredient matching logic with tests`.

### Task 3: Recipes API (RF-05, RF-06, RNF-06)

**Files:**
- Create: `lib/api/errores.ts`, `app/api/recetas/route.ts`, `app/api/recetas/[id]/route.ts`, `tests/api/recetas.test.ts`

**Interfaces:**
- Consumes: `buscar`, `RECETAS`.
- Produces: `errorJson(status: 400 | 404, codigo: 'PARAMETRO_INVALIDO' | 'NO_ENCONTRADO', mensaje: string): Response`; `GET /api/recetas?ingredientes=a,b` → `{ total: number, resultados: Resultado[] }`; `GET /api/recetas/:id` → `Receta` or 404.

- [ ] **Step 1: Write failing tests.**
  - `?ingredientes=huevo,arroz,tomate` → 200, `total` equals `resultados.length`, first id `arroz-con-huevo`.
  - `?ingredientes=,,%20,HUEVOS` → 200 and same result as `?ingredientes=huevo`.
  - `ingredientes` longer than 500 chars or more than 20 items → 400 `PARAMETRO_INVALIDO` with Spanish `mensaje`.
  - `/api/recetas/arroz-con-huevo` → 200 with `pasos.length === 3`; `/api/recetas/pizza` → 404 `NO_ENCONTRADO`, `mensaje` "No existe una receta con id 'pizza'.".
  - Every response has `content-type: application/json`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** the handlers; wrap each in `try/catch` that returns `errorJson` instead of throwing.
- [ ] **Step 4: Run** → PASS; time `buscar` on 16 recipes in a test (`performance.now()` delta < 50 ms).
- [ ] **Step 5: Commit** `feat: recetas endpoints with validation and JSON errors`.

### Task 4: Visual system and app shell (variant D)

**Files:**
- Modify: `app/globals.css`, `app/layout.tsx`
- Create: `components/BarraNavegacion.tsx`, `components/Glass.module.css` (or Tailwind utilities in `globals.css` under `@layer components`), `components/iconos.tsx`

**Interfaces:**
- Produces: CSS variables `--bg --surface --text --secondary --separator --accent --success --success-text --warning` (light + dark via `prefers-color-scheme`), utility classes `.glass` and `.glass-clear`, `<BarraNavegacion activa="recetas" />`, icon components `IconoHuevo`, `IconoArroz`, `IconoTomate`, `IconoReloj`, `IconoCheck`, `IconoCorazon`, `IconoCompartir`, `IconoCerrar`, `IconoPlay`, `IconoTemporizador` (inline SVG, `aria-hidden`).

- [ ] **Step 1:** Tokens and font stack from Global Constraints; `.glass` with `@supports not (backdrop-filter: blur(1px))` fallback to `rgba(255,255,255,.92)`.
- [ ] **Step 2:** `BarraNavegacion` floating glass pill (Recetas active; Despensa, Favoritas, Compras disabled with `aria-disabled` and tooltip "Llega en la Fase 2").
- [ ] **Step 3:** Layout: max width 1100 px, 16 px side gutter, large title "¿Qué cocino?" with date line, `lang="es"`, footer with credits link.
- [ ] **Step 4: Verify** in the browser at 1280 px and 375 px, light and dark, against the `Apple` and `Apple-Movil` artboards; record a screenshot path in the commit body.
- [ ] **Step 5: Commit** `feat: apple-style visual system and shell`.

### Task 5: Search by ingredients with states and motion (RF-01, RF-02, RF-07, RF-08, RF-10)

**Files:**
- Create: `hooks/useRecetas.ts`, `components/BuscadorIngredientes.tsx`, `components/RecetaDestacada.tsx`, `components/TarjetaReceta.tsx`, `components/AnilloCoincidencia.tsx`, `components/Estados.tsx`, `tests/hooks/useRecetas.test.ts`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `GET /api/recetas`, `GET /api/ingredientes`, `Resultado`, icons, `.glass`.
- Produces: `useRecetas(ingredientes: string[]): { estado: 'cargando' | 'listo' | 'error'; resultados: Resultado[]; reintentar(): void; actualizando: boolean }`; `<TarjetaReceta receta={r} onAbrir={(id) => …} />` exposing `layoutId={'receta-' + r.id}` on its photo.

- [ ] **Step 1: Write failing tests** for `useRecetas` with mocked `fetch`: debounces 250 ms; aborts the previous request; a slow first response resolved after a fast second one does not replace it; `estado` goes `cargando → listo`; HTTP error → `estado: 'error'` and `reintentar` refetches.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** the hook (`AbortController`, request id guard). **Step 4: Run** → PASS.
- [ ] **Step 5: UI** per PRD matrix and interaction rules: chips with icons and remove button; combobox with ↑ ↓ Enter Esc; Backspace on empty input removes last chip; duplicate chip shakes instead of duplicating; shortcuts "huevo, arroz, tomate" when empty; básicos line; hero card for the first result (≥ 1 result) and grid (2 cols at 375 px, 4 at ≥ 1024 px); first load = 6 skeletons, later loads dim current results (`opacity .5`); empty = "Ninguna receta usa eso todavía. Prueba quitando un ingrediente" with removable chips; error = message + "Reintentar". Grid reorders with Motion `layout` + `AnimatePresence`; ring animates 0 → value. URL: `?ingredientes=` via `router.replace`.
- [ ] **Step 6: Verify** in the browser: add "Huevos", "arroz", "tomates" → order 100/67/50; type "quinoa" → empty state; throttle network to Slow 3G → dim state, no flicker; record evidence.
- [ ] **Step 7: Commit** `feat: ingredient search with states and layout animations`.

### Task 6: Recipe detail (RF-05, RF-09) with shared transition

**Files:**
- Create: `components/DetalleReceta.tsx`, `hooks/useRecetaUrl.ts`, `tests/components/DetalleReceta.test.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `GET /api/recetas/:id`, `Resultado.faltan`, chips state, `layoutId` from Task 5.
- Produces: `useRecetaUrl(): { id: string | null; abrir(id: string): void; cerrar(): void }` (push `?receta=` on open, `history.back()` on close when it was pushed, else replace).

- [ ] **Step 1: Write failing tests:** ingredient rows show "Tienes" (in chips), "Te falta", "Opcional", "Básico" correctly for `arroz-con-huevo` with chips `huevo`; Esc calls `cerrar`; focus moves to the title on open and returns to the opener card on close.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** a Dialog (shadcn/Radix) as centered sheet on desktop and full-screen sheet on mobile, photo shares `layoutId` with the card, clear-glass buttons over the photo (Cerrar/Volver, Favorita disabled for Fase 1, Compartir uses `navigator.share` when available else copies the URL), metrics row, grouped ingredient list, numbered steps, floating glass action bar ("Empezar a cocinar" scrolls to steps; "Temporizador" disabled with "Llega en la Fase 2"). **Step 4: Run** → PASS.
- [ ] **Step 5: Verify:** browser Back closes the detail; reload with `?receta=arroz-con-huevo` opens it with a fade; `?receta=pizza` shows the list plus toast "Esa receta ya no está disponible".
- [ ] **Step 6: Commit** `feat: recipe detail sheet with shared transition and url state`.

### Task 7: End-to-end, quality pass and delivery

**Files:**
- Create: `e2e/flujo.spec.ts`, `playwright.config.ts`
- Modify: `README.md`, `.github/workflows/ci.yml`

- [ ] **Step 1: Write** `e2e/flujo.spec.ts`: add three chips, first card is "Arroz con huevo" 100%, open detail, Back closes it; repeat with `reducedMotion: 'reduce'`; at 375 × 812 viewport no horizontal scroll (`document.documentElement.scrollWidth <= 375`).
- [ ] **Step 2: Run** `npx playwright test` → PASS; add it to CI.
- [ ] **Step 3: Quality:** Lighthouse mobile on the Vercel URL: Performance ≥ 90, Accessibility ≥ 95 (RNF-02, RNF-04); keyboard-only run of the whole flow; `ui-polish` audit on the main screen and detail; fix findings.
- [ ] **Step 4: README** (Spanish): what it is, how to run (`npm i`, `npm run dev`), endpoints with one `curl` example each and sample response, error format, test commands, Vercel URL, photo credits.
- [ ] **Step 5: Commit** `docs: readme, e2e and quality pass`; user opens the PR / merges and uploads the repo + Vercel links to Moodle (Exia) before 2026-11-16 22:00.
