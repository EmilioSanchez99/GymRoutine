# Prompt para Codex — F10 · Escalada, recuperación y mediciones

Actúa como arquitecto frontend senior y responsable de calidad de GymRoutine. Trabaja únicamente en F10, no avances a otras fases. Idioma de documentación y UI: español. La identidad aprobada es FORM Atelier. Baseline de referencia de planificación: `712fb2adcb097e6ca08e82c565c968b3d296f247` de main (1.4.0); revalida el estado real antes de actuar.

## Contexto y autorización

Lee AGENTS.md, CONTRIBUTING.md, docs/REQUIREMENTS.md, ARCHITECTURE.md, ROADMAP.md, CHANGELOG.md, package.json, package-lock.json y todos los documentos de `docs/redesign-2.0/`. Si aún no están en el árbol, pide que se copie el paquete de etapa 5. Abre el HTML aprobado en `docs/redesign-2.0/references/prototype/GymRoutine_2_0_FORM_Atelier.html` y el catálogo `references/FORM_Atelier_Design_System.html`; examina las capturas correspondientes, ambos temas. Verifica MANIFEST.sha256. Son referencia visual obligatoria, no código para portar. No uses datos de demo como datos de usuario. Los contratos de 1.4.0 prevalecen frente a divergencias de maqueta.

Antes de editar, comprueba estado git, ramas, SHA y dependencias de fase; no borres cambios locales. `main` estaba 5 commits por delante de `develop` y PR #33 abierta. No partas de develop antiguo ni integres esa PR sin decisión. Rama de fase propuesta: `redesign/2.0-f10-training` desde integración `redesign/2.0`, que debe contener main 1.4.0. Si falta rama o autorización, informa y detente; F00 puede preparar plan documental antes de crearla. No hagas push, merge, tag, cambios en producción, despliegues, operaciones remotas de Supabase ni gastos sin permiso explícito. No cambies REQUIREMENTS.md ni las fuentes históricas. No alteres producción `gymroutine.pages.dev`. Usa entorno local/QA con datos sintéticos y comprueba la URL de backend.

## Encargo de esta fase

- Objetivo: Escalada, recuperación y mediciones.
- Dependencias: F09.
- Inspeccionar/afectar: training/training-page.html/.ts, training.scss, training-links.ts, training-progress.ts, training-index.ts, training-data.ts (contratos). Son rutas orientativas; verifica árbol e imports, justifica todo archivo adicional.
- Entregables: Vistas de escalada, sensaciones, composición y formularios, accesos Diario/Evolución..
- Reutilizar: Diario discriminado training y queue, opciones de módulo, datos existentes.
- Riesgos a mitigar: Inventar score, pérdida de nulos, mezclar eliminación con gym, ocultar datos permanentemente..
- No alcance: fases posteriores; rediseño ajeno al flujo; migración de datos o dependencias no justificadas. Conserva propietario, IDs, snapshots, versión, colas, protocolo 2, seguridad y SW.

## Secuencia de trabajo

1. Inspecciona la implementación actual y los tests; identifica flujo real y puntos de integración, enumera discrepancias de referencia. Presenta resumen de plan y diff previsto. Si hay un cambio semántico, detente y solicita aprobación. No inventes un contrato nuevo para que encaje con una pantalla.
2. Implementa el cambio mínimo de esta fase, manteniendo contratos y componentes antiguos hasta sustituirlos con pruebas. Mantén TypeScript estricto y Signals; componente de UI emite intenciones, no escribe directamente en DB.
3. Pruebas: T08–T10,T15,T16,T17,T23,T24; moduleOff, offline y reconexión.. Ejecuta lint, tipos, Vitest y build cuando haya cambios ejecutables; sigue el pipeline existente y los casos T08–T10,T15–T17,T23,T24 de TESTING-STRATEGY.md. Si no puedes ejecutar algo, informa BLOCKED con motivo; no cambies expectativas para conseguir verde. No manipules datos reales.
4. Comparación visual: climbing,climb,recovery,recoveryForm,body,measure,emptyMeasurements,moduleOff.. IDs: climbing, climb, recovery, recoveryForm, body, measure, emptyMeasurements, moduleOff. Abrir referencia `references/mockups/<id>-light.webp` y `-dark.webp`; ALL significa inventario completo. Capturar 402×874 en Chromium/WebKit, además de tamaños y estados afectados. Guardar evidencia en `docs/redesign-2.0/verification/F10/`. No sobrescribir atlas. Si no se puede probar físicamente, registrar pendiente y no atribuir PASS.
5. Aceptación: Campos reales, nulos distinguibles, guardar/editar/eliminar según modelo; módulo off solo oculta; gráficos de datos reales.. Plan de reversión: Revertir vistas, conservar diario y filas existentes..
6. Revisar git diff y dependencias; revisar integridad de datos y seguridad. No ocultar fallos. Si surge necesidad de esquema, detener y redactar ADR con migración compatible y prueba en datos anteriores, sin aplicarla a remoto.

## Entrega obligatoria

Devuelve resumen de cambios o inventario; archivos; decisiones y discrepancias; tabla de pruebas ejecutadas PASS/FAIL/BLOCKED con comandos; capturas comparadas y diferencias; riesgos pendientes; instrucciones de validación manual y reversión. Actualiza exclusivamente documentación de esta fase y su estado verificado. Propón mensaje de commit y descripción de PR contra `redesign/2.0`, pero no publiques nada. Espera aprobación del propietario antes de integrar o comenzar otra fase.
