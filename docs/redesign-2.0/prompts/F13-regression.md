# Prompt para Codex — F13 · Pruebas de regresión, actualización y reversión

Actúa como arquitecto frontend senior y responsable de calidad de GymRoutine. Trabaja únicamente en F13, no avances a otras fases. Idioma de documentación y UI: español. La identidad aprobada es FORM Atelier. Baseline de referencia de planificación: `712fb2adcb097e6ca08e82c565c968b3d296f247` de main (1.4.0); revalida el estado real antes de actuar.

## Contexto y autorización

Lee AGENTS.md, CONTRIBUTING.md, docs/REQUIREMENTS.md, ARCHITECTURE.md, ROADMAP.md, CHANGELOG.md, package.json, package-lock.json y todos los documentos de `docs/redesign-2.0/`. Si aún no están en el árbol, pide que se copie el paquete de etapa 5. Abre el HTML aprobado en `docs/redesign-2.0/references/prototype/GymRoutine_2_0_FORM_Atelier.html` y el catálogo `references/FORM_Atelier_Design_System.html`; examina las capturas correspondientes, ambos temas. Verifica MANIFEST.sha256. Son referencia visual obligatoria, no código para portar. No uses datos de demo como datos de usuario. Los contratos de 1.4.0 prevalecen frente a divergencias de maqueta.

Antes de editar, comprueba estado git, ramas, SHA y dependencias de fase; no borres cambios locales. `main` estaba 5 commits por delante de `develop` y PR #33 abierta. No partas de develop antiguo ni integres esa PR sin decisión. Rama de fase propuesta: `redesign/2.0-f13-regression` desde integración `redesign/2.0`, que debe contener main 1.4.0. Si falta rama o autorización, informa y detente; F00 puede preparar plan documental antes de crearla. No hagas push, merge, tag, cambios en producción, despliegues, operaciones remotas de Supabase ni gastos sin permiso explícito. No cambies REQUIREMENTS.md ni las fuentes históricas. No alteres producción `gymroutine.pages.dev`. Usa entorno local/QA con datos sintéticos y comprueba la URL de backend.

## Encargo de esta fase

- Objetivo: Pruebas de regresión, actualización y reversión.
- Dependencias: F12.
- Inspeccionar/afectar: e2e/, scripts/test-schema-upgrade.mjs, .github/workflows/ci.yml, docs/redesign-2.0/verification/; sin cambiar esquema por defecto. Son rutas orientativas; verifica árbol e imports, justifica todo archivo adicional.
- Entregables: Fixtures y harness cross-build, pruebas de fallos, matriz de equivalencia de datos y captura..
- Reutilizar: CI completo, schema-upgrade, cuentas/rutinas, e2e, estadísticas, migraciones existentes.
- Riesgos a mitigar: Upgrade desde otro origen invalida prueba; datos reales en fixture; rollback incompatible; test verde sin ejecución..
- No alcance: fases posteriores; rediseño ajeno al flujo; migración de datos o dependencias no justificadas. Conserva propietario, IDs, snapshots, versión, colas, protocolo 2, seguridad y SW.

## Secuencia de trabajo

1. Inspecciona la implementación actual y los tests; identifica flujo real y puntos de integración, enumera discrepancias de referencia. Presenta resumen de plan y diff previsto. Si hay un cambio semántico, detente y solicita aprobación. No inventes un contrato nuevo para que encaje con una pantalla.
2. Implementa el cambio mínimo de esta fase, manteniendo contratos y componentes antiguos hasta sustituirlos con pruebas. Mantén TypeScript estricto y Signals; componente de UI emite intenciones, no escribe directamente en DB.
3. Pruebas: T01–T25 completo en Chromium/WebKit, pruebas físicas, 1.4.0→2.0→1.4.x compatible.. Ejecuta lint, tipos, Vitest y build cuando haya cambios ejecutables; sigue el pipeline existente y los casos T01–T25 de TESTING-STRATEGY.md. Si no puedes ejecutar algo, informa BLOCKED con motivo; no cambies expectativas para conseguir verde. No manipules datos reales.
4. Comparación visual: 93 vistas × ambos temas, diff por navegador, evidencias de estados y rollback.. IDs: ALL. Abrir referencia `references/mockups/<id>-light.webp` y `-dark.webp`; ALL significa inventario completo. Capturar 402×874 en Chromium/WebKit, además de tamaños y estados afectados. Guardar evidencia en `docs/redesign-2.0/verification/F13/`. No sobrescribir atlas. Si no se puede probar físicamente, registrar pendiente y no atribuir PASS.
5. Aceptación: 0 pérdidas/duplicados/fugas/resurrecciones en casos, comparación de IDs/hash, RLS A/B/anon, backups de ensayo restaurables, todas las desviaciones resueltas.. Plan de reversión: No promover; volver a baseline local o corregir forward; no reset productivo..
6. Revisar git diff y dependencias; revisar integridad de datos y seguridad. No ocultar fallos. Si surge necesidad de esquema, detener y redactar ADR con migración compatible y prueba en datos anteriores, sin aplicarla a remoto.

## Entrega obligatoria

Devuelve resumen de cambios o inventario; archivos; decisiones y discrepancias; tabla de pruebas ejecutadas PASS/FAIL/BLOCKED con comandos; capturas comparadas y diferencias; riesgos pendientes; instrucciones de validación manual y reversión. Actualiza exclusivamente documentación de esta fase y su estado verificado. Propón mensaje de commit y descripción de PR contra `redesign/2.0`, pero no publiques nada. Espera aprobación del propietario antes de integrar o comenzar otra fase.
