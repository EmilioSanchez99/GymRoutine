# Rendimiento de 1.4.0 y del laboratorio

**Resultado del presupuesto.** El JS inicial comprimido y el tiempo de confirmación real cumplen. El LCP observado supera el umbral histórico en ambas rutas. La copia limpia de 1.4.0 también lo supera. Se solicita al propietario revisar la desviación antes de aceptar F01. [Muestras](mediciones.txt) · [Referencia histórica](../F00/README.md)

## Aplicación real

Cinco contextos nuevos por serie, mismo ordenador, Chromium headless 159.0.8154.6, 402 × 874 CSS px, es-ES, Europe/Madrid, claro, loopback sin limitación de CPU ni red. Se reutilizó lab2.cjs de F00 con rutas locales ajustadas. Tras terminar la regresión se midió el producto de F01. Después se extrajo el código de 712fb2a con git archive, se instaló su lockfile original con npm ci --strict-peer-deps --offline en un directorio propio y se repitió el mismo ensayo primero con el control limpio y luego con el producto de F01. Los 298 hashes de ngsw.json coinciden. El primer build auxiliar que resolvía node_modules desde el directorio padre dio nombres de chunks distintos y se descartó antes de medir.

Mediana en ms y rango mínimo–máximo. Cada columna contiene cinco muestras. El presupuesto usa las referencias originales.

| ID y operación | F00 histórico | Primera serie F01 | Control 1.4.0 actual | Repetición F01 | Estado frente a F00 |
| --- | ---: | ---: | ---: | ---: | --- |
| P1 · LCP temprano de Acceso frío | 308 [304–320] | 372 [364–376] | 364 [360–396] | 364 [360–372] | FAIL · límite 338,8 |
| P2 · LCP temprano de Inicio offline preparado | 84 [84–92] | 108 [108–108] | 108 [100–112] | 108 [100–112] | FAIL · límite 92,4 |
| P3 · Confirmación real tras escritura local | 32,3 [30,7–33,8] | 32,8 [31,1–33] | 31,3 [30,4–32,4] | 32,1 [31,1–33] | PASS · objetivo ≤100 |

El primer LCP frío excedió el histórico en 20,8 % y la repetición en 18,2 %. En Inicio la diferencia fue 28,6 % en ambas series. Las medianas de LCP del control contemporáneo y de la repetición coinciden. La causa del cambio respecto a F00 sigue sin determinarse. El control no autoriza por sí solo una nueva base ni una excepción al presupuesto.

Se midió Acceso hasta la primera lectura de LCP disponible y se recargó Inicio offline tras preparación del SW. Los desplazamientos observados hasta la lectura fueron 0 y 0,0163 respectivamente. El editor registró 42,5 kg y 10 repeticiones. La duración abarca el clic hasta el frame programado tras observar el botón confirmado. Tras cada recarga se comprobaron sesión, serie, magnitudes, temporizador y outbox. El resultado representa latencia local de laboratorio. **BLOCKED** para INP de campo y CLS de visita completa por falta de mediciones representativas. Conservar objetivos de 200 ms y 0,1.

## Distribución y carga diferida

| ID | Medición | Resultado | Estado |
| --- | --- | --- | --- |
| P4 | npm run build, JS y CSS inicial | 741,23 kB brutos y 202,01 kB de transferencia estimada | PASS |
| P5 | Suma por cada uno de los ocho JS, Node 24.22.3, gzip nivel 9 y Brotli por defecto | 710.502 B crudos, 223.075 B gzip y 195.607 B Brotli. Crecimiento 0 %. Presupuesto Brotli 215.167 B. | PASS |
| P6 | Chunks diferidos del producto | section-page 420,58 kB, progress-page 38,89 kB, sharing-page 14,17 kB | PASS |
| P7 | ng run gymroutine:atelier --stats-json | 432,02 kB y 109,81 kB estimados en la entrada independiente. Fuentes aparte, 60.976 B. | PASS |

La suma de bytesInOutput por ruta de módulo en browser-stats.json atribuye 143.958 B a CDK y 28.856 B a Aria en el laboratorio. Esta atribución incluye las primitivas elegidas y no estima el tamaño marginal comprimido de una integración futura. Revisar la distribución en chunks antes de integrarlas. [Build](calidad.txt)

## Interacción sintética

La prueba de QA mide cinco recargas por motor con performance.now() hasta observar el cambio DOM en un frame. El diálogo se midió desde la activación del botón y la confirmación incluye una demora programada de 350 ms sin IndexedDB. El ensayo coincidió con actividad de regresión, por lo que las cifras son descriptivas. [Salida completa](qa.txt)

| Operación | Chromium | WebKit |
| --- | ---: | ---: |
| Presencia de contenedor CDK, ms | 4,4 [4–9,3] | 20 [13–21] |
| Confirmación simulada, ms | 365,4 [356,7–369,4] | 362 [360–367] |
| Mayor intervalo entre frames por recorrido, ms | 10,1 [10,1–10,1] | 16 [16–17] |

Cinco desplazamientos programados de 30 frames por motor a 360 × 500. La última ejecución no detectó intervalos superiores a 32 ms. En una pasada previa se observó uno de 50,1 ms. El heap JS observado en Chromium pasó de 6,51 a 7,05 MB sin forzar recolección. No se infiere una fuga. WebKit no expuso esta métrica. La fluidez táctil física queda pendiente.
