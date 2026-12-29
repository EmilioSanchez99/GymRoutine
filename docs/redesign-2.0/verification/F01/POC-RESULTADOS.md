# Primitivas de entrenamiento · FORM Atelier

[Galería comparativa](comparacion.html) · [Pruebas automatizadas](../../../../e2e/atelier/lab.qa.ts) · [Código del laboratorio](../../../../src/app/ui/atelier/atelier-lab.ts)

Los procedimientos se ejecutaron con Playwright desde Windows sobre el target local. [Registro por motor](qa.txt). Los estados se refieren a los casos delimitados en cada fila. Las validaciones en hardware figuran por separado.

| ID | Requisito y procedimiento | Resultado observado | Estado | Evidencia y acción |
| --- | --- | --- | --- | --- |
| A1 | Abrir Técnica y cerrar por botón, Escape o Atrás | CDK dirige el foco inicial a Cerrar. Tab permanece dentro y el disparador recupera el foco. | PASS | [Diálogo](chromium-dialog-light.png). Conservar restoreFocus explícito. |
| A2 | Menú → Opciones de serie, clic fuera, Escape, cierre explícito y Atrás | Panel nativo, foco inicial en Cerrar y vuelta al botón del menú. El clic exterior deja el panel abierto. El fondo se bloquea por CSS y el panel dispone de scroll propio. | PASS | [Panel](webkit-sheet-dark.png). Probar con teclado nativo. |
| B1 | Abrir con Enter, espacio y flecha, recorrer End y Home, cerrar y seleccionar | Angular Aria emite itemSelected. El select de incremento nativo pasa de 2,5 a 0,5 kg. | PASS | [Menú](chromium-menu-dark.png). |
| C1 | Editar y ajustar peso | 57,5 + 0,5 → 58. 57.5 + 2,5 → 60. Vacío, 12x y repeticiones fraccionarias muestran error. Cero de carga se admite en la simulación. | PASS | [Error](webkit-error-light.png). La magnitud ausente sigue vacía al intentar ajustarla. |
| D1 | Confirmar, forzar fallo y reintentar | El error conserva 58. Un doble clic queda protegido por el estado saving y la serie se bloquea al confirmarse. La referencia de 57,5 queda separada de la edición. | PASS | Prueba de interacción y de viewport reducido. No se crea una sesión. |
| E1 | Minimizar, recuperar y usar Atrás | Dock con objetivo y descanso fijo de muestra. Al minimizar se oculta la acción. Recuperar y Atrás vuelven a mostrarla. | PASS | [Vista de 402](atelier-chromium-light-402.png). |
| E2 | Reducir 360 × 800 a 360 × 390 con foco activo | Tras actualizar visualViewport se vuelve a centrar el campo. La prueba exige al menos 99 % del campo visible y acción en pantalla. | PASS | [Chromium](chromium-reduced.png) y [WebKit](webkit-reduced.png). |
| F1 | Arrastrar con ratón, después mover con Enter y botones | El primer ejercicio pasa al final, vuelve al centro, conserva foco y se anuncia su posición. | PASS | Ambos motores. El asa limita el gesto a su zona. |
| F2 | Gesto táctil emulado mediante CDP | Chromium mueve el primer ejercicio al final. | PASS | Configuración de 402 × 874. |
| F3 | Gesto táctil WebKit y pulgar real | La inyección CDP solo está disponible en Chromium. Falta prueba física de interferencia con scroll. | BLOCKED | [Procedimiento móvil](VALIDACION-DISPOSITIVOS.md). |

## Comparación visual

Se comprobaron los diez mockups set, tech, target, keyboard y desktopSet en claro y oscuro. La prioridad funcional es el fixture solicitado, con 57,5 kg anteriores frente a los 60 kg que aparecen como referencia en set. Las familias latinas variables Fraunces y Manrope se cargan localmente y el test comprueba su disponibilidad. La comparación es visual y funcional, sin umbral de coincidencia píxel a píxel.

| Referencia | Elementos comparados | Diferencias observadas |
| --- | --- | --- |
| set | Título editorial, indicador 02/03, anterior y objetivo, cifras, botones laterales, acción inferior | La POC muestra una fila activa en lugar de la tira completa de series. La lista de reordenación ocupa el espacio de las opciones extendidas. |
| tech y target | Panel inferior, fondo atenuado, encabezado, cierre y campo etiquetado | Se ensayan dos opciones y un cierre textual. Menos altura y densidad que en los formularios completos del catálogo. |
| keyboard | Entrada decimal, contorno de foco y confirmación accesible | El viewport reducido prueba la geometría. El teclado dibujado en la referencia requiere validación con teclado de sistema real. |
| desktopSet | Columna centrada, acción alineada y ancho limitado | La POC concentra el contenido en una columna de 38 rem. El dock incorpora minimización y objetivo. |

La matriz captura ambos motores a 320 × 640, 360 × 800, 402 × 874, 430 × 932, 768 × 1024, 1440 × 900 y 874 × 402 por tema. Se comprueba ancho del documento y contenedor desplazable, visibilidad de la acción y fuentes. WebKit usa densidad de dispositivo 2 y Chromium 1. Comparar dimensiones CSS.
