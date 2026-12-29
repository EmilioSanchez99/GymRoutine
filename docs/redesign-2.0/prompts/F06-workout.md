# Prompt para Codex — F06 · Entrenamiento activo, series y descanso

Actúa como arquitecto frontend senior y responsable de calidad de GymRoutine. Trabaja únicamente en F06, no avances a otras fases. Idioma de documentación y UI: español. La identidad aprobada es FORM Atelier. Baseline de referencia de planificación: `712fb2adcb097e6ca08e82c565c968b3d296f247` de main (1.4.0); revalida el estado real antes de actuar.

## Contexto y autorización

Lee AGENTS.md, CONTRIBUTING.md, docs/REQUIREMENTS.md, ARCHITECTURE.md, ROADMAP.md, CHANGELOG.md, package.json, package-lock.json y todos los documentos de `docs/redesign-2.0/`. Si aún no están en el árbol, pide que se copie el paquete de etapa 5. Abre el HTML aprobado en `docs/redesign-2.0/references/prototype/GymRoutine_2_0_FORM_Atelier.html` y el catálogo `references/FORM_Atelier_Design_System.html`; examina las capturas correspondientes, ambos temas. Verifica MANIFEST.sha256. Son referencia visual obligatoria, no código para portar. No uses datos de demo como datos de usuario. Los contratos de 1.4.0 prevalecen frente a divergencias de maqueta.

Antes de editar, comprueba estado git, ramas, SHA y dependencias de fase; no borres cambios locales. `main` estaba 5 commits por delante de `develop` y PR #33 abierta. No partas de develop antiguo ni integres esa PR sin decisión. Rama de fase propuesta: `redesign/2.0-f06-workout` desde integración `redesign/2.0`, que debe contener main 1.4.0. Si falta rama o autorización, informa y detente; F00 puede preparar plan documental antes de crearla. No hagas push, merge, tag, cambios en producción, despliegues, operaciones remotas de Supabase ni gastos sin permiso explícito. No cambies REQUIREMENTS.md ni las fuentes históricas. No alteres producción `gymroutine.pages.dev`. Usa entorno local/QA con datos sintéticos y comprueba la URL de backend.

## Encargo de esta fase

- Objetivo: Entrenamiento activo, series y descanso.
- Dependencias: F05.
- Inspeccionar/afectar: workouts/routine-panel.html/.ts, set-editor.ts, work-inputs.ts, rest-panel.ts, session-detail.ts; leer routine-store.ts, account-database.ts, set-record.ts, rest-clock.ts, rest-notice.ts. Son rutas orientativas; verifica árbol e imports, justifica todo archivo adicional.
- Entregables: Modo concentración, set table/strip, registro numérico, técnicas avanzadas, dock reloj, finalización/minimizar, conflicto de activas..
- Reutilizar: start/record/clock del RoutineStore; validaciones SetRecord, RestClock y transacciones Dexie/protocolo 2.
- Riesgos a mitigar: Confirmar dos veces, pérdida de borrador, reloj antes del commit, superserie/descarga semántica distinta, cancelar borra mal..
- No alcance: fases posteriores; rediseño ajeno al flujo; migración de datos o dependencias no justificadas. Conserva propietario, IDs, snapshots, versión, colas, protocolo 2, seguridad y SW.

## Secuencia de trabajo

1. Inspecciona la implementación actual y los tests; identifica flujo real y puntos de integración, enumera discrepancias de referencia. Presenta resumen de plan y diff previsto. Si hay un cambio semántico, detente y solicita aprobación. No inventes un contrato nuevo para que encaje con una pantalla.
2. Implementa el cambio mínimo de esta fase, manteniendo contratos y componentes antiguos hasta sustituirlos con pruebas. Mantén TypeScript estricto y Signals; componente de UI emite intenciones, no escribe directamente en DB.
3. Pruebas: T03–T11,T17,T22–T24; decimal, tiempo, lado, peso corporal, descargas, replay y close offline.. Ejecuta lint, tipos, Vitest y build cuando haya cambios ejecutables; sigue el pipeline existente y los casos T03–T11,T17,T22–T24 de TESTING-STRATEGY.md. Si no puedes ejecutar algo, informa BLOCKED con motivo; no cambies expectativas para conseguir verde. No manipules datos reales.
4. Comparación visual: session,set,tableSets,tech,drops,dropEditor,superset,restPause,restSettings,restPaused,restEnded,completed,allExercises,sessionMenu,finishMenu,finishEmpty,cancel,summary,incomplete,keyboard,noPrevious,saveError,validation,storageUnavailable,desktopSet.. IDs: session, set, tableSets, tech, drops, dropEditor, superset, restPause, restSettings, restPaused, restEnded, completed, allExercises, sessionMenu, finishMenu, finishEmpty, cancel, summary, incomplete, keyboard, noPrevious, saveError, validation, storageUnavailable, desktopSet. Abrir referencia `references/mockups/<id>-light.webp` y `-dark.webp`; ALL significa inventario completo. Capturar 402×874 en Chromium/WebKit, además de tamaños y estados afectados. Guardar evidencia en `docs/redesign-2.0/verification/F06/`. No sobrescribir atlas. Si no se puede probar físicamente, registrar pendiente y no atribuir PASS.
5. Aceptación: Preparados confirmables en 1 toque explícito; todos los campos de contrato disponibles; sin datos ficticios; confirmación tras commit; reloj absoluto; no auto-series; cancelación 1.4.0.. Plan de reversión: Revertir vistas/adapter, no revertir protocolo; conservar datos escritos; si toca lógica, ADR y cross-build obligatorio..
6. Revisar git diff y dependencias; revisar integridad de datos y seguridad. No ocultar fallos. Si surge necesidad de esquema, detener y redactar ADR con migración compatible y prueba en datos anteriores, sin aplicarla a remoto.

## Entrega obligatoria

Devuelve resumen de cambios o inventario; archivos; decisiones y discrepancias; tabla de pruebas ejecutadas PASS/FAIL/BLOCKED con comandos; capturas comparadas y diferencias; riesgos pendientes; instrucciones de validación manual y reversión. Actualiza exclusivamente documentación de esta fase y su estado verificado. Propón mensaje de commit y descripción de PR contra `redesign/2.0`, pero no publiques nada. Espera aprobación del propietario antes de integrar o comenzar otra fase.
