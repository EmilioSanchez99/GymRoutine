# REDESIGN-ROADMAP — F00 a F14
**Estado:** planificación; ninguna fase ejecutada. Dependencias secuenciales por defecto. Complejidad relativa, no compromiso de calendario. Archivos son alcance orientativo (nuevos explícitos); comprobar imports y rutas antes de editar.
## Reglas de ejecución
Una fase por rama local `redesign/2.0-fNN-nombre`. Integrar únicamente con autorización y gates de [TESTING-STRATEGY](TESTING-STRATEGY.md). `redesign/2.0` parte de main que incluya 1.4.0. La fase 0 es documental; F01+ requieren permiso de implementación. F14 prepara release, no despliega sin una autorización posterior explícita.
| Fase | Objetivo | Depende | Complejidad | Prompt |
|---|---|---|---|---|
| F00 | Auditoría y documentación | Ninguna | Baja–media | [Prompt](prompts/F00-baseline.md) |
| F01 | Evaluación tecnológica y pruebas de concepto | F00 | Media | [Prompt](prompts/F01-poc.md) |
| F02 | Tokens y fundamentos visuales | F01 | Media | [Prompt](prompts/F02-design-system.md) |
| F03 | Biblioteca fundamental | F02 | Alta | [Prompt](prompts/F03-components.md) |
| F04 | Navegación y estructura principal | F03 | Alta | [Prompt](prompts/F04-shell.md) |
| F05 | Inicio / Hoy | F04 | Media | [Prompt](prompts/F05-home.md) |
| F06 | Entrenamiento activo, series y descanso | F05 | Muy alta | [Prompt](prompts/F06-workout.md) |
| F07 | Rutinas, biblioteca y compartir | F06 | Alta | [Prompt](prompts/F07-plan.md) |
| F08 | Calendario e historial | F07 | Alta | [Prompt](prompts/F08-diary.md) |
| F09 | Evolución y estadísticas | F08 | Alta | [Prompt](prompts/F09-progress.md) |
| F10 | Escalada, recuperación y mediciones | F09 | Media–alta | [Prompt](prompts/F10-training.md) |
| F11 | Perfil, acceso, ajustes y actualizaciones | F10 | Alta | [Prompt](prompts/F11-account.md) |
| F12 | Animaciones, accesibilidad y rendimiento | F11 | Alta | [Prompt](prompts/F12-polish.md) |
| F13 | Pruebas de regresión, actualización y reversión | F12 | Muy alta | [Prompt](prompts/F13-regression.md) |
| F14 | Preparación y publicación 2.0.0 (gate separado) | F13 | Alta | [Prompt](prompts/F14-release.md) |

## F00 · Auditoría y documentación

- **Dependencias:** Ninguna. **Complejidad:** Baja–media.
- **Rama propuesta:** `redesign/2.0-f00-baseline`.
- **Archivos afectados:** AGENTS.md, CONTRIBUTING.md, REQUIREMENTS.md, ARCHITECTURE.md, ROADMAP.md, package.json, lockfile, CI, docs/redesign-2.0/.
- **Componentes / entregables:** Sin componentes; inventario de imports Ionic, rutas/query params, stores v1–v4, RPC, SW, tests, assets y presets de build..
- **Código reutilizable:** Todos los servicios y pruebas de 1.4.0.
- **Riesgos:** No partir de develop antiguo; no mezclar PR #33, no sobreescribir referencias históricas..
- **Pruebas necesarias:** Ejecutar baseline local en entorno aislado si autorizado; T01–T22 existentes, documentar BLOCKED si faltan herramientas..
- **Criterios de aceptación:** Confirmar SHA, ancestry, CI y diferencias; registrar matriz de contratos, deuda y presupuesto; 10 documentos y hashes íntegros. No código de app..
- **Reversión:** Descartar cambios documentales locales; no tocar ramas remotas..
- **Validación visual:** Capturas baseline reales home, sesión, editor, plan, diario, progreso, perfil, auth; 402 ambos temas..
- **Casos de prueba:** T01–T22 (baseline).
- **IDs de referencia:** home, session, set, plan, diary, progress, profile, access.
- [Prompt independiente](prompts/F00-baseline.md).

## F01 · Evaluación tecnológica y pruebas de concepto

- **Dependencias:** F00. **Complejidad:** Media.
- **Rama propuesta:** `redesign/2.0-f01-poc`.
- **Archivos afectados:** package.json/lockfile, angular.json (si aplica), src/app/ui/atelier/ (propuesto), e2e/.
- **Componentes / entregables:** POC de diálogo, menú/selector, stepper, fila y dock; prueba de reordenar con teclado..
- **Código reutilizable:** Angular, Signals, Forms, lógica de series solo como contrato; no cambiar DB.
- **Riesgos:** Peers incompatibles, foco/scroll iOS, tamaño de bundle; no migrar a zoneless..
- **Pruebas necesarias:** T21,T23,T24,T25 y lint/types/unit/build; compatibilidad npm estricta..
- **Criterios de aceptación:** Versiones exactas y licencias; POC cumple foco, safe-area, teclado y temas. Registrar ADR CDK/Aria o fallback Ionic localizado..
- **Reversión:** Revertir POC/dependencias y lockfile juntos; mantener Ionic vigente..
- **Validación visual:** set,tech,target,keyboard,desktopSet en ambos temas..
- **Casos de prueba:** T21,T23,T24,T25.
- **IDs de referencia:** set, tech, target, keyboard, desktopSet.
- [Prompt independiente](prompts/F01-poc.md).

## F02 · Tokens y fundamentos visuales

- **Dependencias:** F01. **Complejidad:** Media.
- **Rama propuesta:** `redesign/2.0-f02-design-system`.
- **Archivos afectados:** src/styles.scss, src/redesign.scss, src/styles/atelier/ (nuevo), assets y ngsw-config.json si necesario.
- **Componentes / entregables:** Tokens CSS semánticos, theme service/adaptador, tipografía local, iconos, foco y base responsive..
- **Código reutilizable:** device-preferences.ts, preferencia tema, Angular SW y assets de catálogo.
- **Riesgos:** Cascada entre vistas antiguas/nuevas, flash de tema, fuentes sin licencia o offline, alterar scope..
- **Pruebas necesarias:** T21,T23,T24,T25; test de contraste y tokens, render offline de fuentes..
- **Criterios de aceptación:** Coincidencia JSON/CSS, ambos temas, no hardcode en nuevos componentes, no alterar funcionalidad de vistas antiguas. Fuentes verificadas y excepciones de métricas aprobadas..
- **Reversión:** Desactivar hoja/token de Atelier en ámbito nuevo; revertir assets y config juntos..
- **Validación visual:** home,compact,tablet,desktop + estados de color..
- **Casos de prueba:** T21,T23,T24,T25.
- **IDs de referencia:** home, compact, tablet, desktop.
- [Prompt independiente](prompts/F02-design-system.md).

## F03 · Biblioteca fundamental

- **Dependencias:** F02. **Complejidad:** Alta.
- **Rama propuesta:** `redesign/2.0-f03-components`.
- **Archivos afectados:** src/app/ui/atelier/ (nuevo), styles/atelier, e2e/design.spec.ts y unitarios nuevos.
- **Componentes / entregables:** gr-button, field, select/check/range, header/nav/dock, metric/index, stepper, table, sheet/menu, notice, empty/loading, focus..
- **Código reutilizable:** Forms, componentes accesibles existentes, Chart.js para gráficos posteriores.
- **Riesgos:** Reimplementar validaciones o persistencia; accesibilidad falsa, doble envío..
- **Pruebas necesarias:** T03,T07,T21,T23,T24 unit y E2E de componentes; axe y teclado..
- **Criterios de aceptación:** 20 familias con API/states y catálogo de pruebas; componentes no escriben datos directamente, acciones explícitas y valores conservados..
- **Reversión:** Revertir componentes nuevos no consumidos; no eliminar antiguos hasta migración..
- **Validación visual:** Ejemplos del catálogo, loading, validation, set, tech, syncError..
- **Casos de prueba:** T03,T07,T21,T23,T24.
- **IDs de referencia:** loading, validation, set, tech, syncError.
- [Prompt independiente](prompts/F03-components.md).

## F04 · Navegación y estructura principal

- **Dependencias:** F03. **Complejidad:** Alta.
- **Rama propuesta:** `redesign/2.0-f04-shell`.
- **Archivos afectados:** src/app/app.ts, routes.ts, sections.ts, section-page.ts, auth/auth.ts solo integración, estilos.
- **Componentes / entregables:** Shell Hoy/Plan/Diario/Evolución, Perfil cabecera, layout tablet/desktop, dock sesión minimizada, navegación concentración..
- **Código reutilizable:** Router, requireAccount, rutas y parámetros, Auth, RoutineStore, Updates.
- **Riesgos:** Deep links /r#token, pérdida de sesión al atrás, fuga A/B, rutas offline..
- **Pruebas necesarias:** T01,T08,T13,T17,T21,T23; shell/routes/account e2e..
- **Criterios de aceptación:** Todas las rutas antiguas y guards funcionales; perfil accesible; sesión activa se minimiza/retoma sin cancelarse; vista antigua sigue accesible durante transición..
- **Reversión:** Revertir shell y adaptador de rutas, conservar datos/origen..
- **Validación visual:** home,resume,profile,tablet,desktop,access,sessionMenu..
- **Casos de prueba:** T01,T08,T13,T17,T21,T23.
- **IDs de referencia:** home, resume, profile, tablet, desktop, access, sessionMenu.
- [Prompt independiente](prompts/F04-shell.md).

## F05 · Inicio / Hoy

- **Dependencias:** F04. **Complejidad:** Media.
- **Rama propuesta:** `redesign/2.0-f05-home`.
- **Archivos afectados:** workouts/routine-panel.html/.ts (extraer vista), weekly-recommendation.ts, training/training-links.ts, sección Hoy propuesta.
- **Componentes / entregables:** Firma editorial, sesión próxima, strip semanal, resumen y CTA iniciar/continuar..
- **Código reutilizable:** RoutineStore, weekly-recommendation, módulos, datos reales.
- **Riesgos:** Repetir bug push/pull; contar sesiones incompletas/canceladas de forma incorrecta; prioridad activa..
- **Pruebas necesarias:** T02,T08,T10,T21; casos día libre, día doble, módulo off, dos activas..
- **Criterios de aceptación:** Un toque iniciar/retomar; recomendación actual calendario y fecha próxima; no inventar números; sin borrar datos por ocultar módulo..
- **Reversión:** Revertir solo vista Hoy a anterior, sin cambiar lógica..
- **Validación visual:** home,resume,twoSessions,emptyPlan,moduleOff,offline..
- **Casos de prueba:** T02,T08,T10,T21.
- **IDs de referencia:** home, resume, twoSessions, emptyPlan, moduleOff, offline.
- [Prompt independiente](prompts/F05-home.md).

## F06 · Entrenamiento activo, series y descanso

- **Dependencias:** F05. **Complejidad:** Muy alta.
- **Rama propuesta:** `redesign/2.0-f06-workout`.
- **Archivos afectados:** workouts/routine-panel.html/.ts, set-editor.ts, work-inputs.ts, rest-panel.ts, session-detail.ts; leer routine-store.ts, account-database.ts, set-record.ts, rest-clock.ts, rest-notice.ts.
- **Componentes / entregables:** Modo concentración, set table/strip, registro numérico, técnicas avanzadas, dock reloj, finalización/minimizar, conflicto de activas..
- **Código reutilizable:** start/record/clock del RoutineStore; validaciones SetRecord, RestClock y transacciones Dexie/protocolo 2.
- **Riesgos:** Confirmar dos veces, pérdida de borrador, reloj antes del commit, superserie/descarga semántica distinta, cancelar borra mal..
- **Pruebas necesarias:** T03–T11,T17,T22–T24; decimal, tiempo, lado, peso corporal, descargas, replay y close offline..
- **Criterios de aceptación:** Preparados confirmables en 1 toque explícito; todos los campos de contrato disponibles; sin datos ficticios; confirmación tras commit; reloj absoluto; no auto-series; cancelación 1.4.0..
- **Reversión:** Revertir vistas/adapter, no revertir protocolo; conservar datos escritos; si toca lógica, ADR y cross-build obligatorio..
- **Validación visual:** session,set,tableSets,tech,drops,dropEditor,superset,restPause,restSettings,restPaused,restEnded,completed,allExercises,sessionMenu,finishMenu,finishEmpty,cancel,summary,incomplete,keyboard,noPrevious,saveError,validation,storageUnavailable,desktopSet..
- **Casos de prueba:** T03–T11,T17,T22–T24.
- **IDs de referencia:** session, set, tableSets, tech, drops, dropEditor, superset, restPause, restSettings, restPaused, restEnded, completed, allExercises, sessionMenu, finishMenu, finishEmpty, cancel, summary, incomplete, keyboard, noPrevious, saveError, validation, storageUnavailable, desktopSet.
- [Prompt independiente](prompts/F06-workout.md).

## F07 · Rutinas, biblioteca y compartir

- **Dependencias:** F06. **Complejidad:** Alta.
- **Rama propuesta:** `redesign/2.0-f07-plan`.
- **Archivos afectados:** programs/program-manager.html/.scss/.ts, target-editor.ts, catalog-search.ts, sharing-page.*, quick-share.ts, share-destination.ts; workouts/routine-panel; leer program.ts/program-repository.ts/routine-sharing.ts.
- **Componentes / entregables:** Plan, día, editor, reorder, selector, ficha, objetivos, compartir y previsualizar..
- **Código reutilizable:** RoutineStore, repositorio de revisiones, catálogo 131 y fotos, RPC actuales.
- **Riesgos:** Conflictos de edición, borrador perdido, revocar borra copias, links demo inválidos, cambio de historial..
- **Pruebas necesarias:** T12–T14,T08–T10,T13,T17,T21,T23,T24; ES/EN, offline, doble import..
- **Criterios de aceptación:** Flujos crear/editar/activar/duplicar/reordenar, semana, ejercicio personal y compartir reales; /r#token y request_id; snapshot inmutable, no autoactivar copia..
- **Reversión:** Revertir presentación de Plan, conservar revisiones, enlaces y queues..
- **Validación visual:** plan,day,routines,editRoutine,routineMenu,target,weeklyEdit,routineDirty,library,exercise,pickExercise,quickAdd,newExercise,emptyLibrary,photoUnavailable,sharing,shareLink,import,importPreview,importInvalid..
- **Casos de prueba:** T08–T10,T12–T14,T17,T21,T23,T24.
- **IDs de referencia:** plan, day, routines, editRoutine, routineMenu, target, weeklyEdit, routineDirty, library, exercise, pickExercise, quickAdd, newExercise, emptyLibrary, photoUnavailable, sharing, shareLink, import, importPreview, importInvalid.
- [Prompt independiente](prompts/F07-plan.md).

## F08 · Calendario e historial

- **Dependencias:** F07. **Complejidad:** Alta.
- **Rama propuesta:** `redesign/2.0-f08-diary`.
- **Archivos afectados:** workouts/month-plan.ts, planning.ts (leer), session-history.html/.scss/.ts, session-detail.ts, routine-panel calendario.
- **Componentes / entregables:** Agenda, mes, detalle, tabla histórica, menú y gesto borrar..
- **Código reutilizable:** AccountDatabase.removeHistory, RoutineStore.removeHistory, snapshots, planificación, protocolo 2.
- **Riesgos:** Resucitar registros, gesto bloquea scroll, mostrar cancelado, alterar fechas/tz..
- **Pruebas necesarias:** T02,T08–T11,T15,T21,T23,T24; eliminar offline y otro dispositivo..
- **Criterios de aceptación:** Borrado solo desde Diario con swipe derecha o menú + confirmación; recálculo y no resurrección; días múltiples, historial inmutable..
- **Reversión:** Revertir presentación y listeners, nunca undo ficticio ni rollback a 1.3.0..
- **Validación visual:** diary,history,summary,historyMenu,delete,historyDeletePending,emptyDiary,historyEmptyDay,weeklyEdit..
- **Casos de prueba:** T02,T08–T11,T15,T21,T23,T24.
- **IDs de referencia:** diary, history, summary, historyMenu, delete, historyDeletePending, emptyDiary, historyEmptyDay, weeklyEdit.
- [Prompt independiente](prompts/F08-diary.md).

## F09 · Evolución y estadísticas

- **Dependencias:** F08. **Complejidad:** Alta.
- **Rama propuesta:** `redesign/2.0-f09-progress`.
- **Archivos afectados:** progress/progress-page.html/.scss/.ts, progress-chart.ts, progress-store.ts, session-record.ts; leer statistics.ts, muscles.ts, format.ts.
- **Componentes / entregables:** Métrica protagonista, filtros, tabla accesible, gráfico, récords y evolución por variante..
- **Código reutilizable:** Cálculos statistics, Chart.js lazy, históricos y unidades.
- **Riesgos:** Combinar variantes incompatibles, falso 1RM, cero vs sin dato, récord cancelado/borrado..
- **Pruebas necesarias:** T11,T15,T21,T23,T24,T25; comparación canónica de fixture baseline y candidato..
- **Criterios de aceptación:** Igualdad de cálculos salvo cambios autorizados; datos y unidades visibles, gráficos accesibles, recalcular tras borrar..
- **Reversión:** Revertir vista/gráfico, preservar cálculos..
- **Validación visual:** progress,records,exerciseProgress,emptyProgress,history..
- **Casos de prueba:** T11,T15,T21,T23,T24,T25.
- **IDs de referencia:** progress, records, exerciseProgress, emptyProgress, history.
- [Prompt independiente](prompts/F09-progress.md).

## F10 · Escalada, recuperación y mediciones

- **Dependencias:** F09. **Complejidad:** Media–alta.
- **Rama propuesta:** `redesign/2.0-f10-training`.
- **Archivos afectados:** training/training-page.html/.ts, training.scss, training-links.ts, training-progress.ts, training-index.ts, training-data.ts (contratos).
- **Componentes / entregables:** Vistas de escalada, sensaciones, composición y formularios, accesos Diario/Evolución..
- **Código reutilizable:** Diario discriminado training y queue, opciones de módulo, datos existentes.
- **Riesgos:** Inventar score, pérdida de nulos, mezclar eliminación con gym, ocultar datos permanentemente..
- **Pruebas necesarias:** T08–T10,T15,T16,T17,T23,T24; moduleOff, offline y reconexión..
- **Criterios de aceptación:** Campos reales, nulos distinguibles, guardar/editar/eliminar según modelo; módulo off solo oculta; gráficos de datos reales..
- **Reversión:** Revertir vistas, conservar diario y filas existentes..
- **Validación visual:** climbing,climb,recovery,recoveryForm,body,measure,emptyMeasurements,moduleOff..
- **Casos de prueba:** T08–T10,T15–T17,T23,T24.
- **IDs de referencia:** climbing, climb, recovery, recoveryForm, body, measure, emptyMeasurements, moduleOff.
- [Prompt independiente](prompts/F10-training.md).

## F11 · Perfil, acceso, ajustes y actualizaciones

- **Dependencias:** F10. **Complejidad:** Alta.
- **Rama propuesta:** `redesign/2.0-f11-account`.
- **Archivos afectados:** auth/access-page.ts, invitation-page.ts, profile-panel.ts, auth.ts (preservar), device-preferences.ts, update-panel.ts, updates.ts, workouts/rest-notifications.ts.
- **Componentes / entregables:** Cuenta, temas, módulos, unidad, login, código, permisos, sync/conflictos y actualización..
- **Código reutilizable:** Auth, guardas, preferencias, Updates, sync y rest notices existentes.
- **Riesgos:** Fuga de cuenta, login ficticio, forzar recarga durante activa, notificación exacta prometida, PR #33 no autorizada..
- **Pruebas necesarias:** T01,T07–T10,T13,T17,T18,T20–T24; fallo sync, sesión caducada, permiso..
- **Criterios de aceptación:** Cuenta aislada y recovery real; estado sync real; opciones por tipo de conflicto; actualizaciones voluntarias, bundle verificado; avisos best-effort..
- **Reversión:** Revertir UI, no cerrar sesión ni limpiar réplica; mantener Updates compatible..
- **Validación visual:** profile,profileForm,settings,access,invite,recoveryAccess,recoveryCode,authError,authOffline,expired,sync,offline,syncConflict,syncError,update,updateDeferred,updateReady,updateFailure,notifications,permissionDenied,unit,storageUnavailable..
- **Casos de prueba:** T01,T07–T10,T13,T17,T18,T20–T24.
- **IDs de referencia:** profile, profileForm, settings, access, invite, recoveryAccess, recoveryCode, authError, authOffline, expired, sync, offline, syncConflict, syncError, update, updateDeferred, updateReady, updateFailure, notifications, permissionDenied, unit, storageUnavailable.
- [Prompt independiente](prompts/F11-account.md).

## F12 · Animaciones, accesibilidad y rendimiento

- **Dependencias:** F11. **Complejidad:** Alta.
- **Rama propuesta:** `redesign/2.0-f12-polish`.
- **Archivos afectados:** estilos Atelier, app shell, componentes, ngsw-config.json si justificado, package.json/lockfile si retirar Ionic, e2e/.
- **Componentes / entregables:** Reduced motion, focus, haptics opcionales, optimización de carga, navegación responsive, limpieza Ionic comprobada..
- **Código reutilizable:** Tokens, Chart.js lazy, SW, caché fotos, pruebas existentes.
- **Riesgos:** Eliminar providers aún usados, contraste, teclado, regresión offline, assets de fuentes no cacheados..
- **Pruebas necesarias:** T21–T25 + smoke completo; iPhone/Android físico y presupuesto F00..
- **Criterios de aceptación:** 0 consumidores antes de eliminar Ionic; licencias de fuentes/icons; accesibilidad manual y automática; sin overflow; rendimiento comparado; todos los estados del atlas revisados..
- **Reversión:** Reintroducir dependencia/lockfile si necesaria; revertir optimización sin tocar DB..
- **Validación visual:** Todas las vistas afectadas, compact, tablet, desktop, desktopSet, teclado y focus..
- **Casos de prueba:** T21–T25.
- **IDs de referencia:** compact, tablet, desktop, desktopSet, keyboard, loading, validation.
- [Prompt independiente](prompts/F12-polish.md).

## F13 · Pruebas de regresión, actualización y reversión

- **Dependencias:** F12. **Complejidad:** Muy alta.
- **Rama propuesta:** `redesign/2.0-f13-regression`.
- **Archivos afectados:** e2e/, scripts/test-schema-upgrade.mjs, .github/workflows/ci.yml, docs/redesign-2.0/verification/; sin cambiar esquema por defecto.
- **Componentes / entregables:** Fixtures y harness cross-build, pruebas de fallos, matriz de equivalencia de datos y captura..
- **Código reutilizable:** CI completo, schema-upgrade, cuentas/rutinas, e2e, estadísticas, migraciones existentes.
- **Riesgos:** Upgrade desde otro origen invalida prueba; datos reales en fixture; rollback incompatible; test verde sin ejecución..
- **Pruebas necesarias:** T01–T25 completo en Chromium/WebKit, pruebas físicas, 1.4.0→2.0→1.4.x compatible..
- **Criterios de aceptación:** 0 pérdidas/duplicados/fugas/resurrecciones en casos, comparación de IDs/hash, RLS A/B/anon, backups de ensayo restaurables, todas las desviaciones resueltas..
- **Reversión:** No promover; volver a baseline local o corregir forward; no reset productivo..
- **Validación visual:** 93 vistas × ambos temas, diff por navegador, evidencias de estados y rollback..
- **Casos de prueba:** T01–T25.
- **IDs de referencia:** ALL.
- [Prompt independiente](prompts/F13-regression.md).

## F14 · Preparación y publicación 2.0.0 (gate separado)

- **Dependencias:** F13. **Complejidad:** Alta.
- **Rama propuesta:** `redesign/2.0-f14-release`.
- **Archivos afectados:** package.json, package-lock.json, CHANGELOG.md, ROADMAP.md, docs/deployment.md, scripts/build.mjs (solo si necesario), manifiesto/Updates.
- **Componentes / entregables:** Release notes, candidata, checklist de promoción y rollback; no nuevas funcionalidades..
- **Código reutilizable:** Build actual y GYM_RELEASE, Pages, SW, protocolo 2.
- **Riesgos:** main auto-deploy, tag prematuro, backup no verificable, manifest incoherente, migración remota no autorizada..
- **Pruebas necesarias:** CI completo sobre SHA candidata + prueba de humo QA; tras autorización, smoke de producción operador y usuarios..
- **Criterios de aceptación:** Version 2.0.0 coherente en package/lock/Perfil/ngsw appData; confirmar backup/rollback y gate G7; no publicación ni tag sin permiso explícito..
- **Reversión:** Artefacto 1.4.x compatible probado, conservar DB y origen; si no compatible corrección forward..
- **Validación visual:** home,session,set,diary,progress,profile,updateReady,updateDeferred y manifest/versión..
- **Casos de prueba:** T01–T25 + smoke release.
- **IDs de referencia:** home, session, set, diary, progress, profile, updateReady, updateDeferred.
- [Prompt independiente](prompts/F14-release.md).

## Trazabilidad de las 93 vistas
El mapa siguiente asigna la responsabilidad visual primaria a una fase; F13 revisa todo. Cada fila tiene dos capturas de referencia.
| ID | Vista | Fase(s) de construcción |
|---|---|---|
| `access` | Acceso | F04, F11 |
| `allExercises` | Recorrido de ejercicios | F06 |
| `authError` | Acceso inválido | F11 |
| `authOffline` | Acceso sin conexión | F11 |
| `body` | Mediciones | F10 |
| `cancel` | Cancelar sesión | F06 |
| `climb` | Registrar escalada | F10 |
| `climbing` | Escalada | F10 |
| `compact` | Móvil compacto · 320 × 700 | F02, F12 |
| `completed` | Ejercicio completado | F06 |
| `day` | Detalle del día | F07 |
| `delete` | Confirmar eliminación | F08 |
| `desktop` | Escritorio · 1440 × 900 | F02, F04, F12 |
| `desktopSet` | Escritorio · registro concentrado | F01, F06, F12 |
| `diary` | Diario y calendario | F08 |
| `dropEditor` | Drop-Set · editor de descargas | F06 |
| `drops` | Serie con descargas | F06 |
| `editRoutine` | Editor de rutina | F07 |
| `emptyDiary` | Diario sin actividad | F08 |
| `emptyLibrary` | Búsqueda sin resultados | F07 |
| `emptyMeasurements` | Mediciones sin datos | F10 |
| `emptyPlan` | Sin rutina | F05 |
| `emptyProgress` | Progreso sin datos | F09 |
| `exercise` | Ficha de ejercicio | F07 |
| `exerciseProgress` | Evolución por ejercicio | F09 |
| `expired` | Sesión de cuenta caducada | F11 |
| `finishEmpty` | Finalización sin series | F06 |
| `finishMenu` | Finalización | F06 |
| `history` | Historial: detalle | F08, F09 |
| `historyDeletePending` | Eliminación pendiente de sincronizar | F08 |
| `historyEmptyDay` | Día sin actividad | F08 |
| `historyMenu` | Opciones de historial | F08 |
| `home` | Hoy | F02, F04, F05 |
| `import` | Importar rutina | F07 |
| `importInvalid` | Enlace inválido o revocado | F07 |
| `importPreview` | Previsualizar copia | F07 |
| `incomplete` | Sesión incompleta | F06 |
| `invite` | Activación | F11 |
| `keyboard` | Registro · teclado abierto (simulado) | F01, F06, F12 |
| `library` | Biblioteca | F07 |
| `loading` | Carga inicial | F03, F12 |
| `measure` | Registrar medición | F10 |
| `moduleOff` | Módulo escalada desactivado | F05, F10 |
| `newExercise` | Ejercicio personal | F07 |
| `noPrevious` | Sin serie anterior comparable | F06 |
| `notifications` | Permisos de notificación | F11 |
| `offline` | Sin conexión · cambios pendientes | F05, F11 |
| `permissionDenied` | Notificación denegada | F11 |
| `photoUnavailable` | Fotografía no disponible offline | F07 |
| `pickExercise` | Seleccionar ejercicio | F07 |
| `plan` | Plan | F07 |
| `profile` | Perfil | F04, F11 |
| `profileForm` | Editar perfil | F11 |
| `progress` | Evolución | F09 |
| `quickAdd` | Añadir a rutina | F07 |
| `records` | Récords personales | F09 |
| `recovery` | Recuperación | F10 |
| `recoveryAccess` | Recuperar acceso | F11 |
| `recoveryCode` | Código de recuperación | F11 |
| `recoveryForm` | Registrar sensaciones | F10 |
| `restEnded` | Descanso finalizado | F06 |
| `restPause` | Rest-Pause · tramos | F06 |
| `restPaused` | Descanso pausado | F06 |
| `restSettings` | Ajuste de descanso | F06 |
| `resume` | Continuar sesión desde Hoy | F04, F05 |
| `routineDirty` | Edición sin guardar | F07 |
| `routineMenu` | Acciones de rutina | F07 |
| `routines` | Mis rutinas | F07 |
| `saveError` | Error de guardado local | F06 |
| `session` | Entrenamiento activo | F06 |
| `sessionMenu` | Menú de sesión | F04, F06 |
| `set` | Registro de serie | F01, F03, F06 |
| `settings` | Ajustes | F11 |
| `shareLink` | Compartir por enlace real | F07 |
| `sharing` | Compartir rutina | F07 |
| `storageUnavailable` | Almacenamiento no disponible | F06, F11 |
| `summary` | Resumen de sesión | F06, F08 |
| `superset` | Superserie · alternar ejercicios | F06 |
| `sync` | Sincronización | F11 |
| `syncConflict` | Conflicto de sincronización | F11 |
| `syncError` | Error de sincronización | F03, F11 |
| `tableSets` | Tabla de series | F06 |
| `tablet` | Tablet · 768 × 1024 | F02, F04, F12 |
| `target` | Objetivos de ejercicio | F01, F07 |
| `tech` | Técnicas avanzadas | F01, F03, F06 |
| `twoSessions` | Dos sesiones activas | F05 |
| `unit` | Unidad y modalidad | F11 |
| `update` | Actualizaciones | F11 |
| `updateDeferred` | Actualización aplazada | F11 |
| `updateFailure` | Actualización fallida | F11 |
| `updateReady` | Actualización disponible | F11 |
| `validation` | Validación de campo | F03, F06, F12 |
| `weeklyEdit` | Editar distribución semanal | F07, F08 |

## Cierre de fase
Una PR acotada, evidencia visual y funcional, riesgo y rollback; aprobación del propietario. No promover la candidata por la mera aprobación estética. Mantener checklist en verification y registrar SHA real. El plan se revalida si cambian ramas o contratos.
