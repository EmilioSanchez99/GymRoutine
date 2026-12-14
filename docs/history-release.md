# Historial · 1.4.0

El cambio afecta a las sesiones de gimnasio, no a las plantillas. El cierre cancelado deja de aparecer en el historial descrito en §18. Se conserva la función de guardar un entrenamiento incompleto. La base es develop de 1.3.0, sin etiqueta de esa versión en el remoto.

## Antes de aplicar

Verificar una copia recuperable de Supabase y ejecutar la consulta siguiente. Revisar el número de sesiones, operaciones y altas de series. La migración solo limpia cierres cancelados inequívocos. Para inspección privada, consultar los identificadores de eligible sin exportarlos.

    with eligible as (select owner,session_id from public.workout_feed group by owner,session_id having count(*) filter(where operation->>'kind'='finish_session')=1 and count(*) filter(where operation->>'kind'='start_session')=1 and max(seq)=max(seq) filter(where operation->>'kind'='finish_session' and operation#>>'{payload,session,status}'='cancelled' and operation#>>'{payload,session,id}'=session_id::text and operation#>>'{payload,session,userId}'=owner::text)) select count(distinct (owner,session_id)) sessions,count(*) receipts,count(*) filter(where operation->>'kind'='add_set') sets from public.workout_feed join eligible using(owner,session_id);

## Despliegue

Coordinar la actualización de clientes y la migración 20261214173844. Los clientes anteriores detendrán la lectura ante el protocolo 2. Actualizar la PWA sin borrar IndexedDB. Conservar los cambios pendientes. Verificar el manifiesto ngsw.json, repetir la consulta y comprobar que devuelve cero. Probar con dos cuentas de ensayo y dos dispositivos, incluyendo recarga offline y reconexión.

Al cancelar o borrar, la transacción local limpia sesión, ejercicios de la sesión, series, descargas y temporizador. Solo la cola de envío conserva temporalmente datos aún sin confirmar. El marcador erase: se conserva al cerrar la PWA. La RPC distingue cuentas mediante auth.uid() y comparte el bloqueo por propietario con push_workout. Cada borrado genera un cierre final y sustituye los contenidos de los recibos de esa sesión por marcadores. Las secuencias se conservan. Un marcador confirmado invalida incluso ediciones antiguas y conflictos pendientes de esa sesión. Las estadísticas se calculan sobre los registros restantes.

## Recuperación

Antes de confirmar la transacción, revertirla si el recuento difiere del previsto. Tras confirmar, conservar el lector del protocolo 2 y aplicar correcciones hacia delante. Volver a 1.3.0 puede bloquear la sincronización. Una eliminación no se puede deshacer desde la app. Para recuperación excepcional, restaurar la copia en un entorno aislado, identificar las sesiones afectadas y revisar la reconciliación de recibos y cursores sin sobrescribir otros entrenamientos.
