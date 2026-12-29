# Prompt para Codex — F11 · Perfil, acceso, ajustes y actualizaciones

Actúa como arquitecto frontend senior y responsable de calidad de GymRoutine. Trabaja únicamente en F11, no avances a otras fases. Idioma de documentación y UI: español. La identidad aprobada es FORM Atelier. Baseline de referencia de planificación: `712fb2adcb097e6ca08e82c565c968b3d296f247` de main (1.4.0); revalida el estado real antes de actuar.

## Contexto y autorización

Lee AGENTS.md, CONTRIBUTING.md, docs/REQUIREMENTS.md, ARCHITECTURE.md, ROADMAP.md, CHANGELOG.md, package.json, package-lock.json y todos los documentos de `docs/redesign-2.0/`. Si aún no están en el árbol, pide que se copie el paquete de etapa 5. Abre el HTML aprobado en `docs/redesign-2.0/references/prototype/GymRoutine_2_0_FORM_Atelier.html` y el catálogo `references/FORM_Atelier_Design_System.html`; examina las capturas correspondientes, ambos temas. Verifica MANIFEST.sha256. Son referencia visual obligatoria, no código para portar. No uses datos de demo como datos de usuario. Los contratos de 1.4.0 prevalecen frente a divergencias de maqueta.

Antes de editar, comprueba estado git, ramas, SHA y dependencias de fase; no borres cambios locales. `main` estaba 5 commits por delante de `develop` y PR #33 abierta. No partas de develop antiguo ni integres esa PR sin decisión. Rama de fase propuesta: `redesign/2.0-f11-account` desde integración `redesign/2.0`, que debe contener main 1.4.0. Si falta rama o autorización, informa y detente; F00 puede preparar plan documental antes de crearla. No hagas push, merge, tag, cambios en producción, despliegues, operaciones remotas de Supabase ni gastos sin permiso explícito. No cambies REQUIREMENTS.md ni las fuentes históricas. No alteres producción `gymroutine.pages.dev`. Usa entorno local/QA con datos sintéticos y comprueba la URL de backend.

## Encargo de esta fase

- Objetivo: Perfil, acceso, ajustes y actualizaciones.
- Dependencias: F10.
- Inspeccionar/afectar: auth/access-page.ts, invitation-page.ts, profile-panel.ts, auth.ts (preservar), device-preferences.ts, update-panel.ts, updates.ts, workouts/rest-notifications.ts. Son rutas orientativas; verifica árbol e imports, justifica todo archivo adicional.
- Entregables: Cuenta, temas, módulos, unidad, login, código, permisos, sync/conflictos y actualización..
- Reutilizar: Auth, guardas, preferencias, Updates, sync y rest notices existentes.
- Riesgos a mitigar: Fuga de cuenta, login ficticio, forzar recarga durante activa, notificación exacta prometida, PR #33 no autorizada..
- No alcance: fases posteriores; rediseño ajeno al flujo; migración de datos o dependencias no justificadas. Conserva propietario, IDs, snapshots, versión, colas, protocolo 2, seguridad y SW.

## Secuencia de trabajo

1. Inspecciona la implementación actual y los tests; identifica flujo real y puntos de integración, enumera discrepancias de referencia. Presenta resumen de plan y diff previsto. Si hay un cambio semántico, detente y solicita aprobación. No inventes un contrato nuevo para que encaje con una pantalla.
2. Implementa el cambio mínimo de esta fase, manteniendo contratos y componentes antiguos hasta sustituirlos con pruebas. Mantén TypeScript estricto y Signals; componente de UI emite intenciones, no escribe directamente en DB.
3. Pruebas: T01,T07–T10,T13,T17,T18,T20–T24; fallo sync, sesión caducada, permiso.. Ejecuta lint, tipos, Vitest y build cuando haya cambios ejecutables; sigue el pipeline existente y los casos T01,T07–T10,T13,T17,T18,T20–T24 de TESTING-STRATEGY.md. Si no puedes ejecutar algo, informa BLOCKED con motivo; no cambies expectativas para conseguir verde. No manipules datos reales.
4. Comparación visual: profile,profileForm,settings,access,invite,recoveryAccess,recoveryCode,authError,authOffline,expired,sync,offline,syncConflict,syncError,update,updateDeferred,updateReady,updateFailure,notifications,permissionDenied,unit,storageUnavailable.. IDs: profile, profileForm, settings, access, invite, recoveryAccess, recoveryCode, authError, authOffline, expired, sync, offline, syncConflict, syncError, update, updateDeferred, updateReady, updateFailure, notifications, permissionDenied, unit, storageUnavailable. Abrir referencia `references/mockups/<id>-light.webp` y `-dark.webp`; ALL significa inventario completo. Capturar 402×874 en Chromium/WebKit, además de tamaños y estados afectados. Guardar evidencia en `docs/redesign-2.0/verification/F11/`. No sobrescribir atlas. Si no se puede probar físicamente, registrar pendiente y no atribuir PASS.
5. Aceptación: Cuenta aislada y recovery real; estado sync real; opciones por tipo de conflicto; actualizaciones voluntarias, bundle verificado; avisos best-effort.. Plan de reversión: Revertir UI, no cerrar sesión ni limpiar réplica; mantener Updates compatible..
6. Revisar git diff y dependencias; revisar integridad de datos y seguridad. No ocultar fallos. Si surge necesidad de esquema, detener y redactar ADR con migración compatible y prueba en datos anteriores, sin aplicarla a remoto.

## Entrega obligatoria

Devuelve resumen de cambios o inventario; archivos; decisiones y discrepancias; tabla de pruebas ejecutadas PASS/FAIL/BLOCKED con comandos; capturas comparadas y diferencias; riesgos pendientes; instrucciones de validación manual y reversión. Actualiza exclusivamente documentación de esta fase y su estado verificado. Propón mensaje de commit y descripción de PR contra `redesign/2.0`, pero no publiques nada. Espera aprobación del propietario antes de integrar o comenzar otra fase.
