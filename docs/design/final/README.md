# Capturas del rediseño F3.5

La revisión posterior de la pestaña Progreso tiene su propia [comparativa y galería actualizada](../reviews/progress/README.md).

Cada imagen muestra una ventana de 402 × 874 píxeles CSS. Los recorridos usan la aplicación compilada y una cuenta temporal aislada. Las métricas proceden de una serie registrada y una sesión cerrada durante la prueba. La cuenta no contiene historial personal.

| Pantalla | Referencia | Chromium | WebKit | Qué revisar |
|---|---|---|---|---|
| Inicio | [Mockup](../mockups/home.png) | [Oscuro](chromium-dark-402/home.png) · [Claro](chromium-light-402/home.png) | [Oscuro](webkit-dark-402/home.png) · [Claro](webkit-light-402/home.png) | Fecha local y objetivo según el plan. Se contabilizan las sesiones completadas. |
| Entrenamientos | [Mockup](../mockups/workouts.png) | [Oscuro](chromium-dark-402/workouts.png) · [Claro](chromium-light-402/workouts.png) | [Oscuro](webkit-dark-402/workouts.png) · [Claro](webkit-light-402/workouts.png) | Tres tarjetas numeradas con acceso al detalle e inicio rápido. |
| Detalle de rutina | [Mockup](../mockups/detail.png) | [Oscuro](chromium-dark-402/detail.png) · [Claro](chromium-light-402/detail.png) | [Oscuro](webkit-dark-402/detail.png) · [Claro](webkit-light-402/detail.png) | Fotografías reales y edición de series y orden bajo Editar. |
| Biblioteca | [Mockup](../mockups/library.png) | [Oscuro](chromium-dark-402/library.png) · [Claro](chromium-light-402/library.png) | [Oscuro](webkit-dark-402/library.png) · [Claro](webkit-light-402/library.png) | 131 fichas con miniatura y lámina ampliable. Las 23 de la rutina incluyen también su imagen original. |
| Ficha del catálogo ampliado | [Biblioteca](../mockups/library.png) | [Oscuro](chromium-dark-402/catalog.png) · [Claro](chromium-light-402/catalog.png) | [Oscuro](webkit-dark-402/catalog.png) · [Claro](webkit-light-402/catalog.png) | Press Pallof consultado sin conexión, con foco de teclado, técnica y procedencia. |
| Calendario e historial | [Mockup](../mockups/calendar.png) | [Oscuro](chromium-dark-402/calendar.png) · [Claro](chromium-light-402/calendar.png) | [Oscuro](webkit-dark-402/calendar.png) · [Claro](webkit-light-402/calendar.png) | Cuenta con escalada desactivada en 1.2.1. El mes, la semana y su editor muestran la planificación de gimnasio y los descansos. |
| Progreso | [Mockup](../mockups/progress.png) | [Oscuro](chromium-dark-402/progress.png) · [Claro](chromium-light-402/progress.png) | [Oscuro](webkit-dark-402/progress.png) · [Claro](webkit-light-402/progress.png) | Indicadores del registro temporal y gráficas con sus valores consultables. |
| Perfil | [Mockup](../mockups/profile.png) | [Oscuro](chromium-dark-402/profile.png) · [Claro](chromium-light-402/profile.png) | [Oscuro](webkit-dark-402/profile.png) · [Claro](webkit-light-402/profile.png) | Estado de sincronización del dispositivo y ajustes por grupos. |
| Entrenamiento activo | [Mockup](../mockups/active.png) | [Oscuro](chromium-dark-402/active.png) · [Claro](chromium-light-402/active.png) | [Oscuro](webkit-dark-402/active.png) · [Claro](webkit-light-402/active.png) | Serie abierta, datos de carga y confirmación accesibles, opciones avanzadas y finalización. |

La galería conserva las capturas a 402 px. Playwright sigue comprobando también 360 y 430 px y puede regenerar esas capturas. El número de ejercicios, las fotografías, las fechas, las duraciones y los estados dependen del catálogo y la sesión. La barra de estado del sistema y el aviso del prototipo pertenecen a las referencias.

## Reproducir en Windows

Con el entorno local de pruebas de Supabase en marcha, ejecutar desde la raíz. El servidor de pruebas utiliza el puerto de loopback 4173.

```powershell
$env:GYMROUTINE_SCREENSHOTS = 'docs/design/final'
npm run build
npm run test:e2e -- e2e/design.spec.ts
npm run test:e2e -- --browser=webkit e2e/design.spec.ts
Remove-Item Env:GYMROUTINE_SCREENSHOTS
```

WebKit en Windows permite revisar la maquetación. La comprobación de teclado iOS, área segura y modo instalado en hardware figura en el roadmap.

Las capturas de la gestión de versiones de Perfil se encuentran en la [galería F5](../reviews/f5/README.md).

Activación por invitación a 402 × 874: [Chromium oscuro](chromium-dark-402/invitacion.png), [Chromium claro](chromium-light-402/invitacion.png), [WebKit oscuro](webkit-dark-402/invitacion.png) y [WebKit claro](webkit-light-402/invitacion.png). El recorrido `e2e/invitation.spec.ts` también verifica 360 y 430 px en ambos temas.

El [rediseño del historial de gimnasio en Calendario](../reviews/workout-history/README.md) incluye el listado y el detalle de series y descargas.

## Rutinas personalizadas

Las capturas muestran una cuenta temporal con una rutina creada desde cero. El asistente enseña la distribución de los entrenamientos antes de guardarlos. La lista distingue la rutina activa de las demás.

| Vista a 402 × 874 | Chromium | WebKit |
|---|---|---|
| Mis rutinas | [Claro](chromium-light-402/programs.png) · [Oscuro](chromium-dark-402/programs.png) | [Claro](webkit-light-402/programs.png) · [Oscuro](webkit-dark-402/programs.png) |
| Resumen del asistente | [Claro](chromium-light-402/program-summary.png) · [Oscuro](chromium-dark-402/program-summary.png) | [Claro](webkit-light-402/program-summary.png) · [Oscuro](webkit-dark-402/program-summary.png) |

La [revisión visual completa](../reviews/mis-rutinas/README.md) compara los cinco prototipos aprobados con la aplicación e incluye trece vistas por navegador y tema.

## Compartición de rutinas por enlace

Las pantallas siguen la jerarquía, los márgenes y los controles de Mis rutinas. El recorrido abre una sesión de la vista previa y comprueba el ancho del contenido a 360, 402 y 430 px en ambos temas. Las capturas usan cuentas temporales. El campo con el enlace está enmascarado en la imagen.

| Vista a 402 × 874 | Chromium | WebKit |
|---|---|---|
| Compartir rutina y gestionar enlaces | [Claro](chromium-light-402/compartir.png) · [Oscuro](chromium-dark-402/compartir.png) | [Claro](webkit-light-402/compartir.png) · [Oscuro](webkit-dark-402/compartir.png) |
| Previsualización con semana y ejercicio personal | [Claro](chromium-light-402/previsualizar.png) · [Oscuro](chromium-dark-402/previsualizar.png) | [Claro](webkit-light-402/previsualizar.png) · [Oscuro](webkit-dark-402/previsualizar.png) |

Los estados de [acciones de la rutina](chromium-light-402/acciones-compartir.png), [retorno desde acceso](webkit-light-402/acceso-compartida.png) y [copia disponible](webkit-dark-402/copia-importada.png) se incluyen también en las cuatro carpetas de motor y tema.

Para regenerarlas, compila el frontend, conecta Supabase local, configura GYMROUTINE_SCREENSHOTS con el valor docs/design/final y ejecuta la prueba routine-sharing.spec.ts mediante test:e2e una vez con Chromium y otra con WebKit.
