# Matriz integrada según TESTING-STRATEGY.md

PASS se limita al alcance automatizado indicado. BLOCKED señala una validación pendiente. Una prueba física pendiente no obtiene PASS por emulación. Excepto T19 y la decisión T25, se conservan resultados del paquete base. Las columnas de evidencia remiten a suites del repositorio y a los registros de Evidencias. Para cada título consultar ultimo-por-caso.tsv y para el historial de intentos campanas.tsv. El laboratorio tiene registro separado.

| Control | Estado | Evidencia y límite |
|---|---|---|
| T01 | PASS | accounts, invitation, routes. Cierre en pestañas, acceso, recuperación por buzón local, caducidad y reutilización de invitación. |
| T02 | PASS | weekly-recommendation, offline-routine, shell y programs. Plan y registro por fechas. |
| T03 | PASS | double, register y set-record. Doble toque, precisión y reglas por tipo. |
| T04 | PASS | phase-two, register, unitarias. Referencia anterior solo por elección y datos de esfuerzo. |
| T05 | PASS | phase-two, register, statistics y sync. Descargas, técnicas, edición y volumen. |
| T06 | BLOCKED | Reloj y persistencia automatizados. Suspensión durante dos minutos, bloqueo y cierre real pendientes. |
| T07 | PASS | offline-routine inyecta QuotaExceededError. register verifica aborto y migraciones Dexie v1–3. |
| T08 | PASS | PWA preparada, history-offline, register, d-stage, offline-routine y crossDef. INC-01 aparte. |
| T09 | PASS | convergence, register, sync y erase. Reintento sin acuse y cola 10 → 0 en D10. |
| T10 | PASS | Seis escenarios de convergence, program-conflict y routines. Conflictos, dos instalaciones y borrado concurrente. |
| T11 | PASS | history-offline, workout-history, register, routines, erase y sync. Marcador, eliminación, estadísticas y no resurrección. |
| T12 | PASS | programs, add-to-program, routines, offline-routine. Borrador, múltiples días, edición, duplicación y activación. |
| T13 | PASS | routine-sharing, routines y share-destination. Copias privadas, revocación, recibos y restricción de mixtas. |
| T14 | PASS | Catálogo, scripts Python, catalog, d-stage y shots.log de D5.2 en dos motores. Ficha preparada y crédito local. |
| T15 | PASS | statistics, progress-review, sync y erase. Recuento de récords 5 → 0, carga computada 25 → 0 kg, historial 1 → 0. Caso pendiente de duración en Incidencias.md. |
| T16 | PASS | training y unitarias de compatibilidad. Persistencia heredada y módulo opcional. |
| T17 | PASS | accounts y offline-routine más expiry. Caducidad simulada, reautenticación de A, salida offline, aislamiento de B y acuse de la cola de A. |
| T18 | PASS | C9 → D en Chromium y WebKit con comparación del estado y bundle. D10 prueba aplazamiento y recuperación del arranque HTTPS. Versiones del banco 1.4.0, sin publicar 2.0. |
| T19 | PASS | Reversión con manifiesto R de identidad nueva. Sigue en FAIL histórico el manifiesto C9 original ya conocido por WebKit. |
| T20 | PASS | accounts y routines locales, RLS, propietario, recibos y RPC. Se usa el esquema existente sin repetir migraciones destructivas. |
| T21 | PASS | shell, design, session, routes y D5.2. Navegación, tema, sesión minimizada, modal y foco. |
| T22 | BLOCKED | Pruebas de reloj y aviso in-app disponibles. Permisos, bloqueo y cambio de cuenta con avisos físicos pendientes. |
| T23 | BLOCKED | design, programs y d-stage pasan anchos y temas. Teclado nativo, zoom, safe area y orientación reales pendientes. |
| T24 | BLOCKED | Axe, movimiento reducido, teclado y retorno de foco automatizados. Sin serious o critical en los estados finales de d-stage. VoiceOver, TalkBack y gesto físico pendientes. |
| T25 | FAIL | Excepción aceptada solo para este candidato. Inicio offline 102 ms frente a 92,4 ms. Seguimiento obligatorio en F12. |
