# Hoja de ruta de GymRoutine

P0 protege acceso, integridad y registro esencial. P1 completa funciones requeridas. P2 identifica trabajo futuro opcional. Una fase se cierra con resultados reproducibles de [testing](docs/testing.md) y revisión de sus criterios. Los números de aceptación remiten al §40 de la especificación.

## F0 · Fuentes, arquitectura y planificación

Dependencia: repositorio inicial. Prioridad P0.

- [x] Inspeccionar las dos fuentes y el estado inicial de Git.
  - [x] Contrastar 23 posiciones, imágenes, variantes, unidades y calendario.
- [x] Inventariar Windows y seleccionar versiones mediante matrices y metadatos publicados.
- [x] Documentar datos, diseño, operación, decisiones, riesgos y pruebas.
  - [x] Definir fases, criterios de salida, ramas y commits.

**Aceptación documental:** las rutas solicitadas existen, las fuentes conservan sus contenidos y la entrega consiste en documentación. La validación ejecutable del stack pertenece a F1.

## F1 · MVP de gimnasio local y sincronización básica

Dependencia: F0 y encargo de implementación. Prioridad P0. §§3, 6–14, 16–18, 29–35.

- [x] F1.1 Preparar herramientas y shell en Windows.
  - [x] Validar Node/npm y peers, generar proyecto standalone estricto, incorporar Ionic, SW y manifest, fijar lockfile y scripts.
  - [x] Probar cinco destinos, navegación y modal Ionic, tokens iniciales, producción y Vitest. Configurar el workflow de CI.
  - Evidencia local del 29-11-2026: instalación limpia con pares estrictos, lint, tipos, cinco pruebas Vitest, build de producción y un E2E en Chromium. El E2E abrió y cerró el modal y recargó Perfil sin red antes de navegar a Inicio. La ejecución del workflow en GitHub queda pendiente del primer push autorizado.
- [x] F1.2 Crear esquema reproducible y acceso privado sobre Supabase local.
  - [x] Migraciones, Auth, guardas, recuperación, perfiles y preferencias. Crear cuatro cuentas de prueba.
  - [x] RLS, FK de padre/propietario y pruebas directas con dos JWT.
  - Evidencia en Windows: PostgreSQL 17.12, cuatro inicios de sesión independientes, alta pública rechazada, edición atómica con versión y prueba SQL de parentesco. Chromium verifica recuperación mediante el buzón local, navegación offline con sesión vigente y cierre de sesión en dos pestañas. El workflow incluye las pruebas del backend para su próxima ejecución remota.
- [x] F1.3 Preparar contenido y réplica por cuenta.
  - [x] Catálogo, seed idempotente, planes privados y lunes doble. Verificar tablas del PDF.
  - [x] Bootstrap, transacciones Dexie, outbox, snapshots y reanudación.
  - Evidencia local: cuatro cuentas temporales recibieron 7+7+9 posiciones con sus rangos y ocho actividades semanales. Repetir el seed conservó una edición privada. Chromium comprobó el rollback al fallar la outbox, el arranque offline, la independencia del snapshot tras cambiar el catálogo y el aislamiento al cambiar de usuario.
- [x] F1.4 Implementar registro activo e historial básico.
  - [x] Seleccionar día manual, continuar sesión, pesos decimales, reps, segundos, lado y referencia anterior explícita.
  - [x] Añadir/editar/desmarcar/eliminar series y descargas, cerrar sesión de entrenamiento y abrir detalle histórico.
  - Verificado en Windows con lint, tipos, build de producción, 10 pruebas unitarias, dos pruebas de integración y ocho pruebas en Chromium. Una recarga sin red conservó el Drop-Set de 845 kg. La actualización desde la base F1.3 preservó la sesión y su operación pendiente. Al provocar un fallo de almacenamiento, el reintento guardó exactamente una serie y una operación nueva.
- [x] F1.5 Entregar primer circuito de sincronización.
  - [x] Push idempotente, pull paginado, versiones, recibos y estados de red. Retener conflictos detectados.
  - [x] Probar modo avión, cierre, caducidad y reenvío tras perder el acuse.

Evidencia F1.5: nueve pruebas Chromium, diez unitarias, dos suites de integración, lint, tipos y build. Una segunda instalación recuperó un único entrenamiento cerrado con plancha bilateral, mancuernas y descarga. Se verificaron pérdida de acuse, respuesta de token caducado y preservación de ediciones incompatibles.

**Salida verificable:** instalación limpia y build verde. Cuatro perfiles locales aislados, 7+7+9 posiciones correctas. Una sesión con decimal, unilateral, plancha y Drop-Set sobrevive al cierre offline y aparece una sola vez en otra instalación tras reconectar. Un intento de insertar un hijo ajeno falla. §40.3–15, 22–23 en los flujos del MVP.

## F2 · Experiencia de entrenamiento y planificación

Dependencia: F1. Prioridad P1. §§5–6, 8, 10–15, 18–19, 22, 28, 32.

- [x] F2.1 Completar Inicio, calendarios semanal/mensual, secuencia y edición de rutinas existentes.
  - [x] Reasignar días, cambiar orden planificado y series, consultar plan y realizado en fecha local.
- [x] F2.2 Biblioteca técnica y fotografías.
  - [x] Extraer y optimizar 23 asociaciones, registrar procedencia o placeholder. Fichas con músculos, técnica, errores, historial y alternativas documentadas.
- [x] F2.3 Registro avanzado y descanso.
  - [x] Superserie, Rest-Pause, AMRAP, calentamiento, aproximación y fallo combinable.
  - [x] Temporizador persistido, pausa y ajustes, preferencias de sonido/vibración y alternativa visual.
- [ ] F2.4 Completar temas claro/oscuro/sistema, safe areas y accesibilidad táctil.

La implementación de F2.4 está disponible. Chromium verificó temas, activación por teclado, árbol accesible y registro con zoom al 200 %. Queda pendiente una pasada auditiva con lector de pantalla real. El bloqueo de un móvil físico y sus señales se revisarán también en F5.2.

**Salida verificable:** mover gimnasio a otro día conserva histórico y planes de los compañeros. Lunes muestra dos actividades. Las 23 fichas abren desde la sesión sin perder la entrada. Bloquear/reabrir recalcula el descanso, iniciado al acabar el Drop-Set. Con lector de pantalla, zoom y ambos temas se puede completar una serie. §40.17–18, 21.

## F3 · Estadísticas y progresión

Dependencia: F1 y convenciones/técnicas de F2. Prioridad P1. §§18, 20–21.

- [x] F3.1 Implementar funciones puras y oráculos por modalidad.
  - [x] Volumen comparable, reps, series efectivas, mejores series, récords y 1RM estimado donde proceda.
- [x] F3.2 Crear vistas globales y por ejercicio.
  - [x] Frecuencia, duración, distribución muscular, comparaciones, gráficas diferidas, filtros y estados vacíos.
- [x] F3.3 Progresión doble con RIR cuando exista.
  - [x] Considerar todas las series objetivo, descargas excluidas y escalones reales de carga. Explicar sugerencia y caída persistente.

**Salida verificable:** el ejemplo de §13 produce 34 reps y 1.350 kg. Las series de calentamiento no aumentan series efectivas. Los filtros semanal/mensual coinciden con sesiones registradas. El algoritmo explica mantener o subir carga y conserva el plan hasta elección explícita. §40.16.

Verificación de F3 en Windows: 19 pruebas unitarias, 3 de integración y 11 de extremo a extremo en Chromium. El recorrido de histórico, recarga offline, segunda instalación y cambio de cuenta también pasó en WebKit. La versión local para el iPhone conserva el origen HTTPS de F2.

## F3.5 · Rediseño integral UI/UX

Dependencia F3. Prioridad P1. Las referencias aprobadas están en [docs/design](docs/design/UI-SPECIFICATION.md).

- [x] F3.5.1 Aplicar tokens compartidos, tipografía, superficies, barra inferior y temas claro/oscuro.
- [x] F3.5.2 Rediseñar Inicio y Entrenamientos. Abrir una rutina, consultar sus ejercicios y activar la edición por separado.
- [x] F3.5.3 Rediseñar la biblioteca con búsqueda y fotografías, el calendario mensual, el plan semanal y el acceso al histórico.
- [x] F3.5.4 Adaptar filtros, indicadores y gráficas de Progreso, ajustes de Perfil y controles de sesión activa.
- [x] F3.5.5 Verificar las ocho vistas a 402 × 874, ambos temas y los anchos de 360 y 430 px en Chromium y WebKit. Comparar con los mockups y registrar los resultados de regresión.
- [ ] Verificar en un iPhone físico el teclado durante el registro de series, las áreas seguras y la navegación de la PWA instalada (prueba compartida con F5.2).

**Aceptación.** Las ocho vistas tienen evidencia visual, los controles conservan sus acciones y los tests de registro, histórico, acceso, modo offline, sincronización y estadísticas pasan. La [galería](docs/design/final/README.md) identifica las diferencias de contenido respecto al prototipo.

Verificación en Windows: lint, tipos, build de producción, 19 pruebas unitarias y 3 de integración superadas. Chromium pasó los 12 recorridos. En WebKit pasaron 11 en la ejecución conjunta y la migración F1.3 pasó al repetirla con una cuenta exclusiva, también verificada en Chromium. Se comprobaron las dimensiones de los 64 PNG de la galería.

La revisión específica de Progreso incorpora actividad con métrica seleccionable, mapa muscular, récords y detalle individual por variante. [Comparativa y escenarios de prueba](docs/design/reviews/progress/README.md).

## F4 · Escalada, recuperación y medidas

Dependencia: F2–F3. Prioridad P1. §§23–25, 28.

- [x] F4.1 Registrar escalada y esfuerzo.
  - [x] Activación por cuenta, migración incremental y sincronización entre instalaciones.
  - [x] Registrar fecha, hora, modalidad, duración, intensidad y sensaciones opcionales. Corregir y eliminar con confirmación.
  - [x] Integrar semana real, historial, filtros y actividad por fecha. Conservar la planificación del gimnasio.
- [x] F4.2 Registrar RIR/RPE y recuperación percibida.
  - [x] Conservar valoraciones por serie, borradores y descanso. Registrar sensaciones fechadas con zonas y observaciones.
  - [x] Mostrar un aviso contextual con fecha y zonas si coinciden con el entrenamiento activo. Las sensaciones son autodeclaradas.
- [x] F4.3 Completar perfil y medidas longitudinales.
  - [x] Registrar y corregir peso, altura y grasa manual. Calcular IMC por medición y respetar kg/lb.
  - [x] Mantener los tres modos de Progreso, los seis periodos y la consulta detallada del gimnasio.
  - [x] Verificar producción, migración con actividad pendiente, aislamiento, operación offline y restauración en otra instalación. Comparar interfaz móvil en ambos temas con el prototipo.

**Salida verificada.** El recorrido guarda gimnasio y escalada en la misma fecha, edita una medición, recupera el peso en libras en otra instalación, confirma el borrado de escalada y comprueba que el interruptor conserva el historial. Las pruebas de dominio verifican el IMC con alturas distintas y la deduplicación de días. PostgreSQL rechaza el acceso cruzado y las escrituras incompatibles. [Pruebas](docs/testing.md) · [Revisión visual](docs/design/reviews/f4/README.md).

## F5 · Convergencia, PWA y preparación de entrega

Dependencia: F1–F4. Prioridad P0 para integridad y seguridad, P1 para acabado. §§17, 31–37, 40.

- [x] F5.1 Resolver conflictos y recuperar instalaciones.
  - [x] Elegir sesión activa, conservar las dos versiones de gimnasio y resolver planificación, perfil y datos de F4.
  - [x] Contrastar en un tercer contexto el contenido de la copia con descarga y la eliminación en la sesión original. Verificar replay, acuse perdido y propietario.
  - [x] Probar Dexie v1/v2 con actividad y outbox y migrar PostgreSQL aislado con una sesión abierta y una operación del cliente antiguo.
- [x] F5.2 Verificar instalación y actualización segura.
  - [x] Versionado desde package.json y CHANGELOG, detección automática y manual, novedades, aplazamiento, fallo y confirmación de arranque.
  - [x] Ensayar dos builds HTTPS y rollback con pendientes. Revisar cupo, caché pública, CSP, artefactos, dependencias, tamaño inicial, dos temas y controles móviles.
  - [x] Validación física de F5.2 en iPhone y Android confirmada por el propietario el 1 de diciembre de 2026. La confirmación no detalla los resultados de cada comprobación de accesibilidad.
- [x] F5.3 Preparar la operación y la promoción.
  - [x] Documentar cuatro altas privadas, recuperación, traslado entre orígenes, preservación de UUID, respaldo previo y vuelta al build anterior.
  - [x] Configurar CI con permisos de lectura, pruebas locales de Auth/RLS, migración aislada, builds y regresión en ambos motores.
  - [x] Activación privada por invitación: correo local real, elección de contraseña, tres rutinas por invitado, aislamiento de perfiles y rechazo de enlaces caducados y reutilizados. Evidencia en `e2e/invitation.spec.ts` y la [galería](docs/design/final/README.md).
  - [x] Revisar los 25 criterios de §40 y las cuotas publicadas de Pages, Supabase, correo y Actions.

**Verificación local.** Pasaron 31 pruebas unitarias, 5 de integración con Supabase, el ensayo aislado de migración y 23 recorridos E2E en cada motor. El ensayo de actualización y rollback usa dos builds HTTPS con datos pendientes. La galería contiene 20 capturas.

**Integración en develop.** La PR #12 se integró en `368a4f2`. GitHub Actions completó correctamente la [verificación de la PR](https://github.com/EmilioSanchez99/GymRoutine/actions/runs/46700800703) y la [verificación del push](https://github.com/EmilioSanchez99/GymRoutine/actions/runs/46700783034) para `6f4aab6`.

**Producción (2 de diciembre de 2026).** El propietario confirmó el primer despliegue, la entrega de la invitación, la activación de la cuenta y la instalación en iPhone. Las once migraciones coinciden con el entorno local. Pendientes en el origen público: recuperación por correo, sincronización entre instalaciones, relanzamiento offline, actualización con sesión activa, Android y accesibilidad física. La importación selectiva se ejecutó en una transacción y se repitió sin duplicados. Se contrastó el contenido remoto. Queda la comprobación en la PWA del propietario. [Configuración y controles de producción](docs/deployment.md)

[Evidencia y matriz §40](docs/testing.md) · [Estados de actualización](docs/design/reviews/f5/README.md) · [Operación y rollback](docs/deployment.md)

**Salida verificable:** dos dispositivos convergen con la misma cantidad y contenido de series tras resolver conflictos. Se restaura el historial confirmado en un dispositivo vacío. Una actualización durante una sesión se aplaza. Pruebas físicas en ambos sistemas, RLS y regresión completa documentadas. Revisar los 25 criterios de §40, incluidos 1–2, 22–25. El despliegue requiere autorización expresa.

## Lanzamiento 1.0.0

- [x] Preparar la versión y sus notas en la rama de lanzamiento.
- [ ] Confirmar CI de la revisión final y autorizar su promoción a producción.
- [ ] Comprobar la actualización real de la PWA instalada y el historial antes y después en iPhone y Android.
- [ ] Verificar recuperación por correo, sincronización entre instalaciones y arranque offline en producción.

## Preparación de 1.1.0 · catálogo

Ampliación posterior a F5. Aplican §§9, 12, 16–18, 20, 22 y 39. La aceptación exige que una cuenta preparada reciba las nuevas fichas y conserve su sesión, histórico, unidades y operaciones pendientes. [Inventario y decisiones](docs/exercise-catalog.md)

- [x] Incorporar 108 ejercicios y conservar los 23 identificadores y las fotos de la guía.
- [x] Separar la consulta de biblioteca de la prescripción y actualizar la réplica en la sincronización existente.
- [x] Incorporar láminas de referencia a las 131 fichas con atribución y licencia por ejercicio.
## Preparación de 1.1.0 · rutinas personalizadas

El encargo de 1.1.0 amplía el alcance de la primera entrega del §39. Aplican §§9–20, 22, 29–31 y 35. El circuito de aceptación empieza creando varias rutinas offline y termina consultando las descargas de una sesión histórica desde otra instalación después de editar y archivar su plantilla. [Diseño y prueba local](docs/personal-programs.md)

- [x] Conservar los identificadores y la planificación privada original y migrar Dexie con sesión activa y cola pendiente.
- [x] Separar la definición, la selección activa y el registro realizado. Guardar y archivar múltiples rutinas por cuenta.
- [x] Crear y recuperar un borrador, configurar entrenamientos y ejercicios personales, programar la semana y guardar la rutina.
- [x] Añadir desde la biblioteca y registrar series y descargas sobre snapshots independientes de la plantilla.
- [x] Reproducir el prototipo aprobado de Mis rutinas y contrastar el recorrido móvil en Chromium y WebKit. [Comparativa y capturas](docs/design/reviews/mis-rutinas/README.md)
- [ ] Validar en un teléfono físico la actualización instalada, el cierre en segundo plano y la reconexión antes de promover la versión.

Fuera de esta candidata quedan plantillas adicionales, mejoras de superseries o calentamiento, nuevas herramientas RIR/RPE, progresión automática de cargas, enlaces compartidos, importación o exportación pública, biblioteca comunitaria, generación con IA y planificación por ciclos. Se conservan las técnicas de serie que ya formaban parte de 1.0.

## F6 · Opcional, fuera de la entrega inicial

Dependencia: F5 y decisión explícita de alcance, privacidad y presupuesto. Prioridad P2. §§26–27, 38.

- [ ] Evaluar AI Training Coach bajo flag.
  - [ ] Verificar consentimiento, proveedor desacoplado, límites y secreto en backend antes de habilitar informes.
- [ ] Evaluar adaptadores nativos de salud y wearables.
  - [ ] Validar acceso real por plataforma y justificar cualquier integración con Capacitor.

**Aceptación si se autoriza:** demostrar las capacidades escogidas en dispositivos reales, respetar consentimiento y presupuesto. Con integraciones apagadas la PWA sigue siendo plenamente utilizable. §40.25.

## Consolidación 1.1.0

El paquete identifica la versión 1.1.0. El build incorpora sus novedades de Mis rutinas y catálogo al bundle que consulta Perfil y al manifiesto de actualización. El propietario confirmó el uso móvil de Mis rutinas.

## Candidata 1.2.0 · rutinas compartidas por enlace

Esta ampliación del alcance de §39 conserva la propiedad de los datos, el registro offline y los requisitos de autorización y sincronización de §§29–31 y 35. El circuito de aceptación usa dos cuentas independientes. [Guía y criterios para probar en dos móviles](docs/routine-sharing.md).

- [x] Compartir una revisión sincronizada desde Mis rutinas, consultar los enlaces y revocarlos individualmente.
- [x] Recuperar el destino al iniciar sesión y consultar la definición y la semana antes de importar.
- [x] Crear una copia inactiva con planificación opcional, importar ejercicios personales y conservar la referencia al catálogo común.
- [x] Verificar la protección de datos, los reintentos, la edición independiente, la descarga en otra instalación y el entrenamiento offline.
- [x] Comprobar la interfaz en Chromium y WebKit, en ambos temas, y la ruta pública de entrada de Pages.
- [ ] Probar en iPhone y Android físicos la recepción desde otra aplicación y el menú nativo de compartir.
- [x] Preparar la versión 1.2.0, las novedades y el artefacto de Pages con la configuración pública del proyecto.
- [ ] Aprobar las migraciones y la promoción del frontend, y verificar las dos cuentas en producción. [Procedimiento de lanzamiento](docs/deployment.md#promoción-de-gymroutine-120).

## Corrección 1.2.1 · calendario de gimnasio

Mantenimiento posterior a F5, §§19 y 23. La aceptación exige que desactivar Escalada y recuperación oculte las actividades previstas y registradas de escalada en el calendario, su editor y el resumen semanal de Inicio. Al reactivar el módulo vuelven a estar disponibles los datos de la cuenta. La corrección solo afecta a la presentación y no requiere migraciones.

Se actualizaron las [capturas de Inicio y Calendario](docs/design/final/README.md) con cuentas temporales en Chromium y WebKit, en ambos temas.

## Corrección 1.2.2 · recomendación semanal

Mantenimiento de Inicio y planificación (§§9, 10, 19, 23). La sesión activa mantiene prioridad; después se recomienda la asignación de la fecha local o la siguiente fecha planificada. La secuencia queda como alternativa sin plan válido. Los marcadores distinguen plan y registro sin modificar datos ni migraciones.

- [ ] Verificar CI, ambos temas y motores, y el manifiesto de producción.

## Candidata 1.3.0 · avisos de descanso

Ampliación de F2.3 (§§15, 28, 32, 35). [Contrato y pruebas físicas](docs/rest-lock-screen.md). No requiere migraciones ni servicios nuevos.

- [ ] Verificar lint, tipos, tests, build y regresión de ambos motores.
- [ ] Validar avisos locales en iOS y Android físicos, permiso, navegación, cancelación y aislamiento de cuenta antes de promover.
- [ ] Evaluar Web Push para segundo plano (fuera de esta candidata).

## Candidata 1.3.1 · aviso remoto de fin de descanso

Ampliación de F2.3 (§§15, 28, 31, 32, 35). [Contrato, configuración y validación](docs/rest-web-push.md). Una migración aditiva y una Edge Function; cron privado y secretos se habilitan por entorno.

- [ ] Ejecutar CI, verificar aislamiento, pruebas remotas y entrega física en iOS/Android.
- [ ] Aprobar backend y frontend de producción y verificar cuotas, cancelación y recuperación.
