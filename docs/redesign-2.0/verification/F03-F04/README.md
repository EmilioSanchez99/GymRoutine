# GymRoutine 2.0 · Revisión del bloque B

Recomiendo aceptar técnicamente F03 con la excepción acordada y F04 con los pendientes físicos e incidencias registrados. El bloque queda para decisión independiente. No autoriza publicación. Rama local redesign/2.0-f03-f04-atelier-shell. HEAD y redesign/2.0 en c64bf87a7b39c29dacef741e3e930a4e9bb8157e. main y develop en 712fb2adcb097e6ca08e82c565c968b3d296f247. Sin integración, commits, envío, despliegue ni F05. Producción 1.4.0 fuera del ensayo. PR 33 cerrada sin merge según el estado de partida. Sin nuevas consultas remotas en la reanudación.

## F03 y control de paso

Ver ../F03/README.md, CATALOGO.md e INC-04.md. Las veinte familias y sus límites se ilustran también en catalogo.html. El fallo heredado de doble envío motivó una ampliación expresamente autorizada del editor. La protección se activa antes del trabajo asíncrono y se libera tras el fallo. No cambia persistencia. El control de foco de reordenación fallaba antes de restaurar tras el renderizado. Resultado de C3 de 20/20 consecutivas por motor, con anuncio y orden comprobados.

La excepción previa por build idéntico caducó. Única excepción posterior del propietario para main-WC2AHA3K.js, Acceso FAIL 340 ms frente a 338,8 y control 338. Inicio 92 ms, confirmación 32,9 ms y JS 195.809 B. C3 congelado antes de F04, SHA-256 del diff FD4A0E4E7840558428DBEBCFB334D19BA2C8BA078DED27B265D93FBA1F8BCE2B. Ver la limitación retrospectiva del contador de caché en ../F04/README.md. upgrade5 verificó adicionalmente la preparación real de los 36 recursos de ese build al actualizar.

## F04 y regresión

Consultar ../F04/README.md para decisiones, comparación, presupuestos y aperturas sin red. C4 SHA-256 del diff 0B81F666A3B2DB0935A623D11372CF1D24116D7CA0EB269CF58E2696B29549A1. C5 añade el informe y fija la revisión. El inventario files.sha256 del ZIP identifica cada archivo modificado o nuevo. resume.txt contiene la huella del diff completo. audit4 identifica los artefactos y entradas. Los avisos LF a CRLF de Git indican conversión al checkout. Se comprobaron los blobs reconstruidos con índice temporal y las copias por bytes.

| Caso | Ejecución y resultado | Evidencia en F04 salvo indicación |
|---|---|---|
| Compilación y contratos | npm run lint, npm run typecheck, npm test 63/63, build con scripts/build.mjs y ng run gymroutine:atelier correctos | shell-*, shell.log, block-build, audit4 |
| T01, T13, T17 | Playwright de cuentas, invitaciones, compartir, pestañas, caducidad, conflictos, separación y retorno. PASS en ambos motores | block-chromium, block-webkit, resumen-chromium, flow8. Backend sin cambios en F03/accounts-qa, routines-qa, upgrade y catalog |
| T03 y T07 | double.qa.ts 1/1 por motor. Doble inicio y confirmación, una operación de 4 a 5, fallo de cuota, reversión y reintento de 6 a 7. Suite register y offline-routine | block-double-*, block-*, resumen-chromium |
| T08 y T21 | session.qa.ts, shell, update y pruebas de actualización real. PASS preparado. Se conservan IDs, valores, cola y contexto. La primera descarga parcial falla | flow6 y flow7 solo shell, flow8 ambos, upgrade5, offline4, block-pwa, block-deep |
| T23 y T24 | Playwright Atelier 21 PASS, una omisión WebKit por CDP táctil exclusivo de Chromium. 20/20 adicionales en cada motor, sin retries. axe, zoom, foco y temas | block-lab, block-focus, flow8, routes4e, reflow4, F03/foundations |
| T25 | verified-prepared.cjs y f04-metrics.cjs. PASS 96 ms, 92 ms, 32,3 ms y 196.788 B sin excepción | verified-perf1 a 4, hot4, f04-metrics |

De los 33 casos de producto por motor, shell pasó por separado. WebKit pasó los 32 restantes en una tanda. En Chromium se conservan los 27 válidos del primer recorrido. Tres expectativas de color seguían en la paleta antigua, el doble HTTPS perdía el directorio fonts y register cerraba el ejercicio que ahora permanece expandido. Se actualizaron los contratos de prueba y se exige explícitamente el ejercicio abierto. Los cinco se ejecutaron con cuentas nuevas. Cuatro pasaron y el compilador del quinto agotó memoria. Se incluye el extracto sin el volcado del proceso. Solo ese caso se repitió con NG_BUILD_MAX_WORKERS=1 y GOMAXPROCS=2 y pasó. Los intentos sin backend disponible no ejecutaron aserciones. Resultado consolidado 33/33 por motor más double y session independientes. El chequeo adicional aislado de TypeScript de estos dos scripts carece de @types/node en la instalación. El typecheck del proyecto y la ejecución Playwright sí pasaron. No se añadieron dependencias.

Las tandas shell-perf y fast-perf son de builds intermedios, con otra estrategia de arranque. No acreditan el final. f04-diag0 y diag8 conservan la falsa señal de preparación. Solo verified-perf usa el inventario final de caché y el build actual. La regresión de Perfil con registro diferido motivó descartarlo. Se conservaron los intentos originales en los puntos externos. Ver check5b para las 218 entradas verificadas tras recuperar memoria.

## Límites y decisión

INC-01 continúa abierta para descarga parcial, INC-02 requiere decisión sobre series vacías, INC-03 tiene corregido el doble Auth de rutas sin dar por cerrados otros consumidores, INC-04 resuelta en automatización, INC-05 sigue abierta para el laboratorio sin SW. No hay Web Push. El recorrido preparado no garantiza fotos nunca descargadas. Pendientes revisión visual humana y validación física según iPhone-16-Pro.md. No aceptar una publicación con esos controles pendientes.

## Reversión y propuesta de revisión

Ensayar en copia separada y comprobar primero la aplicabilidad inversa del delta F04. Retirarlo para volver a C3, incluidas rutas de capas y shell. Después retirar el diff F03 si se necesita la base, teniendo en cuenta que reaparecerían los defectos de foco y doble confirmación. Preservar el origen, IndexedDB, preferencias y colas. Revalidar builds, guardas, A/B, reapertura offline y pendientes antes de cualquier cambio de versión.

Mensajes propuestos «F03 · Incorporar FORM Atelier y proteger foco y confirmación» y «F04 · Integrar navegación y reanudación de sesión». PR propuesta hacia redesign/2.0 con secciones F03 para biblioteca, INC-04 y editor, F04 para navegación y actualización, y validación para regresión, excepción y riesgos. No se ha creado.
