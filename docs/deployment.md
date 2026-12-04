# Preparación de entornos y entrega

## Promoción de GymRoutine 1.2.0

La candidata parte del merge de la PR #23 en develop. El manifiesto público consultado el 4 de diciembre de 2026 anunciaba 1.0.0. La ruta de actualización incluye a los dispositivos que pasan directamente de 1.0.0 a 1.2.0.

1. Revisar la candidata y su CI en develop. Registrar la fecha efectiva en la sección 1.2.0 del changelog el día de la publicación.
2. Antes de promover el frontend, cotejar el historial real de migraciones del proyecto Supabase de producción. Respecto a main, las dos nuevas son `20261203000400_routine_shares.sql` y `20261204000100_share_initial_routine.sql`. Aplicar las pendientes por orden, previa autorización, y confirmar que las cinco RPC de compartición están disponibles para cuentas autenticadas.
3. Promover el commit aprobado a main mediante PR. Compilar en Pages con las variables públicas de producción indicadas en esta guía. Comprobar que /ngsw.json anuncia 1.2.0 y que /r devuelve la aplicación.
4. En dos cuentas de ensayo, compartir la rutina original y una personalizada, abrir la vista previa desde el móvil, importar, revocar el enlace y entrenar sin conexión con la copia descargada. En una instalación anterior, comprobar la actualización desde Perfil y la conservación del historial y los cambios pendientes.
5. Tras aceptar el despliegue, etiquetar el commit publicado como v1.2.0. Si se necesita volver atrás, utilizar el artefacto anterior de Pages con el mismo origen y conservar las migraciones aditivas.

## Promoción de GymRoutine 1.0.0

1. Revisar la rama `release/1.0.0` y la evidencia del [ensayo HTTPS](design/reviews/release-1.0.0/README.md). En el día efectivo de publicación, añadir `Fecha de lanzamiento: AAAA-MM-DD` bajo `## 1.0.0` en CHANGELOG.md, compilar y comprobar `ngsw.json → appData`. El build toma la versión de package.json e incorpora las notas y la fecha al cliente y al manifiesto.
2. Con autorización, registrar los cambios con `git commit -m "chore(release): prepara GymRoutine 1.0.0"`, publicar la rama y abrir una PR a `develop`. Tras su CI, abrir la PR de `develop` a `main` y esperar su CI. Confirmar en Pages el disparador de producción y el aislamiento de previews antes de autorizar el merge a `main`.
3. En Cloudflare Pages, comprobar que el despliegue de producción corresponde al commit aprobado. Si el disparador está desactivado, lanzar el build de ese commit desde el proyecto. El comando, la carpeta de salida y las variables públicas de Supabase siguen la configuración de producción indicada abajo.
4. Consultar `/ngsw.json` en la URL pública. Verificar `appData.version`, fecha y notas. En una instalación con 0.1.0, abrir Perfil y buscar actualizaciones. Posponer durante una sesión, finalizarla y actualizar explícitamente. Comprobar 1.0.0 en Perfil, la sesión de autenticación, calendario, historial y sincronización. En el iPhone del propietario, confirmar que sigue visible el entrenamiento del 30/11/2026.
5. Si falla la prueba de humo, detener la promoción y seguir el procedimiento de rollback de frontend de esta guía. Tras verificar la publicación, crear el tag `v1.0.0` sobre el commit de producción y publicarlo con autorización.

## Producción desde el 2 de diciembre de 2026

El propietario confirmó el primer despliegue en [GymRoutine](https://gymroutine.pages.dev), la activación por invitación y la instalación desde Safari en iPhone. Pages usa el proyecto `gymroutine`, rama de producción `main`, preset Angular, raíz del repositorio, Node 24.22.0, `SKIP_DEPENDENCY_INSTALL=true`, comando `npm install -g npm@12.2.3 && npm ci && npm run build` y salida `dist/gymroutine/browser`. Comprobar en el panel el disparador automático efectivo y las restricciones o el backend independiente de previews antes de publicar otra rama.

Supabase Cloud opera en Irlanda con plan Free y once migraciones comprobadas. El propietario verificó la entrega por Gmail SMTP dedicado en puerto 465. Las plantillas personalizadas activas en Cloud prevalecen sobre los ejemplos locales de esta guía. Conservar su HTML al mantener Auth. Pendientes de ensayo en producción: recuperación con código, Android, arranque offline, convergencia entre dispositivos, actualización con actividad pendiente y revisión de aislamiento, cabeceras y cuotas efectivas. Los ensayos locales de F5 constan en [testing](testing.md).

## Desarrollo local previsto

Tras F1.1, desde la raíz ejecutar `npm ci` con el lockfile y versión Node fijada. Para el backend, iniciar el motor de contenedores y ejecutar la CLI local mediante `npx --no-install supabase start`. Consultar el estado local y configurar URL y clave publicable. En una base local desechable, `supabase db reset` mediante esa CLI aplica migraciones y seed desde cero y elimina datos previos. Para conservar datos, aplicar solo migraciones pendientes. La plantilla debe provisionarse una sola vez por cuenta. Ejecutar el script de desarrollo que se incorpore en F1 y probar SW con el build de producción.

Mantener ejemplo de variables sin valores reales. Separar URL y clave publicable de Supabase por entorno. Inyectar configuración pública al compilar. Claves de administración, SMTP y token de despliegue se custodian fuera del frontend. Usar Auth y buzón local de pruebas para altas y recuperación durante el desarrollo.

## Producción futura, previa autorización

1. Confirmar repositorio privado, plan gratuito, cuotas disponibles y compatibilidad PostgreSQL con desarrollo. Preparar copia restaurable antes de migrar una base con datos. Registrar versiones de esquemas, cliente y protocolo.
2. Crear el proyecto Supabase solo al autorizarse. Activar RLS y grants, ejecutar migraciones aditivas y seed revisado. Configurar Site URL y retornos de recuperación. Deshabilitar altas públicas. Crear las cuatro cuentas administrativamente o invitar por correo. Cada usuario debe establecer su contraseña por canal privado.
3. Probar entrega de recuperación a una cuenta real autorizada. El SMTP integrado restringe destinatarios. Para cuatro compañeros ajenos al equipo de Supabase se necesitará un transporte admitido con coste cero, o quedará pendiente la aceptación de recuperación por correo. No otorgar roles de administración a usuarios para sortear esa restricción. [Correo de Supabase Auth](https://supabase.com/docs/guides/auth/auth-smtp)
4. CI en GitHub Actions con permisos mínimos y lockfile. Publicación manual autorizada del build estático en Pages. Usar la salida que contenga index.html y ngsw.json, reescritura SPA para rutas, HTTPS, headers de seguridad, assets con hash inmutables y revalidación de index, manifest y ngsw.json. Separar previews del backend productivo y desactivar publicación automática por push.
5. Prueba de humo de rutas profundas, manifest, scope, iconos y SW. En Android usar menú de instalación de Chrome. En iPhone usar Safari → Compartir → Añadir a pantalla de inicio. Abrir desde el icono, preparar contenido, bloquear red y recuperar una serie. Publicar guía de instalación detallada en F5.
6. Ante fallo, detener promoción y volver al último artefacto compatible. Conservar compatibilidad del backend con el cliente anterior y la outbox antigua. Aplicar corrección hacia delante para cambios de datos. Ensayar restauración en entorno aislado antes de tocar producción.

## Presupuesto y disponibilidad

Valores consultados el 29-11-2026. En Supabase Free: 500 MB de base por proyecto, 1 GB de Storage, 5 GB de transferencia y 500.000 invocaciones Edge incluidas en el periodo aplicable. Puede haber pausa por inactividad. Conservar solo recursos necesarios, medir crecimiento de feed/recibos y volver a comprobar límites y recuperación antes del alta. La réplica remota permite cambiar de teléfono. Un borrado sincronizado también se propaga, por lo que una recuperación a una fecha anterior requiere una copia independiente. [Cuotas](https://supabase.com/docs/guides/platform/billing-on-supabase) · [Preparación de producción](https://supabase.com/docs/guides/deployment/going-into-prod)

Pages Free documenta 500 builds mensuales, uno simultáneo y timeout de 20 minutos. Comprobar también límites de archivos, tráfico aplicable y minutos/artefactos de Actions de la cuenta privada. Preferir runners Linux y artefactos de corta retención. Si se agota una cuota, detener la operación afectada y mantener trabajo local. La contratación de dominios, add-ons o ampliaciones requiere decisión del propietario. [Límites de Pages](https://developers.cloudflare.com/pages/platform/limits/) · [Facturación de Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions)

## Probar F4 en el iPhone con el servidor Wi-Fi existente

El servidor local lee `.local/wifi/site` al arrancar. El build para escritorio usa una URL de Supabase de bucle local. Para probar F4 en el móvil se necesita una copia del build preparada con la configuración HTTPS que ya utiliza el teléfono.

Desde la raíz del repositorio, con Docker Desktop activo, preparar una carpeta nueva:

```powershell
npm run backend:start
npx --no-install supabase migration up --local
npm run build
$wifi = (Resolve-Path -LiteralPath '.local/wifi').Path
$candidato = Join-Path $wifi ('build-f4-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $candidato | Out-Null
Get-ChildItem -LiteralPath 'dist/gymroutine/browser' | Copy-Item -Destination $candidato -Recurse
Copy-Item -LiteralPath (Join-Path $wifi 'site/local-config.json') -Destination $candidato -Force
$release = (Get-Content -LiteralPath (Join-Path $candidato 'ngsw.json') -Raw | ConvertFrom-Json).appData
npx --no-install ngsw-config (Resolve-Path -LiteralPath $candidato -Relative) ngsw-config.json /
if ($LASTEXITCODE -ne 0) { throw 'Error al generar el manifiesto Wi-Fi' }
$manifestPath = Join-Path $candidato 'ngsw.json'
$manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
$manifest | Add-Member -NotePropertyName appData -NotePropertyValue $release -Force
[IO.File]::WriteAllText($manifestPath, ($manifest | ConvertTo-Json -Depth 16))
```

Solo cuando se quiera servir esta versión en la red doméstica, detener el proceso anterior de `serve.mjs` en su consola con Ctrl+C. Tras comprobar que el generador terminó correctamente y que la carpeta candidata contiene `index.html`, `ngsw.json` y `local-config.json`, intercambiar las carpetas conservando la anterior:

```powershell
Rename-Item -LiteralPath (Join-Path $wifi 'site') -NewName ('site-anterior-' + [guid]::NewGuid())
Rename-Item -LiteralPath $candidato -NewName 'site'
node .local/wifi/serve.mjs
```

Conectar el iPhone a la misma Wi-Fi y abrir en Safari **https://192.168.1.131:8443/inicio** con el certificado local ya confiado. Abrir una vez con conexión, cerrar y volver a abrir la PWA para recoger la actualización del service worker. En Perfil, activar «Escalada y recuperación». Registrar una sesión en modo avión, recuperar la conexión y comprobar en Perfil «Sincronizado · 0 pendientes». Los datos permanecen asociados al mismo origen HTTPS. Si se desea instalar, usar Compartir → Añadir a la pantalla de inicio.

## Promoción, migración y recuperación

La promoción sigue feature → develop → main con revisión y CI. El build autorizado debe identificarse por commit, versión de package.json y digest del artefacto. Cada release añade su sección a CHANGELOG.md. Para una corrección compatible incrementar PATCH, para funcionalidad compatible MINOR y para cambios incompatibles MAJOR. La compilación verifica que la versión tiene novedades y las incorpora al bundle y a appData del manifiesto de actualización. Conservar el artefacto completo de las dos versiones y las migraciones aplicadas. En Pages elegir despliegue manual, salida dist/gymroutine/browser y comando npm ci seguido de npm run build. Reservar las URLs de preview para backend y cuentas de QA. Autorizar por separado publicar main.

Antes de cambiar de origen, cada propietario identifica cuáles de sus entrenamientos son personales y cuáles son de ensayo. Para cada instalación registrar versión, usuario, número de sesiones cerradas y activas, últimas fechas, mediciones, operaciones pendientes y conflictos. Terminar o sincronizar el trabajo en el origen antiguo, resolver cada conflicto y cotejar el historial confirmado en un navegador independiente. Un borrador local solo puede recuperarse en el dispositivo donde se guardó. Si quedan pendientes, conservar el origen y el dispositivo originales y suspender el traslado de esa cuenta.

Solicitar autorización para una copia privada consistente de Auth y de PostgreSQL. Custodiarla cifrada fuera de Git con acceso exclusivo del propietario. Ensayar la restauración en una instancia aislada. Conservar UUID de usuarios y entidades, recibos, orden del feed, relaciones padre/hijo y tombstones. Si no es viable preservar las identidades de Auth, exigir un mapeo explícito origen→destino y verificar todas las referencias por propietario antes de importar. Comparar por cuenta número y contenido de rutinas, sesiones, series, descargas, tiempos, escalada y medidas. Contrastar valores representativos y comprobar que otra cuenta no puede leerlos. Probar recuperación de contraseña por el canal nuevo. El corte requiere aceptación del propietario y una ventana con el origen antiguo en solo lectura. Un desacuerdo devuelve el tráfico al entorno anterior; conservar copia y registro de verificación.

Tras cambiar de dominio, iniciar sesión y preparar el nuevo dispositivo con conexión. IndexedDB, caché y certificados pertenecen al origen antiguo. No retirar el origen anterior hasta comprobar restauración y sesión offline. Si se prefiere comenzar sin históricos, registrar esa decisión explícita y el destino del respaldo.

Para volver atrás en frontend, seleccionar el artefacto anterior completo, validar compatibilidad de lectura y envío de operaciones N+1 con el backend vigente y servirlo en el mismo origen. Comprobar su manifiesto y actualizar un cliente con sesión de QA. Cotejar histórico y pendientes tras el arranque. Las migraciones PostgreSQL permanecen aplicadas. Una base Dexie con versión superior puede impedir abrir una aplicación antigua; si ocurre, publicar una corrección compatible hacia delante en vez de reducir la versión local.

### Control de costes antes de activar servicios

Supabase Free documenta 500 MB de base, 1 GB de archivos, 5 GB de salida y pausa después de una semana de inactividad. La retención de backups automáticos de pago no sustituye un ensayo propio de restauración. [Planes](https://supabase.com/pricing)

El correo integrado de Supabase restringe los destinatarios. Validar un remitente SMTP con entrega real y cuota gratuita para las cuatro cuentas antes de aceptar recuperación en producción. [SMTP de Auth](https://supabase.com/docs/guides/auth/auth-smtp)

Pages Free admite 500 builds al mes, uno simultáneo y un máximo de 20 minutos por build. Mantener una copia del artefacto anterior bajo control del proyecto, además de la retención de Pages. [Límites de Pages](https://developers.cloudflare.com/pages/platform/limits/)

Actions en repositorios privados consume la asignación del propietario. Revisar cómputo incluido, minutos equivalentes del runner Linux y almacenamiento de caché/artefactos en Billing antes de habilitarlo. Fijar un límite que bloquee consumo facturable. La disponibilidad de saldo real y la entrega de correo requieren acceso autorizado a las cuentas del propietario. [Facturación de Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions)

### Reproducir el salto y la vuelta de versión

En el PC, ejecutar `npm run build` para N y `node scripts/build.mjs .local/update-next-mobile --qa-next` para N+1. El segundo artefacto se encuentra en `.local/update-next-mobile/browser`. En el procedimiento Wi-Fi de este documento sustituir la carpeta de origen del segundo candidato por esa ruta. Preparar ambos candidatos antes del ensayo. Mantener el origen, puerto y certificado habituales y usar una cuenta de ensayo. Servir N, verificar en Perfil la versión y preparar datos. Servir N+1 y seguir los pasos físicos de [testing](testing.md). En el teléfono, «Buscar actualizaciones» debe ofrecer la versión con el sufijo de ensayo. El PC debe permanecer encendido y accesible por la red privada.

Para volver a N con clientes N todavía abiertos, reemitir el manifiesto del artefacto N con un timestamp de publicación nuevo, manteniendo appData, hashes y bundles de N. Angular puede reconocer un manifiesto idéntico como una versión ya instalada y omitir el cambio. Mantener disponibles los bundles solicitados por ventanas antiguas durante el relevo. Verificar en Perfil que el nombre de la versión vuelve al original; comparar fechas, series y cola en el mismo teléfono.

En el entorno de build de Pages configurar GYMROUTINE_SUPABASE_URL con el origen HTTPS exacto y GYMROUTINE_SUPABASE_PUBLISHABLE_KEY con la clave publicable del proyecto aprobado. Usar valores distintos para preview. El build local sin estas variables conserva su configuración local. Con las variables presentes, el build escribe la configuración pública en la salida, regenera los hashes del Service Worker y deriva las cabeceras CSP de ese mismo origen. Revisar el dominio y la versión de appData antes de cualquier promoción.

### Alta privada y recuperación de acceso

En Supabase Auth, mantener el registro público desactivado y configurar Site URL con el origen HTTPS aprobado, sin barra final. En las plantillas de correo, copiar [Invite user](../supabase/templates/invite.html) y [Recovery](../supabase/templates/recovery.html) en sus plantillas respectivas. Configurar y probar el remitente SMTP. En Auth → Users, elegir **Invite user** e introducir el correo de la persona. Las invitaciones se envían desde administración.

El destinatario abre **Activar mi cuenta**, elige una contraseña de al menos 12 caracteres y entra con el mismo correo. Abrir el enlace no consume la invitación. La confirmación del formulario la canjea una vez. Si se recarga la pantalla antes de confirmar, volver a abrir el correo original. Si el enlace ha caducado o se interrumpió el guardado después del canje, usar «Recuperar acceso» con el correo invitado. Conservar la identidad existente para mantener sus registros. Para instalar en iPhone, abrir el origen en Safari y usar Compartir → Añadir a la pantalla de inicio. En Android, usar Instalar aplicación en el menú de Chrome. Abrir desde el icono y preparar la cuenta con conexión antes de entrenar sin red.

El administrador da de alta cada usuario en Auth con su correo real y comprueba que obtiene exactamente un perfil, una configuración de preferencias y una copia de la rutina de tres días. Un segundo aprovisionamiento debe conservar las ediciones de esa cuenta. Mantener el alta pública desactivada. Un cambio en la lista de pruebas del PC no modifica la contraseña de un usuario existente en Auth.

La pantalla de recuperación solicita un código. En el proyecto autorizado configurar la plantilla de recuperación de Supabase para entregar el código de un solo uso mediante `{{ .Token }}` y probar la entrega con el SMTP elegido. En Acceso, abrir recuperación, escribir el correo, recibir el código, introducirlo con la contraseña nueva y volver a iniciar sesión con la misma identidad. Verificar que se conserva su histórico y que un código reutilizado o vencido no cambia la contraseña. Si el mensaje no llega, revisar destinatario autorizado, caducidad, spam y logs de entrega del servidor con el administrador. No solicitar al usuario que comparta contraseñas ni códigos.

Si al arrancar aparece «GymRoutine tarda en abrir», recuperar conexión con el origen habitual y usar «Reintentar». Si queda trabajo pendiente, conservar esa instalación y comprobar cuenta, conectividad y estado en Perfil antes de migrar o reinstalar. Los avisos de conflictos permiten elegir la versión que se desea conservar.
