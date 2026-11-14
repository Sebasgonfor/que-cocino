# ¿Qué cocino?

Dime qué tienes en la nevera y te digo qué cocinar. Escribe los ingredientes que tienes y la app te muestra las recetas ordenadas por cuánto de cada una ya puedes hacer, qué te falta y cómo prepararla.

Proyecto de la Formativa No1 de Desarrollo Web: una **API REST de consulta** y un **frontend que la consume**, en un solo proyecto Next.js.

- **Demo:** https://que-cocino-weld.vercel.app
- **Stack:** Next.js 16 (App Router y Route Handlers), React 19, TypeScript, Tailwind CSS 4, Motion, Radix Dialog, Vitest, Playwright.

## Cómo correrlo

Necesitas Node 22 (ver `.nvmrc`).

```bash
npm install
npm run dev
```

Abre http://localhost:3000.

## API

Todas las respuestas son JSON. Los ingredientes no distinguen mayúsculas, tildes ni plural (`HUEVOS` = `huevo`). Sal, pimienta, aceite, agua y azúcar se asumen y no cuentan.

### `GET /api/recetas?ingredientes=a,b,c`

Recetas que puedes cocinar, ordenadas por coincidencia (más alta primero), luego por menos ingredientes faltantes y luego por menor tiempo. Las de 0 % no aparecen. Sin `ingredientes` devuelve todas, ordenadas por tiempo y con `coincidencia: null`.

```bash
curl 'http://localhost:3000/api/recetas?ingredientes=huevo,arroz,tomate'
```

```json
{
  "total": 11,
  "resultados": [
    { "id": "arroz-con-huevo", "nombre": "Arroz con huevo", "coincidencia": 100, "faltan": [], "tiempo": 15, "...": "..." }
  ]
}
```

Límites: máximo 500 caracteres y 20 ingredientes.

### `GET /api/recetas/:id`

Una receta completa con ingredientes (cantidad, opcional) y pasos.

```bash
curl http://localhost:3000/api/recetas/arroz-con-huevo
```

### `GET /api/ingredientes?q=texto`

Lista ordenada de ingredientes conocidos (sin básicos). `q` filtra por texto.

```bash
curl 'http://localhost:3000/api/ingredientes?q=ceb'
```

```json
["Cebolla", "Cebolla larga"]
```

### Errores

Siempre con la misma forma:

```json
{ "error": { "codigo": "NO_ENCONTRADO", "mensaje": "No existe una receta con id 'pizza'." } }
```

| Código | HTTP | Cuándo |
|---|---|---|
| `PARAMETRO_INVALIDO` | 400 | `ingredientes` pasa de 500 caracteres o de 20 elementos |
| `NO_ENCONTRADO` | 404 | La receta no existe |

## Pruebas

```bash
npm test          # unitarias e integración de la API (Vitest)
npm run e2e       # flujo completo en el navegador (Playwright, compila y arranca la app)
npm run lint
npx tsc --noEmit
```

El CI de GitHub Actions corre lint, tipos, pruebas, build y e2e en cada push.

## Estructura

```
app/api/        Route Handlers (el backend)
lib/recetas/    Lógica de coincidencia y normalización (funciones puras, con pruebas)
data/           recetas.json (16 recetas)
components/     Interfaz
hooks/          useRecetas (búsqueda con debounce y cancelación), useRecetaUrl
e2e/            Pruebas de Playwright
```

## Créditos

Las fotos de `public/fotos/` tienen licencias libres. Autores y licencias en [`public/fotos/CREDITOS.md`](public/fotos/CREDITOS.md).
