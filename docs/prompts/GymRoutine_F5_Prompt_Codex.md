# GymRoutine — F5: Convergencia, PWA y preparación de entrega

## 1. Objetivo y alcance

Continúa el desarrollo de GymRoutine conforme al ROADMAP.md actualizado. F4 figura como terminada; comprueba el estado real antes de avanzar. Implementa F5.1, F5.2 y F5.3, en ese orden, manteniendo el diseño aprobado de F3.5 y el prototipo de F4. La prioridad es la integridad de los datos, la seguridad, la estabilidad offline y las actualizaciones seguras de la PWA.

La aplicación está destinada inicialmente a cuatro usuarios privados. No se publicará en tiendas. El objetivo sigue siendo una infraestructura de 0 €/mes dentro de los límites gratuitos. No implementes F6, no añadas funciones sociales ni otras ampliaciones de alcance. La publicación efectiva en producción queda fuera de esta autorización: prepara y documenta el despliegue, pero no lo ejecutes.

Lee AGENTS.md, ROADMAP.md, docs/REQUIREMENTS.md (o su ubicación real), ARCHITECTURE.md, docs/testing.md, la documentación de seguridad, datos, sincronización y despliegue, y las referencias de diseño. Respeta las convenciones existentes. Si hay discrepancias, documenta las relevantes sin cambiar silenciosamente los requisitos.

## 2. Git y comprobaciones iniciales

Antes de modificar código:

- Inspecciona `git status --short --branch`, ramas, remotos y cambios pendientes.
- Comprueba que F4 se ha integrado en develop. Si falta, informa y no fusiones automáticamente.
- Si el árbol está limpio (o solo hay este documento nuevo, que puedes preservar sin arrastrar otros cambios), actualiza develop desde origin mediante avance rápido exclusivamente: `git switch develop`, `git fetch origin`, `git merge --ff-only origin/develop` o un procedimiento equivalente de fast-forward. Comprueba que develop coincide con la base remota esperada; si hay divergencia o cambios ajenos, detente antes de alterar ramas.
- Crea `feature/phase-5` desde esa versión de develop con `git switch -c feature/phase-5`. Si existe, inspecciona su base y contenido, no la recrees ni la resetees.
- Trabaja exclusivamente en feature/phase-5. No hagas commits automáticos, push, merges de integración a develop/main ni cambios destructivos. La actualización fast-forward inicial de develop sí está autorizada.
- Ejecuta las comprobaciones de referencia disponibles: lint, tipado, unitarios, integración, E2E y build de producción. Registra fallos preexistentes y corrige los que bloqueen F5 sin introducir regresiones.

## 3. F5.1 — Resolución de conflictos y recuperación multidispositivo

Revisa y completa el circuito actual de IndexedDB/Dexie, outbox, recibos idempotentes, versiones, push/pull paginado, snapshots, RLS y sincronización de todas las entidades de F1–F4. Reutiliza el código existente en lugar de reemplazarlo sin necesidad.

Verifica y corrige:

- Edición concurrente del mismo registro desde dos instalaciones de la misma cuenta.
- Borrado frente a inserción de un registro hijo (series, segmentos u otros), con política explícita y sin resurrecciones accidentales.
- Reenvíos tras pérdida de acuse, duplicados, eco de cambios propios, respuestas fuera de orden y reintentos interrumpidos.
- Dos sesiones activas en dispositivos distintos: conservar ambos trabajos, resolver conforme a reglas documentadas y nunca descartar silenciosamente series.
- Cambios en rutinas, planificación, preferencias, sesiones de gimnasio, series avanzadas, Drop-Sets, escalada, recuperación y medidas corporales.
- Pérdida y recuperación de red, sesión caducada, cierre y relanzamiento, reautenticación de la misma cuenta.
- Aislamiento local y remoto de usuarios, cambio de cuenta y protección de operaciones pendientes. No permitir que otro usuario vea o sincronice datos de una cuenta ajena.
- Restauración de un dispositivo vacío desde el servidor, con verificación de cantidad y contenido de registros, no solo recuentos.
- Migraciones de N a N+1 de Dexie y PostgreSQL con sesión activa y outbox pendiente. No usar reinicios destructivos, borrado de IndexedDB ni pérdida de operaciones para solucionar errores.

Define políticas de conflicto explícitas por entidad. Fusiona automáticamente solo cambios inequívocamente compatibles; cuando no sea posible, conserva ambas versiones o los cambios pendientes y ofrece una resolución comprensible, sin exponer payloads internos ni datos de otros usuarios. Garantiza que resolver y reintentar sea idempotente. Documenta el comportamiento de borrados, tombstones, snapshots y dependencias de hijos.

Reutiliza y mejora el estado de sincronización existente en Perfil: sincronizado, guardado local, pendientes, error, conflicto y sincronización manual. No indiques «Sincronizado» mientras haya cambios sin confirmar. No prometas recuperación en la nube de datos que nunca se hayan sincronizado.

Aceptación: dos instalaciones convergen en contenido y cantidad tras resolver conflictos, una instalación vacía recupera el historial confirmado y una migración conserva actividad y outbox. Añade pruebas reproducibles con cuentas de prueba y servidor local, nunca contra datos personales de producción.

## 4. F5.2 — Instalación, actualización segura y calidad de la PWA

### 4.1 Sistema real de actualizaciones

Implementa un servicio de actualización sobre el mecanismo de Service Worker existente (Angular SwUpdate si es compatible con la versión instalada). Comprueba las APIs reales de esa versión y reutiliza su configuración. No generes una simulación ni inventes una versión disponible.

- Detecta nuevas versiones cuando el Service Worker las tenga preparadas y gestiona eventos de error, instalación fallida y versión no recuperable conforme a la API disponible.
- Comprueba actualizaciones al iniciar, al recuperar el foco/conexión y manualmente desde Perfil, con deduplicación y frecuencia razonable. No dependas de un proceso en segundo plano que iOS no garantiza.
- Distingue versión instalada, versión preparada, comprobación en curso, sin actualización y error. Maneja navegador no compatible, SW deshabilitado y modo de desarrollo sin bloquear el arranque.
- No anuncies una actualización lista antes de que sus recursos estén instalados. Nunca fuerces la recarga ni uses activación de una versión que pueda mezclar bundles incompatibles. Prefiere el mecanismo de recarga coherente recomendado por Angular para una versión ya preparada.
- Coordina pestañas/ventanas de la misma cuenta/origen cuando sea viable. No provoques una recarga global ni interrumpas otra sesión activa.
- Evita bucles de recarga. Si falla la actualización, conserva la versión utilizable si es posible, explica el fallo y permite reintentar. No borres almacenamiento local, cachés indiscriminadamente, tokens ni historial como solución automática.

### 4.2 Protección del entrenamiento activo

Si existe un entrenamiento activo, una operación de guardado local en curso o una migración que no debe interrumpirse, aplaza la recarga. El aviso debe ser no intrusivo. Conserva cronómetro, series, borradores y outbox. Después de finalizar/guardar la sesión, vuelve a ofrecer la actualización; no recargues de forma inesperada.

Antes de actualizar, confirma el guardado durable de los cambios pendientes. Si es posible, sincronízalos, pero no hagas depender el uso normal offline de una respuesta de red. Solo permite actualizar con outbox pendiente si se ha verificado que la migración preserva los datos y la operación; ante incertidumbre, aplaza y explica el motivo. No pierdas cambios por cerrar, actualizar, cambiar de cuenta o interrumpir una migración.

### 4.3 Interfaz de actualizaciones: referencia visual obligatoria

Mantén la estética GymRoutine aprobada. Fondo #101215, superficies #191C21 y #252A30, acento #B9F65D, texto #F5F5F5 y secundario #A1A1AA, siempre mediante los tokens actuales y con equivalente claro. Márgenes 16–20 px, tarjetas de 16–20 px de radio, iconos consistentes, botones táctiles y jerarquía clara. Evita banners de aspecto administrativo y saturación de verde.

Diseña los siguientes estados reutilizando componentes existentes:

**A. Nueva versión disponible**: tarjeta/modal/bottom sheet limpio con icono de actualización sobre fondo verde tenue, etiqueta de versión, título «Nueva versión disponible», lista corta de novedades reales, texto sobre conservación de registros (sin garantizar lo que no se ha verificado), CTA verde «Actualizar ahora» y acción secundaria «Más tarde». Posponer no elimina la actualización: sigue visible en Perfil. No vuelvas a mostrar el modal continuamente en la misma sesión.

**B. Entrenamiento activo**: aviso compacto «Actualización pendiente», «Podrás actualizar al finalizar tu entrenamiento», acción «Continuar entrenamiento». No muestres una modal que bloquee el registro. Si el usuario abre el detalle de la actualización, explica por qué está aplazada y evita permitir la recarga mientras no sea segura.

**C. Actualización correcta**: feedback discreto «¡Estás al día!», versión real instalada y acceso a novedades. Mostrarlo solo cuando se confirme que la nueva versión está arrancada, no al pulsar el botón.

**D. Error/estado offline**: explicación corta, acción de reintento cuando proceda y alternativa para seguir utilizando la app sin perder registros.

**E. Perfil → Acerca de / Actualizaciones**: versión instalada real, estado de actualización, botón «Buscar actualizaciones», «Novedades de la versión» y, si está disponible, fecha del build. No añadir una sexta pestaña inferior. Reutiliza el diseño de ajustes ya existente.

Ejemplo visual (contenido de demostración, no hardcodear en producción):

```text
┌─────────────────────────────────────┐
│ [↻]                          v1.1.0 │
│ Nueva versión disponible            │
│ GymRoutine sigue mejorando.         │
│                                     │
│ ¿Qué hay de nuevo?                  │
│ ✓ Mejoras en las gráficas            │
│ ✓ Mayor estabilidad sin conexión    │
│ ✓ Correcciones de errores            │
│                                     │
│ [Escudo] Tus registros se conservan │
│                                     │
│       [ Actualizar ahora ]          │
│              Más tarde              │
└─────────────────────────────────────┘
```

### 4.4 Versionado y novedades

Establece una fuente de verdad para la versión del build, alineada con package.json y el proceso de releases. Genera metadatos de build/release reproducibles sin exponer secretos ni depender de una consulta externa para abrir la app. Si empleas un manifiesto de release o appData del SW, vincúlalo a la versión realmente instalada/preparada y evita metadatos desactualizados por caché. Añade CHANGELOG.md con novedades en español, basadas en cambios reales. Documenta SemVer y la promoción de versiones. No publiques tags ni incrementes a una versión final v1.0.0 sin aprobación; los ejemplos v1.1.0 son únicamente visuales.

### 4.5 Auditoría PWA, rendimiento y seguridad

- Verifica manifest, iconos, standalone, safe areas, rutas profundas, HTTPS, caché de assets y fotos, y arranque offline tras primera configuración válida.
- Investiga y previene pantallas de splash bloqueadas: manejo visible de fallos de inicialización y posibilidad segura de reintentar. No ocultes fallos de Auth/IndexedDB mediante pantallas de carga infinitas.
- Revisa CSP, exposición de secretos, RLS de todas las entidades, protección de registros hijos, dependencias, cuotas de almacenamiento y comportamiento ante errores. Las claves públicas del cliente Supabase no son secretos, pero jamás incluyas service_role, claves privadas, certificados privados ni credenciales de producción en Git o frontend.
- Optimiza únicamente problemas medidos: carga inicial, lazy loading, gráficas, imágenes, consultas e historiales largos. Evita reescrituras innecesarias.
- Conserva el acceso HTTPS local por Wi-Fi actual. No regeneres certificados válidos ni cambies el origen local sin justificación.

### 4.6 Pruebas automatizadas y físicas

Prueba en builds reales de producción servidos por HTTPS con Service Worker habilitado, no solo con npm start/servidor dev. Genera dos builds compatibles N y N+1, sirve el segundo sin cambiar de origen y verifica detección, posposición, activación, recarga, versión correcta, conservación del historial, sesión activa y outbox. Incluye actualización fallida, offline, dos ventanas, cambio de cuenta, reapertura y migración. Prueba Chromium y WebKit, y captura los estados de actualización en modo claro/oscuro a 402 × 874 y otros anchos relevantes. Guarda las evidencias en docs/design/reviews/f5/.

Prepara una checklist manual para Safari en iPhone físico y Chrome en Android físico: instalación, standalone, teclado decimal, safe areas, temporizador bloqueado, relanzamiento offline, actualización entre builds, sincronización y accesibilidad mediante VoiceOver/TalkBack. Incluye las verificaciones pendientes F2.4 y F3.5. No marques una prueba física como completada usando emulación WebKit/Chromium. Indica límites reales de alarmas, vibración y notificaciones en iOS. No bloquees el resto del trabajo técnico por falta de un teléfono: deja los pasos pendientes con instrucciones y criterios de aceptación.

## 5. F5.3 — Operación, CI y preparación de producción

Prepara un procedimiento reproducible sin realizar el despliegue externo.

- Revisa GitHub Actions existente: instalación reproducible con lockfile, lint, tipado, unitarios, integración, RLS, E2E y build de producción. Comprueba los permisos, aislamiento de secretos y ausencia de despliegues automáticos prematuros. No asumas que el workflow pasó en GitHub si solo fue probado localmente.
- Documenta estrategia feature → develop → main. Producción solo desde una versión aprobada de main (o mecanismo explícito equivalente), con controles de CI y autorización. Previews/desarrollo separados de datos de producción.
- Prepara Cloudflare Pages: comando de build, carpeta de salida real, SPA fallback, HTTPS, cabeceras compatibles, caché y despliegue de versiones. No crear proyectos ni conectar cuentas sin permiso.
- Prepara Supabase Cloud: migraciones reproducibles, seed inicial idempotente, RLS, configuración Auth y URLs de recuperación, registro público deshabilitado, alta de cuatro usuarios y correo de autenticación. Verifica los límites vigentes de los planes gratuitos en documentación oficial antes de usar servicios y distingue configuración real de pasos pendientes. No contratar servicios de pago.
- Documenta el traslado de datos si se quiere conservar el historial local actual: el nuevo dominio HTTPS tendrá otro IndexedDB y otra caché; el backend Supabase local no se convierte automáticamente en Supabase Cloud. Identifica qué datos existen, si son pruebas o reales, cómo preservar usuarios/propiedad, snapshots y registros sincronizados y pendientes. Diseña un respaldo y una migración explícita, comprobable, autorizada y segura. No migres ni borres datos reales durante F5 sin aprobación. Si se empieza desde cero, debe ser una decisión del propietario.
- Documenta instalación Android/iPhone, operación habitual, recuperación de contraseñas, restauración de dispositivo, diagnóstico de sincronización, recuperación de fallos de arranque y actualizaciones.
- Prepara y ensaya rollback de frontend en un entorno seguro, incluyendo compatibilidad del esquema con builds N y N+1. Un rollback de frontend no revierte automáticamente las migraciones de datos; evita down migrations destructivas. Documenta backup y restauración según capacidades del plan elegido.
- Revisa límites y costes reales de Cloudflare, Supabase, correo y GitHub Actions; documenta riesgos de suspensión/inactividad y cualquier requisito manual.

## 6. Auditoría final y criterios de entrega

Revisa los 25 criterios de aceptación del §40 y toda la regresión F1–F4. Prioriza integridad, privacidad y funcionamiento offline. No cambies algoritmos estadísticos ni convenciones de carga por motivos estéticos. Si detectas un error real, añade una prueba y corrígelo de forma justificada; no alteres silenciosamente registros históricos.

Ejecuta lint, tipado, unitarios, integración, RLS, E2E Chromium/WebKit y build. Documenta comandos, resultados, fallos y verificaciones manuales pendientes en docs/testing.md y ROADMAP.md. Actualiza documentación de arquitectura, sincronización, seguridad, instalación, despliegue, actualizaciones y CHANGELOG según corresponda.

Completa F5.1, F5.2 y F5.3 en orden. Trabaja autónomamente en decisiones menores; detente ante riesgo real de pérdida de datos, divergencia Git, cambios arquitectónicos importantes o acciones externas que requieran credenciales/autorización. No empieces F6. No marques tareas sin evidencia. Si quedan pruebas físicas o credenciales pendientes, identifica la fase como técnicamente preparada pero no completamente cerrada.

## 7. Informe final

Entrega:

- Rama y commit base utilizados; estado de Git y archivos modificados.
- Estado de cada tarea F5.1–F5.3, resultados y criterios pendientes.
- Políticas de conflicto y recuperación, migraciones y evidencias.
- Capturas de estados de actualización y pasos exactos para probar dos builds en iPhone y Android sin borrar datos.
- Resultados de pruebas y auditoría de seguridad/rendimiento.
- Checklist física específica, incluyendo pendientes F2.4 y F3.5.
- Procedimiento de lanzamiento autorizado por separado, con preparación de Cloudflare/Supabase y plan de conservación de registros existentes.
- Bloqueos, limitaciones, costes, decisiones y siguientes pasos.

Comienza inspeccionando Git y el estado del proyecto. No realices commits automáticos, pushes, merges de integración ni despliegues externos. La única operación de integración autorizada aquí es el fast-forward inicial de develop para crear la nueva rama.
