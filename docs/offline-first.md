# Entrenar sin conexión

La candidata 1.1.0 conserva rutinas, ejercicios privados y operaciones pendientes en Dexie v4. El borrador por cuenta se guarda al editar para poder recuperar incluso el último cambio tras un cierre inmediato. [Rutinas personalizadas](personal-programs.md)

El marcador `catalog-v2` confirma la instalación de la colección ampliada, también en cuentas que ya tenían `ready-v1`. Se confirma junto a los datos en Dexie. [Actualización y compatibilidad](exercise-catalog.md#persistencia-y-compatibilidad)

## Disponible desde F1.3

El primer acceso a Inicio, Entrenamientos o Calendario descarga el catálogo y el plan del usuario. Dexie escribe las cinco colecciones y el marcador de preparación en una sola transacción en IndexedDB. Su nombre incluye el UUID de la cuenta. Las siguientes aperturas leen esa base y las pestañas observan los cambios con `liveQuery`. Al salir se cierra la conexión y la réplica queda reservada a su propietario. Para recargar toda la aplicación sin conexión también debe haberse instalado el service worker de producción.

Iniciar un día crea la cabecera, los ejercicios con la prescripción y técnica vigentes, y una operación `start_session` pendiente en un único commit local. Una segunda petición en el mismo dispositivo recupera la sesión activa. Las pruebas de navegador simulan un fallo al escribir la outbox, recargan sin red y modifican el catálogo de prueba después de iniciar para verificar el snapshot. El envío a Supabase se incorpora en F1.5.

## Preparación y arranque

El primer acceso requiere red. Tras autenticar, abrir Dexie del usuario, obtener su plantilla privada, catálogo, preferencias e historial por páginas. Registrar Angular Service Worker sobre HTTPS y precargar shell, rutas necesarias para entrenar y recursos de la rutina en cachés versionadas. Mostrar «Disponible sin conexión» después de comprobar los recursos y completar el bootstrap local. Una primera visita en modo avión muestra instrucciones de conexión si el shell ya existe.

La interfaz abre la réplica local al arrancar. Si hay entrenamiento activo, Inicio ofrece continuar con sus ejercicios, borradores y hora de inicio. Un vencimiento remoto durante ese entrenamiento pausa el transporte y permite guardar en el espacio local ya autorizado. La reautenticación de esa misma identidad retoma la cola. El cierre explícito de sesión bloquea el acceso offline hasta volver a autenticar.

## Guardado y fallos

1. Al iniciar, escribir la sesión, snapshots y operaciones en una transacción. Al editar, persistir cada cambio válido y los borradores locales necesarios para reabrir la pantalla. Reutilizar valores previos requiere acción explícita.
2. Al completar una serie, persistir datos, segmentos, finalización, temporizador si aplica y outbox en el mismo commit. Si se interrumpe, se recupera el estado anterior o el nuevo completo. El reloj de descanso empieza al cerrar la última descarga.
3. Emitir confirmación visual después del commit. Ante cuota llena, transacción abortada o IndexedDB indisponible, mostrar error accionable, mantener el borrador visible y permitir reintento. Evitar indicar guardado mientras los datos solo están en memoria.
4. Estimar espacio y solicitar almacenamiento persistente donde esté disponible. El usuario o el SO pueden desalojar los datos. Recuperar de Supabase solo lo que llegó al servidor. Diferenciar «último envío confirmado» de «guardado aquí».
5. Mantener outbox y cursor tras cierre inesperado. En cambio de usuario aplicar el [ciclo de aislamiento](security.md). La caché compartida del SW contiene solo recursos estáticos autorizados para distribución pública.

## Reloj, fotos y actualización

Guardar deadline absoluto o segundos restantes al pausar. Al recuperar visibilidad recalcular desde el reloj. Ofrecer pausa, reanudación, reinicio, cancelar y ajuste ±15 s o manual. Sonido, vibración y notificación dependen del permiso y capacidad. Mostrar siempre estado visual. Una alarma en segundo plano puede retrasarse o faltar.

Precargar las fotos autorizadas de los tres días para el primer uso offline, con carga diferida de su renderizado. Si falta una imagen, identificar el placeholder y conservar técnica y texto. Para fotos privadas usar almacenamiento ligado a la cuenta y su ciclo de limpieza.

Ante nueva versión, avisar y diferir recarga durante una sesión o escritura activa. Coordinar cierre de conexiones Dexie entre pestañas antes de migrar, esperar commit y recargar el conjunto completo de assets. Una migración fallida deja intactos datos y cola y ofrece reintento con cliente compatible. Verificar arranque offline con build de producción y actualización N→N+1 con operaciones pendientes.

## Registro de gimnasio en F1.4

La versión 2 de la base Dexie de cada cuenta añade las tablas de series y descargas. Conserva la sesión activa, sus ejercicios congelados y la operación de inicio de la versión 1. El primer cambio sobre esa sesión enlaza con su operación de inicio. Cada escritura posterior persiste el cambio y su operación pendiente en una sola transacción. Un fallo de almacenamiento revierte ambas escrituras y permite reintentar el cambio.

Las cargas se guardan como gramos enteros y se presentan en kg. Cada serie conserva la convención del equipo, el lado y las repeticiones o segundos. El volumen externo suma carga por repeticiones en cada tramo y tiene en cuenta el número de mancuernas. Los ejercicios por tiempo muestran segundos. El historial utiliza el snapshot del entrenamiento y la zona horaria guardada al iniciarlo.

El temporizador de F2 pertenece al dispositivo y a la sesión. Al completar la serie entera se escribe su vencimiento en la misma transacción local que la serie y la operación de sincronización. En pausa guarda segundos restantes. Al reabrir se compara el reloj actual con el vencimiento absoluto. Una sesión descargada de otro dispositivo no dispara un descanso nuevo. Si el navegador suspende la PWA, el aviso visual se actualiza al volver a la pantalla.

## Registro complementario

Cada formulario usa un borrador privado en IndexedDB por cuenta, tipo y registro o fecha de apertura. Tras una recarga se restaura si corresponde a la misma versión. El indicador del formulario confirma cuándo el navegador ha guardado la edición. Guardar confirma la fila, encola su envío y retira el borrador en la misma transacción. El historial y los indicadores leen la base de la cuenta, también en modo avión. Desactivar el módulo guarda una preferencia y conserva las filas y borradores.
