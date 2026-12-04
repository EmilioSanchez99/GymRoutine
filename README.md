# GymRoutine

La [PWA de producción](https://gymroutine.pages.dev) utiliza acceso privado por invitación. Las notas del próximo lanzamiento se preparan en [CHANGELOG.md](CHANGELOG.md) y el procedimiento de promoción está en la [guía de despliegue](docs/deployment.md).

PWA privada en español para cuatro personas que combinan gimnasio y escalada. El objetivo principal es poder registrar una serie en el gimnasio, cerrar el móvil y recuperar el entrenamiento incluso sin cobertura.

Las cinco secciones requieren una cuenta privada. Perfil permite editar nombre, objetivos y unidad de peso. El acceso, la recuperación y el guardado de perfil utilizan Supabase local.

## Desarrollo local

Con Node 24.22.3, npm 12.2.3 y Docker funcionando, ejecuta en la raíz:

```powershell
npm ci --strict-peer-deps
npm run backend:start
npx --no-install supabase migration up --local
npm run backend:prepare
npm start
```

Abre [GymRoutine local](http://localhost:4200/acceso). Las cuatro credenciales sintéticas están en `.local/test-accounts.json`, excluido de Git y del build. El aprovisionamiento puede repetirse. En «He olvidado mi contraseña» solicita un código y consúltalo en el [buzón de desarrollo](http://127.0.0.1:54324). Para detener el backend conservando el volumen usa `npx --no-install supabase stop`.

Para probar el service worker, ejecuta `npm run build` y `npm run preview`, abre [localhost:4173](http://127.0.0.1:4173) con conexión y recarga después en modo offline. La configuración pública que genera `backend:prepare` debe existir antes de compilar.

Usa `npm run lint`, `npm run typecheck` y `npm test` para las comprobaciones locales. Para la prueba de navegador instala Chromium con `npx playwright install chromium`, compila producción y ejecuta `npm run test:e2e` con el puerto 4173 libre. El test inicia su propio servidor.

| Para consultar | Documento |
|---|---|
| Alcance y rutina original | [Especificación maestra](docs/REQUIREMENTS.md) · [Guía de 12 páginas](docs/Rutina_BasicFit_Escalada_Con_Fotos.pdf) |
| Estructura, versiones y herramientas Windows | [Arquitectura](ARCHITECTURE.md) |
| Fases y criterios de salida | [Hoja de ruta](ROADMAP.md) |
| Trabajo en el repositorio | [Instrucciones para agentes](AGENTS.md) · [Contribuciones](CONTRIBUTING.md) |
| Datos e integridad | [Modelo relacional](docs/database.md) · [Offline First](docs/offline-first.md) · [Sincronización](docs/synchronization.md) |
| Interfaz y validación | [Sistema de diseño](docs/design-system.md) · [Pruebas](docs/testing.md) |
| Operación privada | [Seguridad](docs/security.md) · [Despliegue](docs/deployment.md) |
| Justificación y discrepancias | [Decisiones](docs/decisions/0001-base.md) · [Revisión de fuentes](docs/decisions/0002-fuentes.md) |

## Rutina y uso sin conexión

Tras entrar por primera vez con conexión, abre Entrenamientos. Las cuentas existentes conservan sus tres días con ejercicios, series, repeticiones o segundos por lado y descansos. Una cuenta nueva elige si activa el plan original o crea uno en **Mis rutinas**. Calendario muestra la distribución semanal, incluida la escalada suave del lunes. Al iniciar un día se guarda la sesión en este dispositivo. Puedes cerrar la PWA y utilizar «Continuar entrenamiento» en Inicio al volver.

En una sesión activa, despliega un ejercicio y pulsa «Añadir serie». Introduce la carga en kg y las repeticiones o segundos. Indica el lado si corresponde. Puedes añadir descargas, marcar el fallo y completar o desmarcar cada serie. «Usar valores anteriores» copia una referencia comparable y deja la serie pendiente de confirmación.

«Finalizar entrenamiento» permite cerrar la sesión como completada, incompleta o cancelada. Consulta los detalles en **Calendario → Historial de gimnasio**, también sin conexión. Los registros se guardan primero en este navegador. Al recuperar conexión se sincronizan con la cuenta. En Perfil puedes consultar las operaciones pendientes y pulsar «Sincronizar ahora». Para actualizar una instalación local anterior, ejecuta `npx --no-install supabase migration up --local` antes de iniciar el nuevo frontend.

La prueba de cuentas se ejecuta con `npm run test:accounts` y la del catálogo, las copias privadas y la semana con `npm run test:routines`. Estas suites y Playwright crean cuentas temporales independientes y las eliminan al terminar.

### Rutinas personalizadas de la versión 1.1.0

En **Entrenamientos → Mis rutinas** puedes crear y activar tus programas, elegir ejercicios y planificar la semana. [Guía de uso, migraciones y prueba sin conexión](docs/personal-programs.md)

### Probar la fase 2

1. En Calendario, despliega «Editar distribución semanal» y cambia el día del gimnasio. En el calendario mensual selecciona una fecha para ver su planificación y sus registros.
2. En Entrenamientos, abre el día que quieres editar. Cambia sus series o sube un ejercicio en la lista. En la biblioteca puedes buscar por nombre y consultar la ficha antes de empezar.
3. Inicia un entrenamiento y abre la ficha mientras registras una serie. Las técnicas de intensidad permiten combinar AMRAP, pareja de superserie y tramos de Rest-Pause con el tipo de serie y el fallo.
4. Completa la serie para iniciar el descanso. Pausa, añade 15 segundos y vuelve a abrir la aplicación. En Perfil puedes elegir el tema y las señales de descanso para este dispositivo.
5. Para ensayar sin red, entra primero con conexión y espera a que Perfil indique «Sincronizado». Los cambios del plan se envían al recuperar conexión. El plan semanal muestra la distribución actual; cada sesión cerrada conserva la rutina utilizada.

### Probar Progreso

Abre Progreso con tu cuenta y elige un periodo. Para ver tu histórico desde un entrenamiento, abre la ficha técnica y toca «Progreso del ejercicio». También puedes acceder desde Calendario al abrir el detalle de una sesión. Selecciona equipo y lado para comparar sesiones equivalentes. Toca un punto de una gráfica o despliega «Consultar datos» para leer sus valores. Tras preparar el dispositivo con conexión puedes repetir la consulta en modo avión. Las reglas de inclusión, récords y progresión están en [Estadísticas](docs/statistics.md).

## Actualizaciones y uso en el teléfono

En Perfil puedes consultar la versión instalada, sus novedades y buscar actualizaciones. Si hay una sesión activa, continúa registrando y actualiza al terminar. Desde el icono instalado puedes reabrir los datos preparados sin conexión. Al volver a tener red, comprueba los pendientes en Perfil. [Guía de instalación y prueba en iPhone y Android](docs/testing.md#ensayo-físico-de-aceptación-pendiente) · [Preparación de versiones](docs/deployment.md) · [Historial de cambios](CHANGELOG.md)

### Rutinas compartidas en la rama de desarrollo

En **Mis rutinas → Acciones → Compartir rutina** puedes enviar una copia por enlace, elegir si incluyes la semana y revocar el acceso. [Guía de importación y prueba con dos cuentas](docs/routine-sharing.md).
