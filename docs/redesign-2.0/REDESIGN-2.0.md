# GymRoutine 2.0 — Mandato de rediseño FORM Atelier

**Estado:** planificación aprobada visualmente; implementación no autorizada aún. **Fecha:** 15-12-2026. **Producto:** PWA privada en español, 4 usuarios, gimnasio y escalada. **Baseline de código:** `712fb2adcb097e6ca08e82c565c968b3d296f247` (`main`).

## Decisión y límites

Rediseñar interfaz y arquitectura de navegación manteniendo Angular 22, Signals, SCSS, Supabase, Dexie y SW. Usar componentes propios y primitivas CDK/Aria donde sean útiles. Retirar Ionic solo cuando su sustitución sea equivalente. No introducir backend, migraciones, telemetría, servicios de pago, registro público ni aplicación nativa por defecto. No transformar el prototipo en código de producción. No cambiar el nombre comercial, origen, scope PWA o manifest sin decisión explícita. El objetivo es preservar todas las funciones de 1.4.0, no hacer una demo bonita que pierda capacidades.

## Evidencia del repositorio (lectura, 15-12-2026)

| Elemento | Evidencia |
|---|---|
| main | `712fb2adcb097e6ca08e82c565c968b3d296f247`; package.json 1.4.0; último commit 14-12-2026 17:45:20 UTC |
| develop | `bd1d11ffdf70e719f6f15c68778fe4cb57e526a8`; 5 commits detrás de main, 0 exclusivos en la comparación observada |
| CI | [49354218013](https://github.com/EmilioSanchez99/GymRoutine/actions/runs/49354218013) y [49351664692](https://github.com/EmilioSanchez99/GymRoutine/actions/runs/49351664692), success para el SHA de main |
| PR abierta | [#33 Web Push de fin de descanso](https://github.com/EmilioSanchez99/GymRoutine/pull/33), feature/rest-web-push → develop. No incluida automáticamente |
| Persistencia | AccountDatabase Dexie v4, `gymroutine-` + owner; cola y metadatos separados por cuenta |
| Eliminaciones | migración `20261214173844_workout_history.sql`, RPC `erase_workout`, marcadores de protocolo 2, `erase:` local |
| Compartición | `RoutineSharing`, cinco RPC existentes; URL `/r#token`; importación idempotente por request_id |
| SW | `ngsw-config.json`, shell prefetch, exercise-media lazy; `Updates` protege la sesión activa y comprueba bundle |
| Test | workflow CI existente, Vitest, 18 archivos E2E inventariados, Chromium y WebKit |

Main contiene la eliminación 1.4.0, adaptación del protocolo, pruebas y migración que develop todavía no tiene. No arrancar desde develop antiguo. Revalidar SHA y estado de PR antes de cada integración. Producción autenticada, despliegue Pages efectivo, migraciones aplicadas, datos y backups reales no inspeccionados; la URL pública /ngsw.json no se pudo abrir desde la consulta. No confundir CI verde del commit con prueba de producción ni con CI de 2.0.

## Lecturas obligatorias

- [AGENTS.md](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/AGENTS.md), CONTRIBUTING.md, REQUIREMENTS.md, ARCHITECTURE.md, ROADMAP.md, CHANGELOG.md, package.json y lockfile.
- [offline-first](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/docs/offline-first.md), [synchronization](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/docs/synchronization.md), [security](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/docs/security.md), [history-release](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/docs/history-release.md), [deployment](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/docs/deployment.md), testing.md, statistics.md, personal-programs.md, routine-sharing.md, rest-lock-screen.md y migrations.
- [Prototipo aprobado](references/prototype/GymRoutine_2_0_FORM_Atelier.html), [catálogo aprobado](references/FORM_Atelier_Design_System.html), [capturas](references/mockups/inventory.json). Son copias exactas del paquete de etapa 4 (SHA256 en MANIFEST.sha256). 89 vistas móviles + 4 responsive, 186 imágenes. Las pruebas del catálogo son históricas, no pruebas de Angular.

## Precedencia

1. Seguridad, integridad, contratos de negocio de 1.4.0 y requisitos autorizados.
2. Diseño y comportamiento aprobados, tokens, capturas por ID y estados de etapa 4.
3. Este plan técnico y decisiones de fase. Si existe conflicto, abrir registro de discrepancia: fuente, evidencia, alternativas, decisión, responsable, test. No modificar REQUIREMENTS ni ocultar la discrepancia. La maqueta de sharing por código no reemplaza enlaces reales; la demo de auth/sync/updates no reemplaza servicios; imágenes esquemáticas no sustituyen catálogo real; pausa de superserie/descarga depende del contrato vigente.

## Documentos normativos

- [DESIGN-SYSTEM](DESIGN-SYSTEM.md) y [tokens](design-tokens.json): identidad y semántica.
- [UX-FLOWS](UX-FLOWS.md): recorridos, acciones y persistencia.
- [UI-SPECIFICATION](UI-SPECIFICATION.md) y [COMPONENT-LIBRARY](COMPONENT-LIBRARY.md): vistas, estados, API y pruebas.
- [TECHNOLOGY-DECISION](TECHNOLOGY-DECISION.md): ADR, límites y POC.
- [MIGRATION-PLAN](MIGRATION-PLAN.md): datos, ramas, reversión.
- [TESTING-STRATEGY](TESTING-STRATEGY.md): casos y gates.
- [REDESIGN-ROADMAP](REDESIGN-ROADMAP.md): F00–F14 y dependencias; [prompts](prompts/README.md).

## Éxito y condiciones de salida

- Iniciar/retomar sesión desde Hoy en un toque; confirmar una serie con valores preparados en un toque explícito, sin auto-confirmar.
- Comparar captura a 402×874 en ambos temas con atlas, sin degradar 320/360/430, tablet y escritorio. Ninguna desviación visual significativa sin aprobación.
- Cero pérdidas, duplicados, resurrecciones o fugas entre cuentas en las pruebas; conservar borradores y pendientes bajo fallo y actualización.
- Mantener semántica de carga, series, técnicas, calendario, progreso, RLS, fotos y revisiones. No inventar puntuaciones de recuperación.
- WCAG 2.2 AA como objetivo verificable; no certificación por herramienta. Ensayo físico en iPhone y Android y presupuesto de rendimiento contra baseline.
- Gate final firmado por propietario. No push, merge, despliegue, coste o cambio destructivo sin autorización explícita según AGENTS.
