# ¿Qué cocino?

Dime qué tienes en la nevera y te digo qué cocinar. Escribe los ingredientes que tienes y la app te muestra las recetas ordenadas por cuánto de cada una ya puedes hacer, qué te falta y cómo prepararla.

Proyecto de Desarrollo Web. **Formativa 1:** una API REST de consulta y un frontend que la consume. **Formativa 2:** el backend sale a un servidor real con base de datos (**Firestore**), se prueba y se despliega en Vercel.

- **Demo:** https://que-cocino-weld.vercel.app
- **Stack:** Next.js 16 (App Router y Route Handlers), React 19, TypeScript, Tailwind CSS 4, Motion, Radix Dialog, Firebase Admin (Firestore), Vitest, Playwright.

## Qué puedes hacer

- **Buscar por ingredientes:** escribe lo que tienes (con autocompletado) y ves las recetas ordenadas por porcentaje de coincidencia, con lo que te falta.
- **Ver el detalle:** ingredientes marcados como *Tienes*, *Te falta*, *Opcional* o *Básico*, y los pasos. El enlace se puede compartir (`?receta=<id>`).
- **Modo cocina** (`/cocinar/<id>`): guía paso a paso a pantalla completa. Los tiempos del texto («3 minutos», «1 hora») se convierten solos en temporizadores que siguen corriendo al cambiar de paso. Teclado (← → y espacio), gesto de deslizar, pantalla encendida y lectura en voz alta cuando el navegador lo permite.
- **Tema claro, oscuro o automático**, con la elección guardada.
- **Favoritas:** el corazón en cada receta las guarda; la pantalla `/favoritas` las reúne.
- **Despensa** (`/despensa`): guarda lo que siempre tienes en casa y con un botón ves qué puedes cocinar. En el inicio, «Usar mi despensa» rellena la búsqueda.
- **Lista de compras** (`/compras`): desde una receta agregas lo que te falta; marcas lo comprado, lo pasas a la despensa o lo limpias.
- **Filtrar** por categoría y por tiempo máximo (Hasta 15 min, 30 min o 1 h). Los filtros viven en la URL y se pueden compartir.
- **Catálogo:** 41 recetas caseras y 57 ingredientes, todas con foto de licencia libre.

## Cómo correrlo

Necesitas Node 22 (ver `.nvmrc`).

```bash
npm install
npm run dev
```

Abre http://localhost:3000. Sin credenciales de Firebase la API lee `data/recetas.json`, así que funciona sin configurar nada. Para usar Firestore mira [Base de datos](#base-de-datos).

## API

Todas las respuestas son JSON. Los ingredientes no distinguen mayúsculas, tildes ni plural (`HUEVOS` = `huevo`). Sal, pimienta, aceite, agua y azúcar se asumen y no cuentan.

### `GET /api/recetas?ingredientes=a,b,c`

Recetas que puedes cocinar, ordenadas por coincidencia (más alta primero), luego por menos ingredientes faltantes y luego por menor tiempo. Las de 0 % no aparecen. Sin `ingredientes` devuelve todas, ordenadas por tiempo y con `coincidencia: null`.

Filtros opcionales, combinables entre sí y con los ingredientes:

| Parámetro | Valores |
|---|---|
| `categoria` | `desayuno`, `almuerzo`, `cena`, `postre`, `snack` |
| `tiempoMax` | minutos, entero entre 1 y 1440 |
| `dificultad` | `facil`, `media` |
| `ids` | lista de ids separados por coma (máximo 50). La usa la pantalla de favoritas |

```bash
curl 'http://localhost:3000/api/recetas?ingredientes=huevo,arroz,tomate'
curl 'http://localhost:3000/api/recetas?categoria=postre&tiempoMax=15'
```

```json
{
  "total": 22,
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

### `GET /api/categorias`

Las cinco categorías con su nombre y cuántas recetas tiene cada una.

```json
[{ "id": "postre", "nombre": "Postre", "total": 4 }]
```

### `GET /api/salud`

Para comprobar un despliegue con una sola petición: estado, fuente de datos en uso (`firestore` o `json`), número de recetas y si se está sirviendo una copia vieja.

```json
{ "estado": "ok", "fuente": "firestore", "recetas": 41, "obsoleto": false, "hora": "2026-11-28T00:11:46.417Z" }
```

### Errores

Siempre con la misma forma:

```json
{ "error": { "codigo": "NO_ENCONTRADO", "mensaje": "No existe una receta con id 'pizza'." } }
```

| Código | HTTP | Cuándo |
|---|---|---|
| `PARAMETRO_INVALIDO` | 400 | `ingredientes` pasa de 500 caracteres o de 20 elementos, o un filtro tiene un valor que no existe |
| `NO_ENCONTRADO` | 404 | La receta no existe |
| `FUENTE_NO_DISPONIBLE` | 503 | Firestore no responde y no hay ninguna copia guardada |

## Base de datos

Las recetas viven en Firestore, colección `recetas` (un documento por receta; el campo `orden` conserva el orden del catálogo). El backend es la API de Next.js en Vercel: es el único que habla con la base, con una cuenta de servicio. Las reglas de Firestore están cerradas, el navegador nunca la toca.

- **Caché:** la API guarda el catálogo 60 s en memoria, así que una ráfaga de peticiones cuesta una sola lectura.
- **Si Firestore falla:** con una copia previa, la API la sigue sirviendo y `/api/salud` marca `obsoleto: true`. Sin copia responde `503 FUENTE_NO_DISPONIBLE`.
- **Sin credenciales** (desarrollo, CI, pruebas): lee `data/recetas.json`.

Variable de entorno (el JSON completo de la cuenta de servicio, en una sola línea):

```bash
FIREBASE_SERVICE_ACCOUNT='{"type":"service_account", ...}'
```

En local va en `.env.local`, que Git ignora. En Vercel se guarda como variable *sensitive*. Para cargar o recargar el catálogo (se puede repetir sin duplicar):

```bash
FIREBASE_SERVICE_ACCOUNT="$(cat ruta/a/clave.json)" node scripts/cargar-firestore.mjs
```

### Datos personales

Favoritas, despensa y lista de compras se guardan en el navegador (`localStorage`, claves `quecocino:*`), sin cuentas. Se actualizan al instante entre pantallas y pestañas. No se sincronizan entre dispositivos: eso pediría iniciar sesión, y queda fuera de este alcance.

## Pruebas

```bash
npm test          # unitarias, componentes e integración de la API (Vitest)
npm run e2e       # flujo completo en el navegador (Playwright, compila y arranca la app)
npm run lint
npx next typegen && npx tsc --noEmit
```

El CI de GitHub Actions corre lint, tipos, pruebas, build y e2e en cada push.

## Estructura

```
app/api/              Route Handlers (el backend): recetas, recetas/[id], ingredientes, categorias, salud
app/(principal)/      Pantalla de búsqueda con su encabezado y navegación
app/cocinar/[id]/     Modo cocina (pantalla inmersiva)
lib/recetas/          Coincidencia, normalización y filtros (funciones puras); repositorio con caché
lib/recetas/fuentes/  Fuente Firestore
scripts/              Carga del catálogo a Firestore
lib/cocina/           Detección de tiempos en los pasos
data/                 recetas.json (41 recetas)
components/           Interfaz (búsqueda, filtros, favoritas, despensa, compras, modo cocina)
lib/almacen/          Almacenes en localStorage (favoritas, despensa, compras)
hooks/                useRecetas (debounce y cancelación), useRecetaUrl, useTemporizadores
tests/, e2e/          Pruebas de Vitest y Playwright
docs/, odd/           Plan de implementación y documentos de cada funcionalidad
```

## Créditos

Las fotos de `public/fotos/` tienen licencias libres. Autores y licencias en [`public/fotos/CREDITOS.md`](public/fotos/CREDITOS.md).
