# Entrenar sin conexión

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
