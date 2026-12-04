# Sincronización por cuenta

La candidata 1.1.0 sincroniza las definiciones de ejercicios y rutinas antes de las sesiones que las usan. El guardado de una rutina y su activación se confirman juntos. [Revisiones, recibos y conflictos](personal-programs.md)

El coordinador actualiza la copia compartida del catálogo después de procesar los registros privados. Cada cuenta mantiene el marcador en su propia base Dexie. [Actualización del catálogo](exercise-catalog.md#persistencia-y-compatibilidad)

## Contrato

Cada edición crea un UUID de operación y una mutación por entidad o por conjunto indivisible (p. ej., finalización con sus tramos). El mensaje incluye versión de protocolo, ID de entidad, versión base confirmada, cambios y dependencias. El servidor obtiene el propietario del JWT. Una operación enviada conserva su identidad y contenido en todos los reintentos.

1. Al abrir, recuperar foco/conexión o pulsar «Sincronizar», elegir un único trabajador por cuenta (lease Dexie con caducidad). Cancelar al cambiar identidad. La red real se comprueba por resultado, incluso si el navegador informa conexión.
2. Drenar la cola por dependencias y orden local. Crear padres antes que hijos. Las ediciones encadenadas de una fila se materializan con la versión confirmada de su predecesora antes del primer envío. Bloquear solo descendientes si falla una operación.
3. Una llamada SQL transaccional autentica, bloquea el contador del propietario, comprueba recibo por op_id, valida FK, permisos y versión. Aplica todos los cambios, aumenta versiones y escribe cambios ordenados y recibo antes del commit. Repetir la misma operación devuelve el resultado original, reutilizar ID con contenido diferente se rechaza. Todos los escritores, también seeds privados, siguen el protocolo.
4. Acusar en una transacción Dexie: guardar versión y sombra, preservar ediciones posteriores, completar la operación. Un corte entre commit remoto y acuse local causa reenvío seguro.
5. Descargar páginas con secuencia mayor que cursor, orden ascendente y límite superior capturado del contador confirmado al comenzar. El bloqueo por cuenta establece orden de commit y evita huecos causados por transacciones concurrentes. Aplicar filas/tombstones y cursor en un único commit local. Ante fila con cambios propios, actualizar sombra y reconciliar antes de tocar la versión visible.
6. Un dispositivo nuevo reconstruye por el mismo flujo desde cero. Con cuatro usuarios se propone conservar feed y recibos inicialmente y vigilar cuota. Cualquier compactación futura necesita snapshot consistente, marcador mínimo y rebootstrap que preserve outbox y conflictos.

## Decisiones en concurrencia

| Caso | Resultado observable |
|---|---|
| Series o descargas distintas creadas offline | Conservar ambas por UUID. Desempatar posición por UUID. |
| Ediciones de campos distintos | Comparar base, local y remoto. Combinar si siguen siendo válidos los invariantes del conjunto. Presentar campos dependientes, como peso y unidad, como una unidad lógica. |
| Mismo campo con valores distintos, edición frente a borrado, hijo nuevo de padre eliminado | Conservar propuesta local y versión remota, bloquear esa rama y presentar elección al propietario. Resolver con nueva operación contra versión actual. |
| Otra sesión activa iniciada en segundo dispositivo | Preservar ambas sesiones y sus series. Mostrar la elección de cuál continuar y permitir cerrar la otra como incompleta. |
| Descarga repetida, eco de escritura o versión antigua | Comparar versión/ID y aplicar una vez. Tombstone evita resucitar datos. |
| Finalización concurrente con edición | Validar agregado y dependencias al finalizar. Revisar cambios incompatibles, conservar series en conflicto hasta decisión. |

Con 401, renovar sesión una vez y pedir acceso si caducó. Con 403, pausar y diagnosticar propiedad. Con conflicto de versión, descargar y reconciliar. Para timeout, 429 y errores temporales, reintentar con espera exponencial, variación aleatoria, tope y Retry-After cuando exista. Un error permanente de validación conserva el payload para corrección local. Evitar bucles sin progreso.

## Operación

Mostrar «Guardado en el dispositivo», «Pendiente de sincronizar», «Sincronizando», «Sincronizado» y «Error de sincronización». Perfil muestra número pendiente, última confirmación y reintento manual. Para diagnosticar, verificar identidad, conectividad, código de error, dependencias y cursor. No vaciar IndexedDB para corregir errores. Usar identificadores técnicos y contadores sin payload, token ni medidas personales.

## Circuito de entrenamientos de F1.5

El RPC push_workout usa el JWT y serializa las escrituras por propietario. El UUID de la operación anterior actúa como versión de la sesión. El feed conserva el recibo y las mutaciones de cada agregado. El cliente lee páginas de 40 hasta la secuencia capturada y confirma en Dexie cada operación junto con su cursor. Una respuesta perdida se recupera leyendo el mismo recibo.

El coordinador utiliza Web Locks por cuenta. Se activa con foco, reconexión, revisión periódica y reintento desde Perfil. Al cerrar sesión cancela la transferencia. Una operación incompatible mantiene la propuesta local en la cola y la remota en metadatos de conflicto. Perfil ofrece las opciones descritas a continuación.

Las ediciones de planificación de F2 usan una cola propia por cuenta y recibos por UUID. Se compara el valor anterior del día, del número de series o de las dos posiciones intercambiadas. Un conflicto conserva la edición en el dispositivo y señala el estado en Perfil. La recuperación del plan remoto se hace con una lectura consistente de filas y secuencia en plan_snapshot. El histórico de entrenamientos continúa usando su feed independiente.

## F4

El mismo coordinador y bloqueo por cuenta ejecutan el envío de las operaciones de F4 y la lectura paginada de su diario. El RPC deriva el propietario del JWT, valida el contenido, serializa la escritura y comprueba versión y recibo. Un reintento tras perder la respuesta devuelve la secuencia original. Cada página se aplica junto a su cursor, sin reemplazar filas con cambios pendientes. Una versión incompatible conserva la propuesta y muestra «Conflicto pendiente». La resolución interactiva se realiza en Perfil. La baja de una sesión viaja como versión con marca de borrado. Los borradores permanecen en el dispositivo.

## Elección de versiones en Perfil

| Conflicto | Efecto de la elección |
| --- | --- |
| Dos dispositivos inician gimnasio sin conexión | Cada sesión conserva su UUID y su propia cadena de operaciones. Entrenamientos ofrece un selector para continuar o finalizar cada una. |
| Ediciones de series distintas en una sesión abierta | Cuando las dos operaciones parten de la misma base y ninguna cierra la sesión, se enlaza la primera operación local a la nueva cabecera remota y se aplican ambas. |
| Misma serie, eliminación con descargas locales o cierre concurrente | Se conserva el borrador local hasta una elección explícita. «Conservar ambas sesiones» copia sesiones, snapshots, series y descargas con nuevos identificadores y reproduce el diario remoto sobre la sesión original. La eliminación sigue vigente en su serie original. Aceptar el servidor descarta únicamente la propuesta local en conflicto. |
| Horario, series objetivo u orden de ejercicios | El servidor comprueba los valores esperados. Perfil permite aceptar el plan remoto o presentar una nueva operación con la versión observada. Un nuevo cambio concurrente vuelve a requerir revisión. |
| Escalada, recuperación, medidas y activación del módulo | Se comparan versiones del registro. La propuesta se conserva separada del cambio remoto hasta la elección. La baja viaja en el diario. |
| Nombre, objetivos y unidad | El RPC de cuenta usa una versión común. Si cambia, Perfil muestra las dos propuestas. Los campos que la persona no editó toman el valor remoto. Guardar este formulario requiere conexión. Tema, sonido y vibración son ajustes de cada instalación. |

Para restaurar un dispositivo, entrar en la misma cuenta con conexión, esperar la preparación y abrir Perfil. En caso de conflicto, resolver en la instalación que aún conserva la propuesta. Verificar número de sesiones, fechas, ejercicios y descargas por contenido. Una cola pendiente en un teléfono solo está respaldada en ese teléfono hasta recibir confirmación.

La importación por enlace requiere conexión y confirma en PostgreSQL la plantilla, sus ejercicios personales y el recibo en una sola transacción. El pull habitual descarga las revisiones en orden a Dexie. La rutina aparece disponible offline después de su descarga. [Estados y prueba con dos móviles](routine-sharing.md).
