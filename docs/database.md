# Datos locales y remotos

Las tres migraciones de rutinas personales conservan los identificadores originales y añaden revisiones privadas y confirmación de lotes. [Migraciones de la candidata 1.1.0](personal-programs.md)

El catálogo ampliado conserva las relaciones históricas. Las nuevas fichas incorporan metadatos de clasificación y procedencia en la misma tabla compartida. [Esquema, importación e inventario](exercise-catalog.md)

En F1.3 la migración `20261129000300_routine_v1.sql` incorpora el catálogo y las relaciones de planificación. Cada ficha conserva la página y posición en la guía. La clave única de usuario y plantilla evita repetir el aprovisionamiento y preserva ediciones. Se aprovisionan tanto perfiles existentes como altas nuevas. Las funciones de seed solo están disponibles para el backend. El cliente autenticado puede leer el catálogo y sus propias filas. Las fotos y la edición del plan conservan su calendario de F2.

PostgreSQL mantiene la réplica compartida por dispositivos del mismo usuario. Dexie conserva en IndexedDB la réplica de trabajo de esa cuenta, incluidos borradores. Ambas usan las mismas identidades UUID creadas en cliente y los mismos límites de agregados. Las tablas siguientes son el contrato previo a las migraciones. La especificación §30 detalla los campos funcionales mínimos.

| Tabla o relación | Clave, contenido y reglas |
|---|---|
| user_profiles, user_preferences | Una fila por auth.users.id en cada tabla. Nombre, objetivos. Preferencias de idioma, unidad, tema, descanso, sonido, vibración y notificaciones. |
| exercises | Catálogo común versionado e inmutable para clientes. Variante, equipo, modalidad, lateralidad, convención de carga, músculos principales/secundarios, texto técnico, errores, imagen, referencia página/ficha y alternativas validadas. |
| routines → routine_days → routine_exercises | Copia editable de plantilla por usuario. Nombre, descripción, duración prevista, posición, FK a catálogo. Pares min/max separados para series, reps, segundos, descanso y RIR. Variante seleccionada e incrementos de carga disponibles por equipo. |
| weekly_plan | Propietario, día ISO 1–7, posición, gimnasio/escalada/descanso, intensidad y routine_day opcional. Varias actividades el lunes. rest_entries registra descanso real por fecha, independiente del plan recurrente. |
| workout_sessions | Usuario, día de rutina, nombres congelados, fecha civil, zona IANA, inicio/fin UTC, duración y estado activo/completado/incompleto/cancelado. |
| workout_exercises | FK sesión y catálogo. Posición, estado y copia en el inicio de nombre, objetivos, descanso, RIR, variante/equipo, modo de medida, músculos, lateralidad y convención de carga. El historial conserva su significado tras editar la rutina. |
| exercise_sets | FK ejercicio ejecutado, orden lógico, lado, carga, nº mancuernas, reps o segundos, RIR, RPE, fallo, completada e instante de confirmación. Categoría normal/calentamiento/aproximación separada de técnica y fallo. |
| drop_segments, set_segments | Hijos ordenados por serie con peso, reps o duración según modalidad, pausa cuando proceda, fallo y confirmación. Las descargas y los tramos Rest-Pause conservan su detalle. |
| superset_groups, superset_members | Grupo dentro de sesión y ejercicios participantes ordenados. La pertenencia puede coexistir con AMRAP, descarga o fallo. |
| climbing_sessions | Fecha/hora local y zona, duración, modalidad, intensidad, RPE, fatiga, recuperación, sensaciones y molestias opcionales. |
| recovery_entries, body_measurements | Registros fechados. Fatiga, recuperación y zonas con molestias. Peso, talla y grasa declarada en cada medición. IMC derivado del peso y talla de esa medición. |

## Integridad y representación

- PK UUID, campos privados con user_id obligatorio, FK a auth.users y claves únicas (user_id,id) para FK compuestas de hijos. Usuario y padre inmutables. Restricciones de pertenencia también entre sesión y grupo y entre plan y día. Copiar la plantilla de forma idempotente con unicidad por usuario, identificador de plantilla y versión inicial. Una actualización del catálogo conserva los IDs históricos.
- Carga canónica en gramos enteros, talla en milímetros, duración en segundos, porcentaje en decimal. PostgreSQL integer/numeric según escala. Dexie usa enteros seguros para magnitudes escaladas. Convertir kg/lb y coma decimal en los límites de la interfaz. Las unidades del perfil afectan la presentación. Distinguir dato ausente de cero.
- Validar rangos positivos y min ≤ max, repeticiones enteras, carga ≥0, RPE y RIR dentro de escalas documentadas en UI, fin ≥ inicio. Permitir series en edición parcialmente vacías. Al confirmar exigir el dato del modo correspondiente y lado si procede. Registrar ambos lados como observaciones vinculadas por número lógico de serie.
- Posición y UUID proporcionan orden total incluso al incorporar dos altas offline en la misma posición. Numeración visual recalculada. Día del calendario persistido junto con zona en cada actividad. Una sesión que cruza medianoche se atribuye al día local de inicio.
- Cada fila privada sincronizable incluye versión entera de servidor, created_at, updated_at y deleted_at opcional. Archivado lógico de plantillas y registros sincronizados. El borrado de un padre afecta a sus hijos en la misma transacción. Nunca propagar una edición de plan sobre snapshots.
- Índices PostgreSQL por propietario y fecha de sesión/medición, propietario y estado, FK de cada hijo, variante y sesión. Equivalentes Dexie compuestos para estado/fecha, padre/posición, ejercicio/sesión y cola por estado/próximo intento. Consultar historial paginado por fecha e ID.

## Datos técnicos

| Solo dispositivo, por cuenta | Solo servidor, por cuenta |
|---|---|
| outbox con op_id, entidad, tipo, cambios, versión base, dependencias, intentos, próximo intento, estado/error y timestamps | Recibos únicos (user_id,op_id) con huella y respuesta. Registro de cambios ordenado por contador de cuenta. |
| Última versión confirmada, sombras de filas modificadas, conflictos, cursor de descarga y versión de esquema | Contador transaccional por propietario, versiones canónicas y tombstones. |
| Estado local del temporizador, borrador y marcador de preparación offline | auth.users y configuración administrativa. |

Los documentos JSON se limitan a operaciones, cambios, recibos y estructuras acotadas. Los vínculos de entrenamiento son relaciones consultables. Validar el contrato SQL/Dexie con las mismas entradas. Migraciones SQL incrementales en Git y upgrades Dexie transaccionales, incluidas transformaciones de operaciones pendientes.

## Cálculos derivados

Contar solo trabajo confirmado. Para volumen con carga conocida, sumar carga externa × reps de cada tramo efectivo comparable. En mancuernas multiplicar por las unidades levantadas simultáneamente, y sumar cada lado registrado una vez. Para isométricos agregar segundos por lado. Para peso corporal mostrar reps y, si existe, lastre identificado. Separar máquinas o variantes con distinta escala, excluir calentamientos de series efectivas y tratar aproximaciones por separado. Para distribución muscular contar series por grupo principal e identificar participación secundaria. Derivar récords, IMC, resumen semanal y tendencias al consultar. Para 1RM usar una estimación etiquetada solo en series convencionales comparables con carga y pocas repeticiones, con fórmula y límites cubiertos por tests.

## Planificación y biblioteca de F2

Cada cuenta edita sus filas de weekly_plan y routine_exercises. La transacción local guarda el cambio y su operación en la entrada plan-queue de Dexie. PostgreSQL compara los valores anteriores bajo bloqueo por cuenta, valida la relación entre día y ejercicios y conserva un recibo en plan_edits. El cliente solicita plan_snapshot cuando cambia la secuencia remota y aplica el plan únicamente si ha terminado de enviar las ediciones locales. Las sesiones iniciadas siguen leyendo su snapshot.

exercise_photos relaciona los 23 ejercicios del catálogo con sus imágenes WebP. Las consultas requieren autenticación. La primera descarga completa guarda la colección en la base de la cuenta. Las imágenes se leen mediante una suscripción independiente de las escrituras de series.

Los campos opcionales amrap, partner y pauses amplían las series existentes. partner identifica un ejercicio del mismo snapshot. Cada tramo de Rest-Pause conserva segundos de pausa y cantidad de trabajo con la carga base. La ausencia de estos campos conserva el significado de las series anteriores.

## Actividades y medidas de F4

Dexie v3 añade `training` a cada base de cuenta. Las versiones anteriores conservan sesiones, series, temporizadores, catálogos y escrituras pendientes. El tipo `module` usa el UUID del propietario y solo almacena la preferencia. Su ausencia equivale a desactivado. Cada sesión de escalada, entrada de recuperación y medición tiene un UUID independiente, fecha efectiva, propietario, versión, fecha de modificación y marca de borrado. Dos entradas en una fecha conservan sus identidades. Las mediciones guardan kg y cm. Los valores subjetivos ausentes y la grasa ausente se guardan como nulos.

La migración `20261130000100_training_changes.sql` crea el diario remoto `training_changes` y el RPC `write_training`. La clave (propietario, secuencia) ordena los cambios. Las restricciones únicas por operación y por entidad/versión impiden duplicar recibos. Las tablas y los feeds de gimnasio conservan su formato.

La migración aditiva `20261203000400_routine_shares.sql` incorpora `routine_shares` y `routine_imports`, cinco RPC autenticadas y la revocación al archivar. Se aplica en desarrollo con `npx --no-install supabase migration up --local`. [Modelo y límites](routine-sharing.md).
