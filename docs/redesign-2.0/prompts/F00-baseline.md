# Prompt para Codex — F00 · Auditoría y documentación

Actúa como arquitecto frontend senior y responsable de calidad de GymRoutine. Trabaja únicamente en F00, no avances a otras fases. Idioma de documentación y UI: español. La identidad aprobada es FORM Atelier. Baseline de referencia de planificación: `712fb2adcb097e6ca08e82c565c968b3d296f247` de main (1.4.0); revalida el estado real antes de actuar.

## Contexto y autorización

Lee AGENTS.md, CONTRIBUTING.md, docs/REQUIREMENTS.md, ARCHITECTURE.md, ROADMAP.md, CHANGELOG.md, package.json, package-lock.json y todos los documentos de `docs/redesign-2.0/`. Si aún no están en el árbol, pide que se copie el paquete de etapa 5. Abre el HTML aprobado en `docs/redesign-2.0/references/prototype/GymRoutine_2_0_FORM_Atelier.html` y el catálogo `references/FORM_Atelier_Design_System.html`; examina las capturas correspondientes, ambos temas. Verifica MANIFEST.sha256. Son referencia visual obligatoria, no código para portar. No uses datos de demo como datos de usuario. Los contratos de 1.4.0 prevalecen frente a divergencias de maqueta.

Antes de editar, comprueba estado git, ramas, SHA y dependencias de fase; no borres cambios locales. `main` estaba 5 commits por delante de `develop` y PR #33 abierta. No partas de develop antiguo ni integres esa PR sin decisión. Rama de fase propuesta: `redesign/2.0-f00-baseline` desde integración `redesign/2.0`, que debe contener main 1.4.0. Si falta rama o autorización, informa y detente; F00 puede preparar plan documental antes de crearla. No hagas push, merge, tag, cambios en producción, despliegues, operaciones remotas de Supabase ni gastos sin permiso explícito. No cambies REQUIREMENTS.md ni las fuentes históricas. No alteres producción `gymroutine.pages.dev`. Usa entorno local/QA con datos sintéticos y comprueba la URL de backend.

## Encargo de esta fase

- Objetivo: Auditoría y documentación.
- Dependencias: Ninguna.
- Inspeccionar/afectar: AGENTS.md, CONTRIBUTING.md, REQUIREMENTS.md, ARCHITECTURE.md, ROADMAP.md, package.json, lockfile, CI, docs/redesign-2.0/. Son rutas orientativas; verifica árbol e imports, justifica todo archivo adicional.
- Entregables: Sin componentes; inventario de imports Ionic, rutas/query params, stores v1–v4, RPC, SW, tests, assets y presets de build..
- Reutilizar: Todos los servicios y pruebas de 1.4.0.
- Riesgos a mitigar: No partir de develop antiguo; no mezclar PR #33, no sobreescribir referencias históricas..
- No alcance: fases posteriores; rediseño ajeno al flujo; migración de datos o dependencias no justificadas. Conserva propietario, IDs, snapshots, versión, colas, protocolo 2, seguridad y SW.

## Secuencia de trabajo

1. Inspecciona la implementación actual y los tests; identifica flujo real y puntos de integración, enumera discrepancias de referencia. Presenta resumen de plan y diff previsto. Si hay un cambio semántico, detente y solicita aprobación. No inventes un contrato nuevo para que encaje con una pantalla.
2. Solo prepara inventario, decisiones y verificación de baseline; no edites código Angular, SQL ni dependencias.
3. Pruebas: Ejecutar baseline local en entorno aislado si autorizado; T01–T22 existentes, documentar BLOCKED si faltan herramientas.. Ejecuta lint, tipos, Vitest y build cuando haya cambios ejecutables; sigue el pipeline existente y los casos T01–T22 (baseline) de TESTING-STRATEGY.md. Si no puedes ejecutar algo, informa BLOCKED con motivo; no cambies expectativas para conseguir verde. No manipules datos reales.
4. Comparación visual: Capturas baseline reales home, sesión, editor, plan, diario, progreso, perfil, auth; 402 ambos temas.. IDs: home, session, set, plan, diary, progress, profile, access. Abrir referencia `references/mockups/<id>-light.webp` y `-dark.webp`; ALL significa inventario completo. Capturar 402×874 en Chromium/WebKit, además de tamaños y estados afectados. Guardar evidencia en `docs/redesign-2.0/verification/F00/`. No sobrescribir atlas. Si no se puede probar físicamente, registrar pendiente y no atribuir PASS.
5. Aceptación: Confirmar SHA, ancestry, CI y diferencias; registrar matriz de contratos, deuda y presupuesto; 10 documentos y hashes íntegros. No código de app.. Plan de reversión: Descartar cambios documentales locales; no tocar ramas remotas..
6. Revisar git diff y dependencias; revisar integridad de datos y seguridad. No ocultar fallos. Si surge necesidad de esquema, detener y redactar ADR con migración compatible y prueba en datos anteriores, sin aplicarla a remoto.

## Entrega obligatoria

Devuelve resumen de cambios o inventario; archivos; decisiones y discrepancias; tabla de pruebas ejecutadas PASS/FAIL/BLOCKED con comandos; capturas comparadas y diferencias; riesgos pendientes; instrucciones de validación manual y reversión. Actualiza exclusivamente documentación de esta fase y su estado verificado. Propón mensaje de commit y descripción de PR contra `redesign/2.0`, pero no publiques nada. Espera aprobación del propietario antes de integrar o comenzar otra fase.
