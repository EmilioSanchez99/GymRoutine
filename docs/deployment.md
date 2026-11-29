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
