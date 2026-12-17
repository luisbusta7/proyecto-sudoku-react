# Fase 2 · Mejoras prácticas del Sudoku

Feature branch `feat/fase-2-mejoras`. Implements points 1-4 of the agreed proposal plus their tests.
Workers: read this whole document until `## Log` before working.

## Specs

- **S1 · Más tableros distintos** (proposal point 1, quoted): "`src/utils/generator.js` solo tiene **2 tableros por nivel**, así que a la tercera partida el usuario ya repite." "Solución barata: transformar los tableros que ya tienes antes de servirlos. Se pueden cambiar los dígitos entre sí, intercambiar filas o columnas dentro de su bloque, intercambiar bloques enteros o girar el tablero. Ninguno de estos cambios afecta a que tenga solución única ni a su dificultad".
  - The transformed puzzle keeps the same number of givens, its solution is valid, the puzzle's givens match the solution, and the puzzle has exactly one solution.
- **S2 · Pedir confirmación antes de perder la partida** (proposal point 2, quoted): "'Nueva partida', 'Reiniciar' y 'Resolver' borran el progreso sin preguntar. Lo peor es **cambiar la dificultad en el selector**: llama directamente a `newGame` y descarta la partida en curso. Basta con un diálogo de confirmación cuando hay progreso sin terminar."
  - Progress = the game is not completed and the player has entered at least one value or note. Without progress the action runs directly.
  - Cancelling leaves the board, timer and selected level unchanged (the level selector reverts).
- **S3 · Pausa automática al cambiar de pestaña** (proposal point 3, quoted): "`useGameTimer` sigue contando aunque el usuario esté en otra pestaña o haya bloqueado el móvil. Eso le cuenta tiempo que no ha jugado y estropea los récords. Se arregla pausando el juego con el evento `visibilitychange`."
  - When the document becomes hidden during an active game, the game pauses (same state as the Pause button). Returning does not auto-resume; the player presses "Reanudar".
- **S4 · Aviso de errores al escribir (opcional)** (proposal point 4, quoted): "Propongo un ajuste 'Avisar de errores' que compare con `solution`, que ya está guardada, más un contador de errores. Igual que con las pistas, una partida con errores no contaría como récord."
  - The setting is off by default and persisted in localStorage. When on, a value that differs from `solution` is marked as an error immediately and increments the game's error counter (saved with the game). A game finished with errors > 0 does not set a best time.
- **S5 · Tests** (user L1: "junto con sus test"): each of S1-S4 is covered by automated tests run with `npm test`.

## Tasks

- [ ] T1 · S5 · Test infrastructure (Vitest + jsdom + Testing Library, `npm test`, smoke test) · inline · Risk: item 5 (new devDependencies, lockfile used by CI `npm ci`) · commit: 78a9f3d (verifier: met; npm ci + build + test from clean copy: pass; native review blocked: no model configured for review-risk, lineage review-dd1d89c200fc6cca)
- [x] T2 · S1, S5 · Board transformations in generator + tests + README · inline · Risk: none · commit: see git log (feat: transform catalog boards)
- [x] T3 · S2, S5 · Confirmation dialog for new game / level change / reset / solve + tests + README · inline · Risk: none · commit: see git log (feat: confirm before losing progress)
- [x] T4 · S3, S5 · Auto-pause on `visibilitychange` + tests + README · inline · Risk: none · commit: see git log (feat: auto-pause when the page is hidden)
- [x] T5 · S4, S5 · "Avisar de errores" setting, error counter, record rule + tests + README · inline · Risk: none (saved-game field added as optional; older saves load with 0) · commit: see git log (feat: optional mistake warning)

## Log

- L1 (user, verbatim): "hagamos los puntos 1,2,3 y 4 juto con sus test. Para este paso vamos a usar algun agente?"
- L2 (decision): inline writing; units T3-T5 share `src/App.jsx`, T2 is small. Independent `gentle-ai-verify` for T1 (Risk item 5).
- L3 (evidence): T1 verifier met all checks; `npm ci` + build + test from a clean copy of 78a9f3d pass. Native review of T1 blocked: no model configured for `review-risk` (user action).
- L4 (slice boundary): T1-T3 (78a9f3d..925113e) exceed ~400 authored lines; T4-T5 form a second review slice.
