# TESTING-STRATEGY — gates de regresión y aceptación

Baseline `712fb2adcb097e6ca08e82c565c968b3d296f247`: CI success registrado en [49354218013](https://github.com/EmilioSanchez99/GymRoutine/actions/runs/49354218013). No se han ejecutado tests nuevos ni build de 2.0 durante planificación. Las pruebas históricas de catálogo están en `references/test-results.json` y solo validan una demo HTML.

## Pipeline existente a preservar

`.github/workflows/ci.yml` ejecuta Node 24.22.3, npm 12.2.3, instalación estricta, lint/typecheck, validación de catálogo Python, Vitest, Supabase local, migraciones locales, preparación backend, script schema-upgrade, suites cuentas/rutinas, build y E2E Chromium/WebKit. Replicar en rama de ensayo. Nunca apuntar los comandos a un remoto. Verificar configuración local, Docker y CLI `--help`; no copiar claves reales. Comandos existentes:

```bash
npm ci --strict-peer-deps
npm run lint
npm run typecheck
python3 scripts/catalog/import.py --check
python3 -B -m unittest discover -s scripts/catalog
npm test
npm run backend:start
npx --no-install supabase migration up --local
npm run backend:prepare
node scripts/test-schema-upgrade.mjs
npm run test:accounts
npm run test:routines
npm run build
npx playwright install chromium webkit
npm run test:e2e -- --workers=1 --timeout=90000
npm run test:e2e -- --browser=webkit --workers=1 --timeout=90000
```

En Linux CI usar `--with-deps` como workflow. Ajustar flags al script y configuración real si cambian; registrar salida/código de retorno y no declarar PASS si no se ejecutó. No eliminar asserts para adaptar visual; actualizar locators semánticos, no reemplazar por sleep. Evitar snapshots masivos sin revisión.

## Casos obligatorios (todos pendientes de ejecución en 2.0)

| ID | Caso y fixture | Aceptación | Suite existente a conservar/ampliar |
|---|---|---|---|
| T01 | Dos cuentas A/B y anónimo: login/invitación/recovery/logout, cambio pestaña | acceso autorizado, sin datos de A para B o atrás, sin alta pública | accounts, invitation, routes |
| T02 | Inicio con activa, hoy programado y día descanso; semana editada | prioridad correcta, elección manual, plan vs registrado | weekly-recommendation, offline-routine, shell |
| T03 | Inicio doble toque, registrar decimales/0 válido, unilateral y tiempo | un UUID por acción, precisión, reglas existentes | register, set-record |
| T04 | Peso anterior compatible/no comparable, calentamiento, fallo, RIR/RPE | no auto-confirmar; preserve semántica y datos | register, phase-two |
| T05 | 2 descargas, superserie, Rest-Pause, AMRAP; editar/desmarcar | hijos y tramos correctos, descanso según contrato, volumen equivalente | register, phase-two, set-record, statistics |
| T06 | Reloj pause/resume/±15/restart/cancel, 2 min background/kill | deadline correcto, sin doble expiración, no auto-serie | rest-clock, rest-notice, phase-two |
| T07 | Transacción/outbox abortada, cuota o storage no disponible | no falso éxito ni reloj; conservar borrador, reintento sin duplicado | register, nuevas fault-injection |
| T08 | Arranque preparado offline, editar y cerrar app, reabrir | mismos ids, sesión, valores, fotos disponibles y pendientes | history-offline, offline-routine, register |
| T09 | Corte tras commit remoto antes de ack, replay/eco, dependencias | mismo UUID/contenido, cero duplicado, cursores y recibos correctos | convergence, history-offline |
| T10 | Dos dispositivos, mismo campo, borrado vs edición, dos activas | opciones reales, preservar propuestas, no resucitar ni mezclar | convergence, program-conflict |
| T11 | Cancelar con series/descargas; eliminar completada e incompleta desde Diario | 1.4.0: cero registros visibles o stats, marker erase: hasta ack; RPC y protocolo 2 | workout-history, history-offline, statistics |
| T12 | Rutina nueva/editar/activar/duplicar, borrar borrador, ejercicios propios | revisión y outbox coherentes, historial snapshot inmutable | programs, add-to-program, offline-routine |
| T13 | Share enlace /r#token, login, copia, con/sin semana, revocar, retry | request_id idem, copia independiente, autorización; revocar no borra copia | routine-sharing, share-destination |
| T14 | 131 fichas, búsquedas ES/EN, filtros, foto no cacheada | conservar ids/créditos/técnica; estado explícito offline | catalog, add-to-program, scripts/catalog |
| T15 | Periodos, equipos, unidad, isométrico, historial vacío y PR borrado | salidas canónicas iguales a baseline para fixture, no combinar cargas incompatibles | statistics, progress-review |
| T16 | Escalada, recuperación, mediciones, módulo desactivado | persistencia/edición, nulos correctos, ocultar sin borrar | training, training-data, training-progress |
| T17 | Token expira durante entreno, reauth A, logout offline, login B | cola A preservada y bloqueada para B; sin respuestas tardías de A | accounts, convergence |
| T18 | SW 1.4.0→2.0 mismo origin con sesión, outbox, erase, borrador | aplazar activa, confirmar bundle y versión, comparar ids/hash/datos, sin pérdida | pwa-update + nuevo upgrade cross-build |
| T19 | Rollback a artefacto compatible protocolo 2 y mismos orígenes | leer/escribir datos de 2.0 y sync; no delete storage | nuevo rollback cross-build |
| T20 | RLS tablas/RPC con JWT A/B/anon, id padre B, owner alterado, replay | cero accesos/mutaciones indebidos, recibos autorizados, no secretos | test:accounts/test:routines, schema-upgrade |
| T21 | Tema, navegación deep links, atrás, modal, sesión minimizada | rutas actuales funcionan, contexto y tema retenidos, no doble sesión | shell, design, routes |
| T22 | Permiso avisos denegado, bloqueo, offline y cambio de cuenta | reloj in-app continúa; aviso best-effort, no otra cuenta; físico | rest-notice + manual |
| T23 | Responsive y teclado numérico, zoom, safe area, landscape | CTA y datos accesibles; scroll natural; sin overflow horizontal a 320 | design + nuevas capturas y manual |
| T24 | Accesibilidad: teclado, focus, VO/TalkBack, axe, contraste, reduced motion | WCAG 2.2 AA como objetivo, sin critical/serious axe sin justificar; no dependencia del color/gesto | nuevas pruebas + manual |
| T25 | Rendimiento cold/warm, offline, scroll, confirmación y overlay | no regresión relevante, presupuesto acordado F00; medir no inferir | nuevo benchmark reproducible |

Nombres de suites abreviados corresponden a archivos `e2e/*.spec.ts` y unitarios en `src/app`, no garantizan cobertura ya existente de cada fila. Ampliar sin sustituir el contrato de prueba. Nuevas pruebas de fallo y upgrade deben usar backend aislado. Crear fixture determinista y reloj inyectado donde proceda, no usar sleeps como única sincronización.

## Matriz visual de referencia

- Inventario autoritativo en `references/mockups/inventory.json` (89 móviles) y `responsive.json` (4). Cada ID tiene `ID-light.webp`/`ID-dark.webp`; generar capturas de implementación con mismos contenidos equivalentes, 402×874 CSS, sin barra simulada de SO, en Chromium y WebKit. Si hay datos distintos por backend, usar fixture equivalente y explicar diferencia, no copiar números de demo al producto.
- Además 320/360/390/430, 768×1024, 1440×900, orientación, zoom 200% y reflow a 320 CSS. Capturas específicas de teclado en dispositivos, safe area, diálogos, focos, estados de carga/vacío/errores. Comparar geometría, jerarquía, tipografía real, contraste y posición de CTA. Registrar diff y aprobación humana; no umbral arbitrario de similitud pixel-perfect contra HTML diferente. Capturas baseline por navegador para detectar regresión a futuro.
- Guardar evidencias de implementación bajo `docs/redesign-2.0/verification/FNN/` (propuesta), no sobrescribir atlas. Nombres `view-theme-browser-width.png`. Informe: SHA, SO, versiones, viewport, fixture, fecha, comandos, resultado, limitaciones, diferencias, enlaces. No incluir datos personales, tokens, credenciales ni logs sensibles.

## Prueba física y accesibilidad

iPhone Safari instalado como PWA y Android Chrome instalado; usar HTTPS real de QA, no visor de archivos. Teclado decimal, foco, bloqueo/segundo plano, swipe vs scroll, touch targets, zonas seguras, pérdida de red, persistencia al cerrar, fotos, permisos, actualización. VoiceOver/TalkBack, teclado externo, focus trap/restauración, Esc/atrás, labels y mensajes de error, tabla/gráficos accesibles, aria-live moderado, contraste semántico y movimiento reducido. No certificar solo con Chromium/axe. Documentar modelo/SO y resultados por cada dispositivo.

## Rendimiento propuesto a acordar F00

Mismos dispositivos/fixture/build y red que baseline, al menos 5 repeticiones, registrar mediana y dispersión. Objetivos orientativos: no aumentar JS inicial comprimido ni LCP mediano >10% sin explicación aprobada; INP ≤200ms y CLS ≤0,1 si medibles con protocolo adecuado, interacción registro UI después de commit local mediana ≤100ms en dispositivo de referencia como objetivo provisional (incluye almacenamiento, no fingir); scroll sin bloqueos perceptibles. Medir cold/warm offline, navegación lazy y consumo de memoria. No exigir métricas de campo con cuatro usuarios; usar laboratorio y prueba humana. Si un presupuesto falla, optimizar o aprobar excepción explícita.

## Gates

- G0 baseline reproducible y documentación revisada; G1 POC compatible; G2 diseño/tokens/controles; G3 rutas/guardas y reanudación; G4 entrenamiento T03–T11 críticos; G5 rutinas, diario, progreso y módulos; G6 accesibilidad/performance/upgrade/rollback/RLS y pruebas físicas; G7 autorización explícita de release. Cada fase ejecuta checks de su alcance y lint/typecheck/unit/build; CI completo antes de integrar fases que afectan contratos y siempre antes de release. Fallo de integridad, fuga, duplicado, resurrección, contrato incompatible o error crítico de accesibilidad bloquea promoción. Si test no puede ejecutarse, consignar BLOCKED; nunca PASS por inferencia. Release requiere plan de migración, backup verificable y operador autorizado.

Fuentes: [CI](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/.github/workflows/ci.yml), [package.json](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/package.json), [testing](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/docs/testing.md), [historial](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/docs/history-release.md), [seguridad](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/docs/security.md), [WCAG 2.2](https://www.w3.org/TR/WCAG22/).
