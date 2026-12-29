# UI-SPECIFICATION · GymRoutine 2.0 / FORM Atelier

Etapa 5 · referencia visual aprobada. Referencia: catálogo HTML y HTML aprobado. Las vistas nuevas son diseños, no implementaciones. Capturas 402 × 874 en ambos temas.

## Inventario visual

### Pantallas principales

| ID | Vista | Criterio / nota |
|---|---|---|
| `home` | Hoy | Próxima sesión primero; número semanal y acciones contextuales. |
| `session` | Entrenamiento activo | Modo concentración, recorrido y descanso. La acción principal queda en el dock inferior. |
| `set` | Registro de serie | Valores previos, peso y reps, índice de serie y opciones avanzadas. |
| `plan` | Plan | Programa activo, sesiones y biblioteca. |
| `day` | Detalle del día | Preservar composición de referencia y contrato funcional existente. |
| `routines` | Mis rutinas | Preservar composición de referencia y contrato funcional existente. |
| `editRoutine` | Editor de rutina | Borrador editable; objetivos y orden de ejercicios. |
| `library` | Biblioteca | Preservar composición de referencia y contrato funcional existente. |
| `exercise` | Ficha de ejercicio | Preservar composición de referencia y contrato funcional existente. |
| `sharing` | Compartir rutina | La demo usa un código local; la versión real conserva enlaces revocables (ver nueva propuesta). |
| `import` | Importar rutina | Código simulado, no es el contrato final de producción. |
| `diary` | Diario y calendario | Preservar composición de referencia y contrato funcional existente. |
| `history` | Historial: detalle | Mantener las series históricas como tablas, no recalcular snapshots desde el plan actual. |
| `summary` | Resumen de sesión | Preservar composición de referencia y contrato funcional existente. |
| `progress` | Evolución | Periodo, métrica protagonista, gráfica y acceso a los datos. |
| `climbing` | Escalada | Preservar composición de referencia y contrato funcional existente. |
| `recovery` | Recuperación | Preservar composición de referencia y contrato funcional existente. |
| `body` | Mediciones | Preservar composición de referencia y contrato funcional existente. |
| `profile` | Perfil | Preservar composición de referencia y contrato funcional existente. |
| `settings` | Ajustes | Preservar composición de referencia y contrato funcional existente. |
| `access` | Acceso | Acceso ficticio; no introducir credenciales reales. |
| `recoveryAccess` | Recuperar acceso | Preservar composición de referencia y contrato funcional existente. |
| `invite` | Activación | Preservar composición de referencia y contrato funcional existente. |

### Diálogos y hojas inferiores

| ID | Vista | Criterio / nota |
|---|---|---|
| `sessionMenu` | Menú de sesión | Preservar composición de referencia y contrato funcional existente. |
| `finishMenu` | Finalización | Preservar composición de referencia y contrato funcional existente. |
| `cancel` | Cancelar sesión | Preservar composición de referencia y contrato funcional existente. |
| `allExercises` | Recorrido de ejercicios | Preservar composición de referencia y contrato funcional existente. |
| `tableSets` | Tabla de series | Preservar composición de referencia y contrato funcional existente. |
| `tech` | Técnicas avanzadas | Desplaza el contenido en el prototipo para ver las descargas y Rest-Pause. En producción, anclar Aplicar opciones. |
| `restSettings` | Ajuste de descanso | Preservar composición de referencia y contrato funcional existente. |
| `routineMenu` | Acciones de rutina | Preservar composición de referencia y contrato funcional existente. |
| `pickExercise` | Seleccionar ejercicio | Preservar composición de referencia y contrato funcional existente. |
| `target` | Objetivos de ejercicio | Preservar composición de referencia y contrato funcional existente. |
| `quickAdd` | Añadir a rutina | Preservar composición de referencia y contrato funcional existente. |
| `importPreview` | Previsualizar copia | Preservar composición de referencia y contrato funcional existente. |
| `historyMenu` | Opciones de historial | Preservar composición de referencia y contrato funcional existente. |
| `delete` | Confirmar eliminación | Eliminar desde Diario con confirmación; también acceso mediante botón. |
| `climb` | Registrar escalada | Preservar composición de referencia y contrato funcional existente. |
| `recoveryForm` | Registrar sensaciones | Preservar composición de referencia y contrato funcional existente. |
| `measure` | Registrar medición | Preservar composición de referencia y contrato funcional existente. |
| `profileForm` | Editar perfil | Preservar composición de referencia y contrato funcional existente. |
| `sync` | Sincronización | Operaciones ficticias; no conectar a Supabase. |
| `update` | Actualizaciones | La demo no descarga actualizaciones. |
| `recoveryCode` | Código de recuperación | Preservar composición de referencia y contrato funcional existente. |

### Estados del prototipo

| ID | Vista | Criterio / nota |
|---|---|---|
| `offline` | Sin conexión · cambios pendientes | Preservar composición de referencia y contrato funcional existente. |
| `resume` | Continuar sesión desde Hoy | Preservar composición de referencia y contrato funcional existente. |
| `restPaused` | Descanso pausado | Preservar composición de referencia y contrato funcional existente. |
| `restEnded` | Descanso finalizado | El descanso termina sin confirmar ninguna serie automáticamente. |
| `completed` | Ejercicio completado | Preservar composición de referencia y contrato funcional existente. |
| `drops` | Serie con descargas | Descargas subordinadas al padre, con estado independiente. |
| `emptyProgress` | Progreso sin datos | Sin datos no equivale a cero. |
| `emptyDiary` | Diario sin actividad | Preservar composición de referencia y contrato funcional existente. |
| `emptyLibrary` | Búsqueda sin resultados | Preservar composición de referencia y contrato funcional existente. |
| `emptyPlan` | Sin rutina | Ruta para crear una rutina; en implementación se prioriza una CTA explícita. |
| `moduleOff` | Módulo escalada desactivado | Ocultar módulo sin borrar sus registros. |
| `incomplete` | Sesión incompleta | Preservar composición de referencia y contrato funcional existente. |
| `records` | Récords personales | Preservar composición de referencia y contrato funcional existente. |
| `exerciseProgress` | Evolución por ejercicio | Preservar composición de referencia y contrato funcional existente. |
| `emptyMeasurements` | Mediciones sin datos | Preservar composición de referencia y contrato funcional existente. |
| `storageUnavailable` | Almacenamiento no disponible | Aviso del entorno local; no prometer persistencia si el navegador no la permite. |

### Diseños nuevos · aprobados visualmente; implementación pendiente

| ID | Vista | Criterio / nota |
|---|---|---|
| `loading` | Carga inicial | Mantener datos cacheados cuando estén disponibles; sin animación con movimiento reducido. |
| `saveError` | Error de guardado local | No iniciar descanso hasta el commit local. Reintento idempotente. |
| `validation` | Validación de campo | Error asociado al campo, valor conservado. |
| `syncConflict` | Conflicto de sincronización | Comparar versiones antes de elegir; las opciones dependen del tipo de conflicto real. |
| `twoSessions` | Dos sesiones activas | Mostrar contexto de cada sesión sin mezclar registros. |
| `expired` | Sesión de cuenta caducada | Preservar composición de referencia y contrato funcional existente. |
| `updateDeferred` | Actualización aplazada | No forzar recarga durante sesión activa. |
| `updateReady` | Actualización disponible | Preservar composición de referencia y contrato funcional existente. |
| `updateFailure` | Actualización fallida | Preservar composición de referencia y contrato funcional existente. |
| `shareLink` | Compartir por enlace real | Conservar el contrato de enlaces de producción. Ejemplo no válido y datos ficticios. |
| `importInvalid` | Enlace inválido o revocado | Preservar composición de referencia y contrato funcional existente. |
| `noPrevious` | Sin serie anterior comparable | Comparabilidad por equipo, modalidad, lado y unidad. |
| `notifications` | Permisos de notificación | Avisos PWA no equivalen a Live Activities. |
| `syncError` | Error de sincronización | Preservar composición de referencia y contrato funcional existente. |
| `newExercise` | Ejercicio personal | Conservar todas las propiedades reales, incluido equipo y modalidad. |
| `unit` | Unidad y modalidad | Cambiar unidad solo modifica presentación; incremento a validar según equipo. |
| `authError` | Acceso inválido | No revelar existencia de cuenta. |
| `weeklyEdit` | Editar distribución semanal | Debe admitir varias actividades el mismo día; esta captura ilustra una selección compacta, no limita el modelo. |
| `historyDeletePending` | Eliminación pendiente de sincronizar | No volver a mostrar el entrenamiento mientras su borrado local esté pendiente. |
| `superset` | Superserie · alternar ejercicios | Preservar composición de referencia y contrato funcional existente. |
| `restPause` | Rest-Pause · tramos | Preservar composición de referencia y contrato funcional existente. |
| `dropEditor` | Drop-Set · editor de descargas | Preservar composición de referencia y contrato funcional existente. |
| `keyboard` | Registro · teclado abierto (simulado) | Preservar composición de referencia y contrato funcional existente. |
| `permissionDenied` | Notificación denegada | Preservar composición de referencia y contrato funcional existente. |
| `historyEmptyDay` | Día sin actividad | Preservar composición de referencia y contrato funcional existente. |
| `photoUnavailable` | Fotografía no disponible offline | Preservar composición de referencia y contrato funcional existente. |
| `routineDirty` | Edición sin guardar | Preservar composición de referencia y contrato funcional existente. |
| `authOffline` | Acceso sin conexión | Preservar composición de referencia y contrato funcional existente. |
| `finishEmpty` | Finalización sin series | Preservar composición de referencia y contrato funcional existente. |

## Mapa de navegación y comportamiento

| Destino | Entradas y salidas |
|---|---|
| Hoy | Inicio / continuar / última sesión / Plan / Diario; sesión activa tiene prioridad |
| Plan | Programa activo, día, rutinas, editor, biblioteca, ficha, objetivos, compartir, importar |
| Sesión | Concentración / selección libre / registro / descanso / técnicas / finalizar / minimizar |
| Diario | Fecha, agenda, actividad, historial, opciones de borrado y detalle |
| Evolución | Periodos, resumen, récords, ejercicio, comparables, gráfico y datos, mediciones |
| Perfil | Cuenta, módulos, preferencias, avisos, sincronización, conflictos y actualizaciones |
| Acceso | Login, invitación, recuperar, código, sesión caducada; regreso a contexto seguro |

## Invariantes

No guardar automáticamente una serie preparada; no prometer confirmación hasta commit local. Mantener cancelación destructiva, borrado desde Diario con confirmación y recálculo. Mantener programas, datos y snapshots, RLS y outbox existentes. Modal no reemplaza ruta si el flujo es largo. Respetar retroceso, foco, borradores y teclado. No utilizar el demo Base64 para sustituir enlaces de producción. Ver DESIGN-SYSTEM.md para accesibilidad, semántica y restricciones.

## Composiciones responsive propuestas

| Referencia | Dimensiones CSS | Comportamiento |
|---|---|---|
| Compacto | 320 × 700 | Registro de serie con reflujo y gutter reducido |
| Tablet | 768 × 1024 | Área de lectura ampliada, navegación inferior |
| Escritorio | 1440 × 900 | Navegación lateral, composición abierta |
| Registro de escritorio | 1440 × 900 | Modo concentración, formulario de ancho limitado |

Las cuatro propuestas se muestran en ambos temas. No representan pruebas en dispositivos físicos.


## Adenda normativa de etapa 5

- Referencias obligatorias: [prototipo](references/prototype/GymRoutine_2_0_FORM_Atelier.html), [catálogo](references/FORM_Atelier_Design_System.html), [inventario](references/mockups/inventory.json), [tokens](design-tokens.json).
- La aprobación visual no modifica contratos funcionales. El código de demo (incluido almacenamiento local, gráficos, login, importación por código y temporizador) no es código de producción.
- En discrepancias, preservar el modelo real y documentar una excepción visual; no simular éxito ni inventar datos. Véase [UX-FLOWS](UX-FLOWS.md), [MIGRATION-PLAN](MIGRATION-PLAN.md) y [TESTING-STRATEGY](TESTING-STRATEGY.md).
- Los nombres gr-* son APIs propuestas; adaptar al repositorio tras inspección. No modificar REQUIREMENTS.md ni las referencias históricas sin permiso.
- Contraste, fuentes reales, teclado, lector de pantalla y dispositivos físicos son gates de implementación, no certificados obtenidos.
