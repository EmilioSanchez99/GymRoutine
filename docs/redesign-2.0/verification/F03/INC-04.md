# INC-04 · Reordenación con foco estable

En el control sin instrumentar fallaron cuatro de diez ejecuciones. La traza posterior reproduce cinco fallos en ocho recorridos. Al arrastrar Jalón al pecho hasta el final y pulsar Intro en Subir, el frame podía ejecutarse antes de reconciliar el DOM. El navegador terminaba con BODY activo aunque la fila estaba en su posición y existía el anuncio.

ExerciseOrder conserva cada fila por ID y bloquea movimientos fuera de rango. afterNextRender devuelve el foco al mismo disparador conectado si sigue activo o el documento ha perdido el foco. Respeta un cambio de foco deliberado. Se conserva la alternativa de botones, con aria-disabled en extremos.

El caso original mantiene sus aserciones y añade una segunda comprobación tras renderizado, orden completo y anuncio. Un worker, sin retries, contexto nuevo en cada ejecución. Chromium 158.0.8127.108 y WebKit 27.2 dieron 20/20 cada uno, sin omisiones. Véanse focus40.log.txt, focus-build.txt.txt, control.log.txt y trace1.log.txt. Las pruebas adicionales cubren posiciones límite, ambos sentidos, dos arrastres y nombres repetidos. El gesto CDP es exclusivo de Chromium. El arrastre en móvil físico sigue pendiente.

En PowerShell, tras construir gymroutine:atelier, definir $env:FOCUS_RUNS=20 y ejecutar node node_modules/playwright/cli.js test -c playwright.atelier.config.ts --grep "arrastre con ratón" --workers=1 --retries=0 --max-failures=1. La ejecución registrada usó el mismo proyecto con preview gestionado en 4186 para evitar un conflicto con el servidor previo. Las pruebas de producto usan 4173.
