# Historial de gimnasio en Calendario

| Vista a 402 × 874 | Chromium | WebKit |
|---|---|---|
| Antes del cambio | [Sesión abierta](antes/chromium-dark-402-abierto.png) | |
| Listado cerrado | [Oscuro](chromium-dark-402-plegado.png) | [Claro](webkit-light-402-plegado.png) |
| Series y descargas | [Oscuro](chromium-dark-402-abierto.png) · [Claro](chromium-light-402-abierto.png) | [Oscuro](webkit-dark-402-abierto.png) · [Claro](webkit-light-402-abierto.png) |

Las capturas usan una cuenta temporal de QA, un historial de 16 sesiones y una réplica local sin conexión. El escenario comprueba el ancho del contenido a 360, 402 y 430 px en ambos temas. La foto procede del catálogo preparado en el dispositivo. Para regenerarlas, compilar y ejecutar en PowerShell:

~~~powershell
$env:GYM_HISTORY_REVIEW = 'docs/design/reviews/workout-history'
npm run test:e2e -- workout-history.spec.ts --workers=1
npm run test:e2e -- workout-history.spec.ts --workers=1 --browser=webkit
~~~
