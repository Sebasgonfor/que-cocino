# ¿Qué cocino? — Fase 1 (Formativa 1)

- **Objetivo:** API REST de recetas por ingredientes + frontend estilo Apple, desplegado en Vercel, entrega lunes 2026-11-16 22:00.
- **Plan:** `docs/superpowers/plans/2026-11-14-que-cocino-fase-1.md` (fuente de las tareas, interfaces y pruebas).
- **Spec:** PRD https://claude.ai/artifact/VqexxduHYb423osgyrst5m · Diseño aprobado (variante D) https://claude.ai/artifact/PPQDMDTX6tZfgzo2fXD2gK
- **Alcance autorizado:** RF-01..RF-10, RNF-01..RNF-08. Fuera: filtros, /categorias, favoritos, IA.
- **TDD:** activado (CLAUDE.md global "Strict TDD Mode: enabled"); runner Vitest; e2e Playwright.
- **Rama:** feat/fase-1 · Ejecución: nativa (executing-plans), revisión final de toda la rama.

## Tareas

| ID | Tarea | Ruta | Estado | Evidencia |
|----|-------|------|--------|-----------|
| T1 | Base desplegada: Next, CI, /api/ingredientes | inline (plan detallado, 1 escritor) | hecho (deploy Vercel pendiente: login del usuario) | 6004c3c, npm test 2/2 |
| T2 | Lógica de coincidencia | inline | hecho | 7bcb5d3, npm test 15/15 |
| T3 | API de recetas y errores | inline | hecho | 185ee70, npm test 23/23 + tsc ok |
| T4 | Sistema visual estilo Apple | inline | hecho | ver ledger; lint+tsc ok, verificado en navegador 1280 claro / 375 oscuro |
| T5 | Búsqueda, estados y animaciones | inline | hecho | ver ledger; npm test 30/30, verificado en navegador (100/67/50/33, quinoa vacío, 375 px sin scroll) |
| T6 | Detalle de receta | inline | hecho | ver ledger; npm test 36/36, verificado en navegador (abrir, Back, deep link, ?receta=pizza) |
| T7 | E2E, calidad y README | inline | hecho salvo Vercel/Lighthouse en Vercel | ver ledger; vitest 37/37, playwright 5/5, Lighthouse local móvil: Perf 81-85, A11y 100, BP 100 |

Ruta: el usuario eligió ejecución nativa; el plan ya resuelve diseño e interfaces, por eso no se delega escritura.

## Siguiente paso
Revisión final de toda la rama (revisor fresco), una pasada de correcciones Critical/Important, luego cerrar la rama. Pendiente del usuario: Vercel + Lighthouse en Vercel, entrega en Moodle.
