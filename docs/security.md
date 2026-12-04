# Acceso y aislamiento

## Implementado en F1.2

El alta administrativa crea perfil y preferencias dentro de la transacción de Auth. La FK compuesta entre preferencias y perfil valida la propiedad. La API permite leer las filas propias y guardar nombre, objetivos y unidad mediante una RPC con versión esperada. Una versión antigua o un valor inválido cancela el cambio completo. Las cuatro cuentas son sintéticas. El generador conserva las contraseñas exclusivamente en un archivo local de desarrollo. El navegador recibe la URL local y la clave pública.

La CLI solicita una red Docker con enlace a loopback. En el PC de desarrollo, Docker Desktop anunció también interfaces externas. Se aplicó la regla entrante de Firewall de Windows `GymRoutine-Supabase-local-only` para bloquear TCP 54321, 54322 y 54324 en interfaces de red. En otro equipo, comprobar las publicaciones efectivas antes de usar la pila en una red compartida. [Desarrollo local de Supabase](https://supabase.com/docs/guides/local-development)

La recuperación usa un código del correo y un cliente efímero. El cierre de sesión se propaga entre pestañas. La edición de perfil en esta fase requiere conexión y conserva el formulario visible si falla el guardado. La cola local de escrituras y el manejo de una sesión de entrenamiento caducada pertenecen a los siguientes incrementos.

Supabase Auth con contraseña, persistencia, recuperación y altas administrativas para cuatro cuentas. Desactivar registro público y probarlo desde el cliente HTTP. Permitir únicamente URLs de retorno del entorno. El guard de Angular controla navegación. Cada petición privada exige identidad y autorización del servidor.

| Superficie | Control | Verificación |
|---|---|---|
| Filas propias | RLS habilitada en tablas privadas. SELECT/DELETE con USING por auth.uid(), INSERT con WITH CHECK, UPDATE con ambos. Mantener user_id inmutable. | A puede operar sobre sus datos. Como B y anónimo, lectura vacía o denegada y cero mutaciones. |
| Hijos y cambios | FK compuesta propietario/padre y verificación de propiedad hasta la sesión. Incluir segmentos, miembros de superserie, feed y recibos. | Intentar adjuntar una serie propia a sesión de otro usuario y cambiar padre o propietario. |
| Escrituras | Denegar DML directo que eluda versionado. RPC autenticada con lista cerrada de entidades/campos. Si requiere SECURITY DEFINER, usar rol dedicado sin BYPASSRLS, distinto del propietario, search_path fijo, nombres cualificados y grants mínimos. Revocar EXECUTE de PUBLIC/anon. | Probar tanto API de tablas como RPC con JWT reales y validar estado final como propietario. |
| Catálogo | Lectura de plantilla compartida solo según distribución autorizada. Administración separada. Cada persona edita su copia. | Editar un plan y verificar los otros tres. |
| Frontend | Solo URL y clave publicable. Usar renderización escapada de Angular, CSP restringida a orígenes necesarios, HTTPS, CORS y redirects por entorno. | Inspeccionar bundle, logs, cachés y cabeceras. CORS no concede permisos de datos. |

## Ciclo local de cuenta

Abrir la base de la identidad autenticada y vincular sus leases y suscripciones al mismo identificador. Al salir, detener sync, invalidar respuestas en vuelo, vaciar Signals, cerrar la base y limpiar navegación, sesión del SDK y vistas retenidas por Ionic. En otra pestaña propagar el bloqueo. Si quedan pendientes, informar y preservar la réplica bloqueada hasta que vuelva la misma persona. Tras logout offline, impedir reapertura automática con credenciales locales antiguas y gestionar revocación remota cuando sea posible. Nunca mostrar datos de A ni en el botón Atrás tras entrar como B.

La separación por cuenta evita exposición a través de la aplicación. IndexedDB sigue siendo accesible para alguien con control del mismo perfil del navegador o mediante XSS. Para un terminal compartido utilizar perfiles de sistema/navegador separados si se necesita esa barrera. La revocación remota se hace efectiva cuando el dispositivo vuelve a comunicarse.

Guardar solo los datos necesarios. Mantener tokens en el mecanismo de sesión del SDK, fuera de outbox, URLs persistidas y logs. Las claves administrativas y SMTP pertenecen al entorno servidor. Las futuras funciones con IA requerirían consentimiento específico, flag apagado por defecto, límites y secreto servidor. Excluir respuestas privadas de Cache Storage global. Revisar permisos de imágenes antes de incluirlas en assets públicos. [RLS de Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security)

## Datos de F4

La política de lectura de `training_changes` limita las filas al propietario autenticado. Las escrituras pasan por `write_training`, con ruta de búsqueda fija, comprobación del propietario, campos permitidos, modalidad, rangos y versiones. Los clientes autenticados carecen de permisos de escritura directa y los anónimos carecen de acceso. Las capturas de revisión utilizan cuentas efímeras. La desactivación del módulo es una preferencia de interfaz. La protección entre cuentas se aplica independientemente de esa preferencia.

## Verificación del artefacto de entrega

El build compara cada recurso con su hash de ngsw.json, busca claves privadas PEM, credenciales SMTP, claves secretas de Supabase y JWT administrativos, y comprueba la ausencia de grupos de caché de datos. El control identifica formatos conocidos. El responsable de la promoción también revisa la configuración pública y los archivos incluidos. Los secretos de servicio permanecen fuera del build.

El archivo _headers generado para Pages limita scripts al origen y al hash del inicializador CSS emitido por Angular. La directiva connect-src se deriva del origen del backend configurado. Se permiten estilos inline para Angular/Ionic. Se bloquean objetos y marcos externos, se desactiva el envío del referente y se revalidan los recursos. Ante un cambio de backend, regenerar el artefacto completo antes de publicarlo.

Los enlaces de rutinas combinan dos UUID aleatorios. Se exige sesión para resolverlos. Las tablas de enlaces y recibos tienen RLS y permisos de tabla revocados a los clientes. Las funciones definen un search_path vacío y derivan el propietario de auth.uid(). Los tokens permiten el acceso a la definición compartida y deben tratarse como privados. [Privacidad del snapshot](routine-sharing.md).
