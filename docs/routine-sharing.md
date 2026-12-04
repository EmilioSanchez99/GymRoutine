# Compartir una rutina por enlace

En **Entrenamientos → Mis rutinas**, abre las acciones de una rutina guardada. Pulsa **Compartir rutina**. El enlace se prepara automáticamente en el menú, listo para copiar o enviar. Si marcas **Incluir planificación semanal**, se prepara la versión con semana. **Gestionar enlaces** permite revocar los anteriores. Puedes enviarlo con el menú del teléfono o copiarlo. El destinatario necesita una cuenta privada de GymRoutine. Las altas siguen el proceso de invitación del administrador.

La vista previa muestra sesiones, prescripciones y fichas personales. Comprueba los textos de nombre, descripción y técnica antes de compartir. Los enlaces siguen activos hasta que su propietario los revoca o archiva la rutina. Cada enlace conserva la revisión que compartiste. Generarlo de nuevo para esa revisión y esa opción de semana recupera el mismo enlace activo. Para sustituirlo, revoca el anterior y genera otro.

**Añadir a mis rutinas** guarda una copia inactiva. El receptor puede incluir la semana en esa copia. Su calendario actual continúa asociado a su rutina activa. Si después quiere cambiarlo, puede usar **Activar rutina** en Mis rutinas. Al abrir de nuevo el mismo enlace, GymRoutine permite abrir la copia o confirmar expresamente la creación de otra.

## Modelo y sincronización

La migración `20261203000400_routine_shares.sql` añade enlaces privados y recibos de importación en PostgreSQL. Las RPC crean el snapshot desde la última revisión sincronizada del propietario. El formato 1 admite hasta 40 sesiones, 100 ejercicios por sesión, 140 asignaciones y 256 KiB por snapshot. Se comprueba también el tamaño del programa de origen. Los textos compartidos tienen un límite de 8.000 caracteres.

El servidor construye la copia en una transacción. Conserva los identificadores del catálogo común y asigna otros nuevos a los ejercicios personales, la rutina, sus sesiones, sus entradas y su semana. Un ejercicio personal usado varias veces se copia una vez por importación. Las referencias semanales se reconstruyen con las sesiones nuevas. El recibo conserva enlace, receptor, solicitud y nueva rutina. La versión de origen queda en el enlace. La serialización de operaciones del receptor evita duplicados concurrentes. La revocación y la importación se ordenan con un bloqueo de la fila del enlace.

El diario privado `routine_changes` distribuye la copia a Dexie y a otros dispositivos del receptor. La pantalla distingue el guardado en la cuenta de la disponibilidad en este dispositivo. El enlace necesita red para crearse, previsualizarse o importarse. Una copia descargada utiliza el registro de entrenamientos y la sincronización habituales.

## Acceso y privacidad

La URL usa el origen de la instalación y la ruta `/r`. El token va después de `#`, por lo que la petición del documento a Pages solo contiene la ruta. El cliente envía el token a Supabase al consultar la RPC. La tabla carece de permisos de lectura para las sesiones de aplicación y tiene RLS habilitada. Solo una cuenta autenticada con el token puede previsualizar. El listado y la revocación se limitan al propietario. La ruta de retorno al iniciar sesión se reconstruye a partir de un token hexadecimal validado, conservado en la pestaña que abrió el enlace.

La lista de campos permitidos incluye descripciones y técnica personal, series, repeticiones, segundos, descansos, lateralidad, RIR, descargas y semana opcional. Se excluyen pesos objetivo, notas personales, histórico, cargas realizadas, perfil, correo y datos corporales. El plan original se comparte directamente desde su menú. Antes de su primera revisión, la migración `20261204000100_share_initial_routine.sql` lee la copia privada de la guía de esa cuenta. Las copias existentes conservan independencia tras una edición, revocación o archivo.

## Prueba con dos móviles

1. Prepara un entorno HTTPS de ensayo con la migración aplicada y dos cuentas distintas. Entra en cada móvil con su propia cuenta. Para probar el retorno tras el acceso, deja cerrada la sesión del segundo móvil.
2. En el móvil A crea una rutina personalizada que incluya un ejercicio del catálogo, un ejercicio personal y una sesión planificada. Espera la sincronización. En Mis rutinas, genera un enlace con planificación y envíalo al móvil B.
3. En B abre el enlace desde el mensaje. Inicia sesión en esa pestaña. Revisa las sesiones y la semana. Importa la copia, espera a que aparezca **Abrir mi rutina** y ábrela. Comprueba que la rutina que tenías activa sigue seleccionada.
4. Activa el modo avión en B, recarga Mis rutinas, edita la copia e inicia un entrenamiento. Recupera la conexión y comprueba la sincronización en Perfil. En otra instalación de B verifica la edición y el registro.
5. Con el enlace aún activo, vuelve a abrirlo en B. Comprueba que localiza la copia existente. Crea otra solo mediante confirmación. Repite con la semana desmarcada.
6. Cambia la original en A y revisa la vista previa anterior. Revoca el enlace. Comprueba que B ya no puede abrir una vista previa nueva ni importar, y que puede seguir entrenando con sus copias. Genera un enlace nuevo y comprueba que abre la revisión actual.

En un navegador distinto o en una PWA con almacenamiento separado, inicia sesión en ese contexto. Si activas una cuenta nueva en otra pestaña, vuelve a la pestaña del enlace o ábrelo de nuevo. El sistema operativo decide dónde abrir un enlace recibido.

## Resultados de verificación local

Lint, tipos y build de producción superados. Vitest completó 42 pruebas. Las suites de Supabase local completaron una prueba de cuentas y seis de rutinas y sincronización. La migración sobre una base anterior conservó la sesión activa y la operación pendiente se aplicó una sola vez.

La regresión completa pasó en Chromium y WebKit, con 31 recorridos en cada motor. El recorrido específico se repitió sobre el build final en ambos motores con pérdida del acuse de importación, reintento, entrenamiento offline y consulta desde otra instalación. El ensayo HTTPS verificó Perfil y la actualización de 1.0.0 a 1.1.0. La ruta pública de Pages /r devolvió el mismo documento HTML que la raíz, con HTTP 200.

La recepción del enlace y el menú nativo en iPhone y Android físicos siguen pendientes. [Galería móvil](design/final/README.md) · [Perfil y actualización](design/reviews/release-1.1.0/README.md).
