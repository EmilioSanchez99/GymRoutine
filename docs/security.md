# Acceso y aislamiento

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
