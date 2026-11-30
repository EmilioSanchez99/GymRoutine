# Preparación de entornos y entrega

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
npx --no-install ngsw-config (Resolve-Path -LiteralPath $candidato -Relative) ngsw-config.json /
```

Solo cuando se quiera servir esta versión en la red doméstica, detener el proceso anterior de `serve.mjs` en su consola con Ctrl+C. Tras comprobar que el generador terminó correctamente y que la carpeta candidata contiene `index.html`, `ngsw.json` y `local-config.json`, intercambiar las carpetas conservando la anterior:

```powershell
Rename-Item -LiteralPath (Join-Path $wifi 'site') -NewName ('site-anterior-' + [guid]::NewGuid())
Rename-Item -LiteralPath $candidato -NewName 'site'
node .local/wifi/serve.mjs
```

Conectar el iPhone a la misma Wi-Fi y abrir en Safari **https://192.168.1.131:8443/inicio** con el certificado local ya confiado. Abrir una vez con conexión, cerrar y volver a abrir la PWA para recoger la actualización del service worker. En Perfil, activar «Escalada y recuperación». Registrar una sesión en modo avión, recuperar la conexión y comprobar en Perfil «Sincronizado · 0 pendientes». Los datos permanecen asociados al mismo origen HTTPS. Si se desea instalar, usar Compartir → Añadir a la pantalla de inicio.
