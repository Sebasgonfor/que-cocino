# Modo cocina — guía paso a paso con temporizadores

- **Objetivo:** "Empezar a cocinar" abre una pantalla nueva, inmersiva, que guía la receta paso a paso y crea temporizadores solos a partir del texto de cada paso.
- **Diseño aprobado (2026-11-13):** canvas https://claude.ai/artifact/PPQDMDTX6tZfgzo2fXD2gK, artboards `Cocina`, `Cocina-Movil`, `Cocina-Movil-Timers`, `Cocina-Listo` + nota "Cómo funciona".
- **Alcance autorizado:** ruta `/cocinar/[id]`, detección de tiempos, temporizadores múltiples, navegación por teclado y gesto, pantalla encendida, leer en voz alta, pantalla final. Fuera: favoritos, lista de compras, notificaciones del sistema con permiso.
- **TDD:** activado; Vitest (unit/componentes) + Playwright (e2e).
- **Rama:** feat/fase-1. **Ruta de implementación:** delegado directo (un escritor; 2+ archivos no triviales).
- **Restricciones:** el frontend consume la API (`GET /api/recetas/:id`), copy en español neutro con tú, tokens del sistema visual, reduce motion, cursores/foco/scroll/contraste según preferencias del usuario. No tocar `data/recetas.json`, `public/fotos/` ni `CREDITOS.md` (otro trabajo en curso).

## Tareas

| ID | Tarea | Ruta | Estado | Evidencia |
|----|-------|------|--------|-----------|
| C1 | `detectarTiempos(paso)` en `lib/cocina/tiempos.ts` | delegado | hecho | c70584f |
| C2 | `useTemporizadores` (varios, por timestamps, aviso al terminar) | delegado | hecho | 7ca8062 |
| C3 | Ruta `/cocinar/[id]` inmersiva (sin header ni barra) + `ModoCocina` según diseño | delegado | hecho | 3af3e0e |
| C4 | Botón "Empezar a cocinar" del detalle navega a la ruta; e2e del flujo | delegado | hecho | 50055b5 |

## Criterios de aceptación
- Los tiempos del texto ("3 minutos", "1 hora", "2 minutos por lado", "45 minutos") se muestran como chip que crea el temporizador; pasos sin tiempo no muestran temporizador.
- Iniciar, pausar, +1 min, reiniciar. Un temporizador sigue al cambiar de paso y aparece como píldora arriba (naranja en el último minuto); tocarla vuelve a su paso.
- Al llegar a cero: sonido, vibración si existe, aviso `role="alert"`.
- ← → cambian de paso, espacio inicia/pausa; deslizar en táctil. Último paso: "Terminé" → pantalla final con tiempo total, "Volver a las recetas" y "Cocinar otra vez".
- Pantalla encendida (Wake Lock) y leer en voz alta solo si el navegador lo soporta.
- Estados: cargando, receta inexistente (404) y error de red con reintentar.

## Verificación
- Escritor: vitest 86/86, tsc limpio, lint limpio, playwright 23/23.
- Verificación propia: vitest 86/86, playwright 23/23, navegador: escritorio oscuro paso 1→2→3 con píldora corriendo y pantalla final; móvil 375 claro sin scroll horizontal.
- Pendiente: probar en un teléfono real (Wake Lock, voz, vibración).

## Siguiente paso
Desplegar junto con las fotos.
