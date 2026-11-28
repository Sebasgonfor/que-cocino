# Fase 2 del producto — Despensa, Favoritas y Compras

- **Objetivo:** quitar todo "Llega en la Fase 2" de la app construyendo lo que prometía: Favoritas, Despensa y Lista de compras, funcionando de punta a punta, listo para grabar el video de la Formativa 1.
- **Decisión (2026-11-27):** los datos de cada persona viven en `localStorage` (sin cuentas ni escrituras públicas a Firestore). Se documenta como límite: no se sincroniza entre dispositivos.
- **Diseño:** reutiliza el sistema visual existente (tokens, glass, chips, tarjetas); sin lienzo nuevo.
- **Ruta de implementación:** delegado directo, un solo escritor. TDD activado (Vitest unit/componentes, Playwright e2e). Rama: feat/fase-1.
- **Restricciones:** UI en español neutro con tú; cursores pointer, un solo anillo de foco, scrollbars finos, contraste ≥3:1 en iconos pequeños, ambos temas, 375 px y escritorio; no tocar `.env*`, `data/`, `public/fotos/`; sin atribución de IA en commits.

## Tareas
| ID | Tarea | Estado | Evidencia |
|----|-------|--------|-----------|
| P1 | Almacén persistente genérico (`lib/almacen`) con sincronía entre componentes y pestañas, seguro en SSR | hecho | `npx vitest run`: store, merge/dedupe, hooks (15+8 tests) en verde |
| P2 | Favoritas: corazón en detalle y tarjetas, página `/favoritas` (usa `GET /api/recetas?ids=`) | hecho | vitest 163 en verde (API ids, filtros, BotonFavorita, tarjetas, PantallaFavoritas); e2e favoritas en verde |
| P3 | Despensa: página `/despensa` con buscador de ingredientes, "Ver qué puedo cocinar" y "Usar mi despensa" en el inicio | hecho | vitest (PantallaDespensa, Usar mi despensa) y e2e despensa en verde |
| P4 | Compras: "Agregar lo que falta" desde el detalle, página `/compras` (marcar, quitar, limpiar, "pasar a despensa") | hecho | vitest PantallaCompras + agregar lo que falta; e2e compras en verde |
| P5 | Barra de navegación real (enlaces, estado activo, contador de compras); quitar "Temporizador" y todo "Fase 2" | hecho | vitest BarraNavegacion; e2e navegación, cursor y 375 px en verde |

## Criterios de aceptación
- Ningún texto "Fase 2" ni botón desactivado queda en la app.
- Favoritas, despensa y compras sobreviven a recargar y se reflejan al instante entre pantallas.
- Cada pantalla tiene estados vacío, cargando y error; funciona con 0 y con muchos elementos.
- Teclado completo, `aria-*` correctos, `prefers-reduced-motion` respetado.

## Verificación
- `npx vitest run`: 24 archivos, 183 pruebas en verde.
- `npx playwright test`: 31 pruebas en verde (incluye favoritas, despensa, compras, navegación y 375 px).
- `npm run lint`: sin problemas. `npx next typegen && npx tsc --noEmit`: sin errores.
- `rg "Fase 2" app components hooks lib tests e2e`: sin resultados.
