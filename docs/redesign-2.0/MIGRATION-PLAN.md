# MIGRATION-PLAN — preservar datos y reversibilidad

**Baseline:** `712fb2adcb097e6ca08e82c565c968b3d296f247`. **Regla:** 2.0 es migración de presentación por defecto; no requiere migración de datos si se mantienen contratos, origen y Dexie v4. No prometer cero pérdidas ante borrado del SO/dispositivo: solo se puede garantizar lo que se prueba y respalda. No tocar producción en planificación.

## 1. Ramas y separación de entornos

1. F00: obtener ramas y HEAD actual en local; confirmar working tree limpio, no reset, no force push. `git fetch origin` (lectura). Verificar `git rev-list --left-right --count origin/develop...origin/main` y `git merge-base --is-ancestor origin/develop origin/main`; el resultado observado es 0/5. Si sigue así, propuesta: con permiso, fast-forward develop a main mediante procedimiento compatible con protección de rama; si divergió, PR de reconciliación revisada, nunca rebase/force unilateral. No integrar PR #33 por arrastre.
2. Crear rama de integración local `redesign/2.0` desde main actualizado y validado; si develop ya reconciliado y contiene cambios autorizados, comprobar que incluye 1.4.0 y usar su SHA explícito. Registrar commit de referencia y release 1.4.x. Rama por fase `redesign/2.0-fNN-*` desde integración. PR destino `redesign/2.0`, no main. Push y merge requieren aprobación conforme AGENTS.
3. Preview aislado con Supabase local (Docker), QA sintética y claves públicas locales; preview remoto solo si se autoriza backend de ensayo separado. Comprobar variables y URL antes de arrancar: nunca usar configuración productiva en previews/CI, ni enlazar proyecto remoto por error. No usar datos de amigos en fixtures, logs o capturas. Publicación de preview HTML de diseño no equivale a aplicación real.
4. Cada fase: test baseline, diff acotado, pruebas y capturas, revisión del propietario, aprobación de integración. Mantener main operativo con hotfixes; incorporar hotfix aprobado en integración mediante merge normal, repetir pruebas afectadas. No duplicar fuentes o dos almacenes por tema.
5. F14: reconciliar con main/develop actuales, validar candidato 2.0 y estrategia de promoción; crear release/2.0.0 solo con autorización. No publicar por defecto. El usuario decide si hace merge a main; Pages puede desplegar automáticamente. Confirmar entorno de build y versión antes de autorizar.

## 2. Inventario a preservar

| Activo | Referencia real | Control de equivalencia |
|---|---|---|
| Auth, cuenta y perfil | auth.ts, database.types.ts, security.md | UUID, sesiones, guardas, preferencias y logout; pruebas A/B/anon |
| Réplica IndexedDB | AccountDatabase, `gymroutine-` + owner, v1→v4 | mismo origen/nombre/versiones; inventario tablas y claves; no clear/delete/reset |
| Catálogo y fotografías | marcador catalog-v2, ready-v1, assets exercise-media | IDs, metadatos/variantes y créditos; precarga real offline; placeholders honestos |
| Rutinas, días, planificación | program-repository, routine-store, library/libraryQueue/libraryConflicts y meta plan-queue | UUID, revisiones, rutina activa, borrador, objetivos, orden y semana |
| Entrenos y snapshots | sessions, snapshots, sets, drops, set-record | ids, padres, tiempos/fechas locales, modalidad, gramos, reps/seg, completedAt, RIR/RPE, descargas/tramos, estados |
| Sesión en curso | meta selectedSession, rest-clock | retomar contexto, reloj absolute until o seconds pausado; no auto-finalizar |
| Outbox y feed | outbox, meta cursor/sync/conflictos, workout-sync | UUID, contenido y dependencias idénticos, recibos y cursores; reintentos idempotentes |
| Borrados 1.4.0 | `erase:` en meta, erase_workout, protocolo 2 | eliminar sesión/hijos y reloj, sin resucitar ante eco, no perder secuencia |
| Escalada/recuperación/medidas | training, training-queue, training-index | filas, discriminador, fechas y tombstones; no confundir módulos ocultos con eliminación |
| Estadísticas | statistics.ts, progress-store | igualdad de salidas para mismo fixture y filtros; recalcular tras borrar |
| Compartición | RoutineSharing, /r#token, snapshots y cinco RPC | enlaces previos, revocación, importación idempotente, copia aislada |
| PWA | manifest, ngsw, GYM_RELEASE, Updates | mismo origen/scope, notas y versión real, fuentes y assets sin red |

Las claves y tablas se basan en archivos revisados, no constituyen una enumeración exhaustiva; F00 registra las `.stores()` completas y sus upgrades, todos los tipos de meta y cada RPC. No exportar datos reales en un repo público.

## 3. Protocolo 2: riesgo especial

`20261214173844_workout_history.sql` ya está versionada en main. El trigger redacta cancelados y la RPC `erase_workout(target uuid)` registra el cierre con protocolo 2 y redacta contenido de recibos conservando secuencias. `workout-sync.receive` reconoce protocolo 1 y el marcador compatible de protocolo 2; clientes antiguos pueden detener lectura. `AccountDatabase.eraseRows` limpia localmente y conserva `erase:` pendiente cuando procede. No borrar marcadores para «limpiar interfaz». No regresar a 1.3.0 ni alterar números de protocolo. No asumir que la migración está aplicada en producción: comprobación read-only del historial de migraciones y funciones por operador autorizado antes de promoción. Si está pendiente, tratar como incidente de release 1.4.0, con su guía propia y autorización separada, no ejecutar desde 2.0.

## 4. Ensayo de actualización 1.4.0 → 2.0 (mismo origen QA)

- Construir dos artefactos reproducibles del commit baseline y candidato con variables de ensayo. Servir secuencialmente en el mismo HTTPS origin/scope, no puertos o subdominios distintos para el test de IndexedDB. Mantener artefacto anterior y manifiesto.
- Fixture A/B con UUID conocidos: rutinas activas/archivadas y borrador, historial completo/incompleto, serie con decimales y descendientes, isométrico, unilateral, ambas unidades, mediciones, escalada, sensaciones, enlace compartido válido/revocado, dos sesiones activas por dispositivos, outbox sin confirmar, conflicto y marcador de eliminación pendiente. Preparar fotos y recursos cacheados. Capturar JSON canónico de objetos, conteos por propietario/estado, ids, hashes y precisión; sin volcar datos personales. Separar registros de dominio de metadatos volátiles (reloj, lease, timestamps técnicos, cursor que avanza legítimamente).
- Simular red cortada; editar serie, rutina y medición; cerrar/reabrir. Publicar candidato de ensayo y detectar versión lista; durante sesión activa verificar aviso de aplazamiento y misma UI 1.4; finalizar o cerrar como incompleta sin perder cola. Confirmar actualización explícita cuando esté permitido. Si se fuerza cierre de proceso, reapertura conserva los registros; la UI de 2.0 recupera sesión si existe por otra pestaña/dispositivo.
- Comparar réplica antes/después previo a reconectar: mismos IDs/relaciones/cargas/unidades y pendientes, salvo operaciones realizadas intencionadamente. No crear duplicados por montar componente. Tras reconectar: confirmaciones progresan, cursor avanza, server no duplica UUID, historial y estadísticas equivalentes. Comparar segundo dispositivo y usuario B; borrar no reaparece. Repetir con commit remoto exitoso/ack perdido, conflicto y token caducado.
- Ensayar rollback 2.0 → artefacto 1.4.0 compatible en mismo origin QA, sin borrar datos/caché indiscriminadamente. Verificar los datos escritos por 2.0, sync y servicio SW. También salto directo desde 1.0/1.1/1.3 si se promete soporte, respetando tratamiento histórico del protocolo 2. El caso 1.3 es forward upgrade, no rollback.

## 5. Si aparece necesidad real de cambios de esquema

Abrir ADR con motivo, contrato y autorización. Preferir ningún cambio. Si imprescindible: migración aditiva compatible con lector/escritor anterior, versionada, transaccional, idempotente donde aplique. Mantener upgrades históricos de Dexie; no renombrar DB, no bajar versión, no borrar almacenes. Probar v1–v4→n, active/outbox/erase y errores de cuota/upgrade bloqueado por otra pestaña. No crear un almacén paralelo con copia parcial ni rehidratar desde servidor descartando outbox. SQL: utilizar CLI local y comprobar `--help`; crear migración nueva, no editar históricas aplicadas; RLS y grants, FK de propietario/padre, RPC/receipt y feed, tipos generados, prueba con JWT reales. Backfill resumible y verificado, no usar admin para probar aislamiento. Si requiere cambio incompatible, no hay rollback simple: diseñar expand/contract, ventana de compatibilidad y recuperación hacia delante, aprobación explícita.

## 6. Backup y gate previo a publicación (futuro)

- Operador autorizado comprueba qué capacidad de backup existe en Supabase (plan, alcance, retención); verificar copia recuperable de datos y metadatos necesarios, roles/configuración/migraciones, auth y Storage si aplica. No asumir que dump cubre archivos, secretos ni credenciales. Cifrar, restringir, no Git ni logs, registrar fecha y prueba de restauración en entorno aislado. No realizar restore sobre producción por defecto.
- Cada usuario verifica sesión actual, pendientes, conflictos, última sync y versión. No forzar logout, borrar caché, desinstalar PWA ni limpiar IndexedDB; lo no confirmado solo existe en dispositivo. Preferir vaciar cola con red cuando sea viable, sin bloquear el diseño offline. Si hay pendiente no recuperable, detener promoción y resolver con dueño; mantener copia local intacta. No hay exportación genérica existente confirmada; si se necesita herramienta de respaldo local, diseñar y autorizar por separado.
- Conservar SHA/artefacto Pages 1.4.x conocido compatible con protocolo 2, configuración build, scope, URL y variables; comprobar panel por operador y `ngsw.json appData` público, release notes, rutas `/r`, SSL. Confirmar que no hay cambios de DB no aprobados. Tener checklist de rollback ensayada y acceso de operador.
- Pilotar con cuenta QA aislada y dispositivo físico; si la publicación afecta a los cuatro, acordar ventana, informar de actualización voluntaria, verificar uno a uno. No introducir feature flag remoto/servicio extra sin necesidad.

## 7. Rollback y respuesta a incidentes

| Señal | Acción inmediata | Recuperación |
|---|---|---|
| Bug visual/JS sin impacto de datos | detener integración/promoción | revertir PR o publicar artefacto 1.4.x compatible autorizado; sin borrar storage |
| Duplicados, pérdida, escritura incorrecta, fuga o corrupción | bloquear promoción y escrituras afectadas de forma segura; conservar evidencia y réplica | investigar IDs/recibos/cursores en ensayo; corrección hacia delante o rollback compatible validado; no restaurar todo encima de registros nuevos |
| SW mezcla recursos / update falla | mantener versión que funciona; no recargar en sesión activa | restaurar artefactos completos, manifest coherente, repetir flujo Updates |
| Esquema/protocolo incompatible | no volver a versión que no pueda leer datos | lector compatible/corrección forward; migración inversa solo si ensayada y autorizada |
| Almacenamiento desalojado | explicar qué datos estaban sincronizados; no prometer pendientes | reconstruir servidor solo de confirmados; evaluar recuperación local sin sobrescribir otros datos |

Rollback de código no revierte borrados legítimos de usuario. Para restauración excepcional, copia en entorno aislado y reconciliación selectiva con recibos/cursores y propietario, no reset masivo. Registrar incidente, causa, alcance, evidencia y autorización.

## Fuentes

[account-database](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/src/app/workouts/account-database.ts), [workout-sync](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/src/app/workouts/workout-sync.ts), [migración](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/supabase/migrations/20261214173844_workout_history.sql), [history-release](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/docs/history-release.md), [security](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/docs/security.md), [sync](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/docs/synchronization.md), [offline](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/docs/offline-first.md), [deployment](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/docs/deployment.md), [updates](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/src/app/updates.ts), [Supabase local migrations](https://supabase.com/docs/guides/local-development/database-migrations). No se ha conectado a la base productiva ni creado backup, ramas o despliegue durante esta etapa.
