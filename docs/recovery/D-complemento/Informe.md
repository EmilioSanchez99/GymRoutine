# GymRoutine 2.0 · Complemento de revisión F07 y F08
23 de diciembre de 2026

**Recomiendo aceptar técnicamente el bloque D y dejar el cierre formal pendiente de autorización.** T19 pasa con la estrategia de reversión independiente. T25 conserva el FAIL con excepción aceptada. La matriz queda en 20 PASS, 1 FAIL con excepción y 4 BLOCKED físicos. La recomendación no autoriza publicación.

## Resultados de T19

| Prueba dirigida | Chromium | WebKit |
|---|---:|---:|
| C9 → D → R en instalaciones nuevas consecutivas | 3/3 | 3/3 |
| D → R directamente | 1/1 | 1/1 |
| R → U al final del tercer recorrido | 1/1 | 1/1 |
| Transiciones con estado idéntico y bundle comprobado offline | 8/8 | 8/8 |
| Reconexión, acuse y segunda instalación | 4/4 | 4/4 |

Ocho ejecuciones aisladas. La actualización posterior forma parte de la tercera de cada motor. R es la copia de reversión C9, con main-3K64E3MP.js. U usa los recursos exactos de D con main-JOP775UI.js e identidad de actualización propia. Se comprobó el script cargado al arrancar, al recibir la novedad con el cliente anterior aún activo y después de abrir una nueva página sin red. La respuesta procedía del service worker y se exigió ver la sesión activa. Los eventos y los hashes observados constan en evidencia/T19.jsonl.

Cada caso comenzó con una cuenta sintética distinta y dos contextos independientes. Se sincronizó una sesión cerrada antes de borrarla localmente. Con una sesión activa se compararon íntegramente el propietario, identificadores, instantáneas, dos series, una descarga, borrador de 11.250 g, reloj con vencimiento, marcador de borrado y operaciones con sus dependencias antes y después de cada transición. Bajo R se hicieron dos escrituras offline mediante la API de datos de C9 y se reabrió la aplicación. La sincronización del banco usó la función synchronize contra Supabase local. En cada caso las 11 operaciones se confirmaron una vez, la cola quedó vacía y la segunda instalación reprodujo las series, las descargas y los snapshots. Tras repetir la sincronización siguió ausente la sesión eliminada. Se retiraron las ocho cuentas. La prueba usa la aplicación servida para los arranques y auxiliares para sembrar, escribir, comparar y sincronizar datos. No acredita uso físico.

## Diagnóstico y límites

El FAIL de C9 → D → manifiesto C9 original en WebKit permanece en el informe base. El worker reconoce aquella identidad como conocida antes de preparar una actualización. La copia fija R elimina esa ambigüedad en las rutas verificadas. Véanse ADR.md, Procedimiento.md y evidencia/worker.txt.

Se conservan los intentos de preparación 1 a 6. Se ajustó la compilación del auxiliar de IndexedDB a ES2016 por cierre prematuro de transacción, se aseguró la preparación del índice de arranque y se alineó el cálculo de identidad con byteAt del worker. El intento 6 había recibido VERSION_READY pero el comparador del banco esperaba otro hash por la codificación de acentos. Esto es distinto del rechazo histórico de C9. Las ocho ejecuciones finales se hicieron seguidas con el mismo script y artefactos, sin descartar resultados de esa serie.

## Integridad y alcance

- Rama redesign/2.0-f07-f08-plan-diario. HEAD eed5b4ea674ab42b20536da018927e1b3c35a764. Árbol sin commit c9268a4873e253af1661d0fd56f26128b12b3755 antes y después.
- SHA-256 del paquete original 28460ddeaa6fc04989f8c1d163589f9fa466ad2629ef2518ad3f991bb8487294. Los inventarios completos antes y después coinciden. En cada fuente se cotejaron los 39 hashes registrados en la revisión anterior y 304 recursos del manifiesto. El único fichero distinto en cada copia es ngsw.json. El complemento aporta los manifiestos y scripts independientes, sin volver a distribuir los recursos.
- Se mantienen los resultados previos de T01–T18 y T20–T24, las incidencias heredadas y el seguimiento obligatorio ya previsto sobre récords de duración. No se repitieron campañas generales, visuales ni de rendimiento. Permanecen pendientes T06, T22, T23 y T24 en dispositivo y el control obligatorio de rendimiento en F12.
- Se preservaron D5, D5.1, D5.2 y el checkpoint definitivo. Sin cambios de producto, certificados, firewall o producción. Sin commits, merges, pushes, despliegues, Supabase remoto ni inicio de F09.
