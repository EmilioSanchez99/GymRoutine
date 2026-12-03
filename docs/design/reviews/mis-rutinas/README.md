# Mis rutinas · revisión visual

La [referencia aprobada](../../gymroutine-ui-reference.html) incluye cinco prototipos interactivos. La [comparativa visual](comparativa.webp) los presenta junto a las capturas del mismo flujo en GymRoutine. La aplicación conserva su cabecera, su navegación inferior y los colores de cada tema.

| Pantalla a 402 × 874 | Chromium | WebKit |
|---|---|---|
| Acceso desde Entrenamientos | [Claro](../../final/chromium-light-402/program-access.png) · [Oscuro](../../final/chromium-dark-402/program-access.png) | [Claro](../../final/webkit-light-402/program-access.png) · [Oscuro](../../final/webkit-dark-402/program-access.png) |
| Mis rutinas | [Claro](../../final/chromium-light-402/programs.png) · [Oscuro](../../final/chromium-dark-402/programs.png) | [Claro](../../final/webkit-light-402/programs.png) · [Oscuro](../../final/webkit-dark-402/programs.png) |
| Recuperación del borrador | [Claro](../../final/chromium-light-402/program-draft.png) · [Oscuro](../../final/chromium-dark-402/program-draft.png) | [Claro](../../final/webkit-light-402/program-draft.png) · [Oscuro](../../final/webkit-dark-402/program-draft.png) |
| Información general | [Claro](../../final/chromium-light-402/program-general.png) · [Oscuro](../../final/chromium-dark-402/program-general.png) | [Claro](../../final/webkit-light-402/program-general.png) · [Oscuro](../../final/webkit-dark-402/program-general.png) |
| Entrenamientos | [Claro](../../final/chromium-light-402/program-days.png) · [Oscuro](../../final/chromium-dark-402/program-days.png) | [Claro](../../final/webkit-light-402/program-days.png) · [Oscuro](../../final/webkit-dark-402/program-days.png) |
| Vista general de ejercicios | [Claro](../../final/chromium-light-402/program-overview.png) · [Oscuro](../../final/chromium-dark-402/program-overview.png) | [Claro](../../final/webkit-light-402/program-overview.png) · [Oscuro](../../final/webkit-dark-402/program-overview.png) |
| Entrenamiento desplegado | [Claro](../../final/chromium-light-402/program-exercises.png) · [Oscuro](../../final/chromium-dark-402/program-exercises.png) | [Claro](../../final/webkit-light-402/program-exercises.png) · [Oscuro](../../final/webkit-dark-402/program-exercises.png) |
| Selector del catálogo | [Claro](../../final/chromium-light-402/program-picker.png) · [Oscuro](../../final/chromium-dark-402/program-picker.png) | [Claro](../../final/webkit-light-402/program-picker.png) · [Oscuro](../../final/webkit-dark-402/program-picker.png) |
| Ficha técnica | [Claro](../../final/chromium-light-402/program-detail.png) · [Oscuro](../../final/chromium-dark-402/program-detail.png) | [Claro](../../final/webkit-light-402/program-detail.png) · [Oscuro](../../final/webkit-dark-402/program-detail.png) |
| Objetivos y descargas | [Claro](../../final/chromium-light-402/program-target.png) · [Oscuro](../../final/chromium-dark-402/program-target.png) | [Claro](../../final/webkit-light-402/program-target.png) · [Oscuro](../../final/webkit-dark-402/program-target.png) |
| Planificación semanal | [Claro](../../final/chromium-light-402/program-week.png) · [Oscuro](../../final/chromium-dark-402/program-week.png) | [Claro](../../final/webkit-light-402/program-week.png) · [Oscuro](../../final/webkit-dark-402/program-week.png) |
| Resumen | [Claro](../../final/chromium-light-402/program-summary.png) · [Oscuro](../../final/chromium-dark-402/program-summary.png) | [Claro](../../final/webkit-light-402/program-summary.png) · [Oscuro](../../final/webkit-dark-402/program-summary.png) |
| Activación y guardado | [Claro](../../final/chromium-light-402/program-summary-save.png) · [Oscuro](../../final/chromium-dark-402/program-summary-save.png) | [Claro](../../final/webkit-light-402/program-summary-save.png) · [Oscuro](../../final/webkit-dark-402/program-summary-save.png) |

## Recorrido comprobado

Una cuenta temporal crea dos entrenamientos, recupera el borrador después de recargar sin conexión, consulta la lámina del press Pallof y añade un ejercicio privado con descarga. La semana asigna ambos entrenamientos al lunes y repite uno el miércoles. El resumen cuenta dos entrenamientos distintos y el plan muestra tres asignaciones semanales. Después del guardado, el recorrido comprueba el historial de la sesión en otra instalación.

En la primera revisión se ajustaron el ancho de los botones del selector, la legibilidad del acceso en oscuro y la alternativa a una miniatura sin descargar. La ficha de técnica comparte la presentación del catálogo. La segunda revisión comprobó la navegación por pasos, el editor de un único día y el resumen con las acciones de guardado encima de la barra inferior.

La prueba comprueba el ancho del contenido en las vistas rediseñadas a 320, 360, 375, 390, 402, 430, 480 y 1024 px. Las capturas corresponden a navegadores de escritorio con ventana móvil. El teclado virtual y las áreas seguras de un iPhone o Android físicos siguen pendientes de comprobación.

Para regenerar las capturas, compila la aplicación y ejecuta el recorrido con cuentas locales. El script de pruebas crea y elimina sus cuentas temporales.

```powershell
$env:GYMROUTINE_SCREENSHOTS = 'docs/design/final'
npm run build
npm run test:e2e -- --browser=chromium --workers=1 --timeout=150000 e2e/programs.spec.ts
npm run test:e2e -- --browser=webkit --workers=1 --timeout=150000 e2e/programs.spec.ts
Remove-Item Env:GYMROUTINE_SCREENSHOTS
```

Pasaron las 34 pruebas unitarias, ESLint, TypeScript y la compilación. En Chromium pasaron 29 de los 30 recorridos en la ejecución completa. La prueba de invitación pasó al actualizarla para activar la rutina desde su menú contextual. En WebKit pasaron los cuatro recorridos de catálogo, incorporación directa, conflicto entre dispositivos y gestión completa offline.

En la verificación previa al push, las suites completas pasaron en una ejecución por navegador (30/30 en Chromium y 30/30 en WebKit). También pasaron las 34 pruebas unitarias, las seis pruebas de integración con Supabase, la migración aislada con una operación pendiente, ESLint, TypeScript y la compilación. Queda pendiente la validación en teléfonos físicos.
