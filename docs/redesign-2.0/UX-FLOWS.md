# UX-FLOWS — recorridos y contratos de GymRoutine 2.0

Referencia: [UI-SPECIFICATION](UI-SPECIFICATION.md), [catálogo aprobado](references/FORM_Atelier_Design_System.html). Baseline `712fb2adcb097e6ca08e82c565c968b3d296f247`. Todas las rutas de pantalla y nombres nuevos son propuestas internas; conservar enlaces existentes, query params y guardas. El prototipo contiene datos sintéticos.

## Mapa de navegación

| Destino visible | URL compatible actual | Contenido y salidas |
|---|---|---|
| Hoy | `/inicio` | sesión activa primero; recomendación según semana; Plan/Diario; perfil |
| Plan | `/entrenamientos` | programa activo, sesiones, Mis rutinas, biblioteca, ficha, editor, importación |
| Diario | `/calendario` | mes y agenda por fecha, histórico y detalle; escalada y recuperación |
| Evolución | `/progreso` | gimnasio, escalada si habilitada, periodos, registros, métricas, récords, composición |
| Perfil | `/perfil` | cuenta, preferencias, módulos, unidad, notificaciones, sync y actualización |
| Acceso | `/acceso`, `/activar`, `/recuperar` | acceso invitado, código de recuperación, activación; retorno seguro |
| Compartida | `/r#token`, `/compartir/:id` | guardar destino legítimo durante login; vista previa, copia, revocación |

Mantener `dia`, `vista`, `anadir`, `modulo`, `registro`, `fecha`, `ejercicio` y demás parámetros realmente usados tras inventario F00. Atrás cierra modal primero, luego vuelve a pantalla previa; no cierra sesión ni borra un borrador automáticamente. Desde entrenamiento, minimizar y mantener acceso persistente; no confundir minimizar con cancelar. Si el módulo escalada está desactivado, ocultar sus accesos sin borrar datos; respetar ruta y mostrar aviso de módulo no disponible.

## Flujos de uso

| ID | Entrada y secuencia | Estado local / remoto y excepción | Referencias (IDs del atlas) |
|---|---|---|---|
| UX01 Hoy | abrir → resolver activa o próxima sesión por plan real → iniciar/continuar en 1 toque | reusar weekly-recommendation; si no toca hoy, fecha próxima; elección manual; conflicto dos activas conserva ambas | home,resume,twoSessions,emptyPlan |
| UX02 Sesión | iniciar → snapshot → modo concentración → seleccionar ejercicio/serie libremente → minimizar/retomar | commit local antes de mostrar activa; una sesión por dispositivo salvo conflicto entre dispositivos; no recomponer snapshot desde rutina editada | session,allExercises,sessionMenu,completed |
| UX03 Registro normal | seleccionar pendiente → mostrar comparable y objetivo → editar carga/reps/segundos → confirmar | la propuesta anterior no es dato registrado; preservar edición y precisión; confirmar solo tras commit; impedir doble toque y distinguir completar/desmarcar | set,tableSets,noPrevious,keyboard,saveError,validation,unit |
| UX04 Técnicas | abrir opciones → tipo/equipo/lado/esfuerzo → drop/super/rest-pause → aplicar → confirmar | descargas y tramos ligados al padre; fallo y AMRAP independientes; validar reglas de repositorio, no crear series extra ficticias | tech,drops,dropEditor,superset,restPause |
| UX05 Descanso | tras evento de finalización válido → reloj → ±15 s/pausar/reanudar/reiniciar/omitir | persistir deadline, no contador decremental; cierre de última descarga según contrato; expiración no confirma serie; notificación best-effort | restSettings,restPaused,restEnded,notifications,permissionDenied |
| UX06 Finalizar | menú → completada/incompleta/cancelada → confirmación apropiada → resumen o Hoy | incompleta conserva series según reglas; cancelada elimina datos y descanso, no aparece en historial; reintento sin duplicados | finishMenu,finishEmpty,cancel,summary,incomplete |
| UX07 Rutinas | Plan → Mis rutinas → crear/editar/duplicar → objetivos, ejercicios, orden, semana → guardar/activar | borrador por cuenta; revisiones y conflicto; conservar snapshot histórico; no sobrescribir otra rutina; no forzar guardar si falla | plan,day,routines,editRoutine,routineMenu,target,weeklyEdit,routineDirty |
| UX08 Biblioteca | buscar/filtrar → ficha → añadir a día y ajustar objetivos → confirmar | conservar catálogo 131 y privados, variantes y fotos; añadir sin cambiar históricas; foto no disponible se indica | library,exercise,pickExercise,quickAdd,newExercise,emptyLibrary,photoUnavailable |
| UX09 Compartir | rutina → compartir (incluir semana opcional) → enlace real → receptor autenticado → vista previa → copia independiente | cinco RPC actuales; request_id idempotente; revocación no borra copias; offline no simular éxito; preservar /r#token y acceso tras login; no reproducir código ficticio de demo | sharing,shareLink,import,importPreview,importInvalid |
| UX10 Diario | mes → fecha seleccionada → agenda y sesión → tabla y detalle → evolución | distinguir plan/registro y varias actividades; fechas locales, estados reales; no mezclar sesiones canceladas | diary,history,emptyDiary,historyEmptyDay |
| UX11 Borrado | deslizar a derecha o botón opciones → eliminar → confirmar → actualizar diario y evolución | operación local atómica, marcador erase: hasta ack, RPC erase_workout; no undo ficticio, no resurrección | historyMenu,delete,historyDeletePending |
| UX12 Evolución | elegir periodo → métrica → ejercicio/variante/equipo/lado → gráfico o datos → récords | reutilizar statistics.ts, unidad compatible, ausencia ≠ cero, mantener filtros; recalcular sobre restantes al borrar; distinguir 1RM estimado de carga real | progress,exerciseProgress,records,emptyProgress |
| UX13 Escalada | Diario → escalada → registrar/modificar fecha, modalidad, duración, intensidad y datos reales | conservar modelo discriminado y diario, offline y eliminación según reglas propias; no usar borrado gimnasio para escalada | climbing,climb,moduleOff |
| UX14 Recuperación | Diario → sensaciones → opcionales RPE/fatiga/recuperación y zonas → guardar | datos percibidos no puntuación fisiológica inferida; mantener nulos; no confundir 0 y sin dato | recovery,recoveryForm |
| UX15 Mediciones | Evolución → composición → nueva medición → historial y gráficos | conservar campos del modelo y precisión; sin inferir grasa, peso o altura; distinguir fechas iguales por registro | body,measure,emptyMeasurements |
| UX16 Perfil y ajustes | perfil → editar cuenta / unidad / tema / módulos / avisos → guardar | preferencia de dispositivo vs cuenta; validar estado de sesión; conservar campos ante error; logout bloquea datos offline de cuenta y corta suscripciones | profile,profileForm,settings,unit,moduleOff |
| UX17 Acceso | login/activación/recuperación → código y contraseña → regreso al destino permitido | Supabase Auth real; sin alta pública; evitar enumeración; login inicial requiere red; expiración durante sesión conserva datos de dueño autorizado y pausa sync | access,invite,recoveryAccess,recoveryCode,authError,authOffline,expired |
| UX18 Sync | aviso contextual → detalle → reintentar o resolver diferencias base/local/remota | estados local/pendiente/enviando/confirmado/blocked; reintento con mismo UUID; conflictos según tipo, no sobrescribir ni borrar sin confirmación | offline,sync,syncConflict,syncError,storageUnavailable,loading |
| UX19 Actualizar | detectar nueva versión → ver notas → aplazar si activa → actualizar explícitamente y verificar bundle | esperar transacción y revalidar cuenta/sesiones activas, preservar pendientes; error no prometer versión nueva | update,updateDeferred,updateReady,updateFailure |

## Invariantes de interfaz

- CTA solo confirma acciones reales. Preparar valores con etiqueta visible y permitir cambios; la preselección no escribe registro completado. Si ya hay borrador persistido, no reemplazarlo automáticamente.
- Diferenciar registro local duradero de confirmación remota. `navigator.onLine` no prueba conectividad efectiva. Si IndexedDB falla, no iniciar descanso ni mostrar «guardado»; conservar valor en UI y facilitar reintento.
- Carga y repeticiones/duración se convierten con funciones existentes. Peso 0 válido según modalidad; tiempo/reps positivos donde corresponda. No suponer que 2 mancuernas equivale a carga total sin convención. Respetar lateralidad y calentamiento. No calcular volumen incompatible.
- En el dock no tapar último campo ni teclado. `inputmode=decimal`/`numeric` con formato español y validación existente. No forzar teclado propietario. Mantener botón 54px, controles ± 48px, acciones generales 44px.
- Reducir movimiento y no anunciar ticks de reloj cada segundo. Gesto de historial tiene botón equivalente; reordenar también mediante botones teclado. Focus visible; diálogos devuelven foco a invocador.

## Métricas de validación (objetivos, no resultados)

Prueba comparativa 1.4.0 vs 2.0 con cuatro usuarios y mismo escenario sintético: iniciar, confirmar 3 series, cambiar peso y reps, registrar 2 descargas, ajustar descanso, cerrar/reabrir offline, finalizar, consultar récord, eliminar. Contar taps y errores; registrar mediana de tiempo por tarea, dudas, completitud y preferencia. Inicio/retomar y confirmar preparados ≤1 toque cada uno; consulta de comparable visible sin navegar; cero errores de pérdida/duplicado. Si una nueva interacción empeora tareas críticas, revisar antes de promover. No inferir significación estadística con cuatro usuarios.

## Fuentes de contratos

[RoutineStore](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/src/app/workouts/routine-store.ts), [set-record](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/src/app/workouts/set-record.ts), [rest-clock](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/src/app/workouts/rest-clock.ts), [RoutineSharing](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/src/app/programs/routine-sharing.ts), [routes](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/src/app/routes.ts), [history-release](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/docs/history-release.md), [sync](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/docs/synchronization.md), [offline](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/docs/offline-first.md). F00 debe completar parámetros y validaciones exactas antes de modificar contratos.
