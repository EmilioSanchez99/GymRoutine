# F03 · Biblioteca y control del editor

Base c64bf87a7b39c29dacef741e3e930a4e9bb8157e, rama local redesign/2.0-f03-f04-atelier-shell. Windows, Node 24.22.3, npm 12.2.3, Playwright 1.65.1. El lockfile sigue en 47abe392509b34460b2382f9b00b85f39a0e8a5baaa8af0c5cc6d996d10ea337. Sin cambios de dependencias ni de base de datos. Se usó la instalación estricta anterior con lock coincidente.

## Decisiones

La biblioteca usa HTML nativo, Forms, Signals, CDK y Angular Aria. CATALOGO.md contiene los contratos. La ruta de componentes usa Router con una pila de confirmaciones de QA. La demostración histórica de registro conserva el historial local dentro del laboratorio. No se publica el laboratorio. El sistema visual consume las variables de F02 y conserva la paleta. Los encabezados y controles del catálogo son ejemplos funcionales. El catálogo no pretende reemplazar todavía las pantallas especializadas.

INC-04.md documenta el defecto y las 40 repeticiones. La segunda aserción de foco comprueba el estado después del orden nuevo. Esto evita aceptar un foco transitorio anterior a la actualización de la vista. Los controles de validación anuncian el error asociado al valor que debe corregirse.

El caso adicional de T03 descubrió una duplicación en el editor de producción de 1.4.0, ajena al laboratorio. En Chromium y WebKit se pasó de cuatro a seis operaciones con dos toggle_set distintos para la misma fila. El propietario autorizó ampliar F03. SetEditor toma un bloqueo local síncrono antes del primer await para confirmar o desmarcar serie y descarga. El finally lo libera incluso si falla la escritura. El resto de ediciones pasa por la ruta anterior. No cambian validaciones, persistencia, temporizador ni protocolo.

El primer intento de validar el cambio en 4197 quedó bloqueado por la política de origen del gateway. Se descartó esa ejecución. No se cambió la política. La revisión automática no pudo autorizar la parada del último proceso al agotarse la cuota. Terminó por sí solo. La repetición en el origen autorizado 127.0.0.1:4173 usa cuentas nuevas por invocación. En ambos motores hubo una sesión, una fila y una nueva operación toggle_set (4 → 5). Desmarcar dos veces en el mismo turno añadió una operación (5 → 6). Se inyectó QuotaExceededError al añadir a la outbox. Permanecieron idénticas las claves, las repeticiones y el peso cero, el botón volvió a estar disponible y el reintento confirmó una sola vez (6 → 7).

## Evidencia reproducible

| Caso | Ejecución y resultado | Evidencia |
|---|---|---|
| Calidad | npm run lint, npm run typecheck, npm test (63 de 63), node scripts/build.mjs .local/b-candidate | final-*.log.txt y b-final.log.txt |
| Contratos auxiliares | Validación del catálogo Python y tres unitarias, actualización PostgreSQL sin red, cuentas 1/1, rutinas 6/6 | catalog, upgrade, accounts-qa, routines-qa |
| T03, T07 | Caso aislado double.qa.ts, inicio doble, edición, fallo y reintento. Los flujos de register y phase-two cubren modalidad, decimales, tiempos y actualización | retry-chromium, retry-webkit y registros de producto |
| T21 | Prueba del tema y de los destinos profundos, recarga offline preparada, historial de capas y foco | theme, deep-theme, lab4 |
| T23 | 320, 360, 390, 402, 430, horizontal, tablet, escritorio y zoom 200 % | lab4, reflow y capturas |
| T24 | Teclado, límites y anuncios, axe, movimiento reducido, temas y contraste efectivo | lab4, foundations, focus40 |
| T25 | Dos tandas por versión en orden inverso. Ver detalle inferior | fixedready-perf1 a 4, fixed-metrics |

En el laboratorio, node node_modules/@angular/cli/bin/ng.js run gymroutine:atelier y Playwright con playwright.atelier.config.ts, un worker, cero reintentos. Resultado de lab4, 21 aprobadas y omisión del único gesto CDP en WebKit. Para repetir double.qa.ts copiarlo en una copia QA como e2e/double.spec.ts y ejecutarlo **aislado** mediante node scripts/with-qa-accounts.mjs browser -c qa.cjs --project=chromium double.spec.ts y después webkit. En la copia local se usó el adaptador de F00 comprobando API_URL de loopback y el certificado sintético del gateway para la actualización. Sin compartir estado mutable. Los ajustes locales de Playwright se limitan a rutas de herramientas, origen y destino de evidencias. No exportar local-config.json ni credenciales.

Para comprobar el SW del laboratorio, copiar el build Atelier a .local/b-sw/browser, añadir ngsw-worker.js y generar el manifiesto con node node_modules/@angular/service-worker/ngsw-config.js .local/b-sw/browser e2e/atelier/ngsw.json /. Ejecutar node e2e/atelier/reflow.mjs. En las copias de scripts históricos redirigir las salidas a una carpeta vacía y no escribir sobre F02. El SW de ensayo sirvió Fraunces y Manrope sin red. La apertura parametrizada fue satisfactoria en esta copia preparada. INC-05 sigue independiente del producto. No implica soporte offline del laboratorio original sin SW.

## Rendimiento del candidato corregido

El control de integración F02 se recompiló como .local/b-control. El candidato es .local/b-candidate, main-WC2AHA3K.js. Los hashes de 288 de los 299 recursos coinciden. El cambio del editor se propaga al grafo de chunks. No se añadió el catálogo al producto. Las fuentes permanecen locales con sus licencias. JS inicial Brotli 195.809 B frente a 195.830 B del control y límite de 215.167 B.

En la primera ejecución del protocolo anterior, esperar únicamente el índice dejó un arranque en blanco en cada versión. Quedaron nueve de diez recorridos completos por versión. Se conservan en fixed-perf*. No se contabilizan como ejecuciones preparadas. Es evidencia adicional de corte temprano, relacionada con INC-01. En el ensayo separado se comprobó la presencia de los 36 recursos de la primera agrupación de ngsw.json antes de cortar. Se mantuvieron fixture, aserciones y límites. Chromium headless shell 159.0.8154.6, 402 × 874 CSS. Diez muestras válidas por versión con verificación de recarga y cola en cada una. Tandas 1 y 4 del candidato, 2 y 3 del control.

| Mediana [mínimo–máximo] | F03 | Control | Presupuesto |
|---|---|---|---|
| Acceso LCP | 340 [324–344] ms | 338 [328–348] ms | FAIL ≤338,8 ms |
| Inicio offline preparado LCP | 92 [88–92] ms | 92 [88–92] ms | PASS ≤92,4 ms |
| Confirmación real | 32,90 [30,10–33,70] ms | 32,55 [30,70–33,60] ms | PASS ≤100 ms |

El propietario aprobó expresamente solo el FAIL de Acceso de este candidato. No se aplica la excepción anterior del build idéntico ni se extiende a F04. El delta de 2 ms está dentro del solapamiento observado. El editor se carga diferido. No hay fundamento para cambiar el arranque de Auth dentro del alcance ni para relajar límites. Los desplazamientos de laboratorio y las duraciones de interacción no certifican CLS ni INP de campo.

## Alcance visual y seguimiento

La galería contrasta loading, validation, set, tech y syncError, con mosaicos y tabla adicionales. La muestra reúne controles para revisión y usa el contenido de QA. La versión real de técnicas sigue pendiente de F06. Las combinaciones claras warning/selected y controlBorder/selected quedan restringidas. La fila seleccionada usa foreground y accent. Las fuentes verificadas en la muestra usan Fraunces para identidad y Manrope para cifras operativas.

INC-02 no cambia las reglas de series vacías. INC-03 sigue como deuda del doble Auth del producto. El aplazamiento físico no cubre fallos automáticos. Antes de sustituir consumidores afectados, probar en iPhone Safari y Android Chrome instalados, VoiceOver y TalkBack, teclado y gesto real, bloqueo, scroll, safe areas y recuperación offline. No se han certificado dispositivos físicos.

Para revertir antes de integración, ensayar en copia separada de la base, retirar las piezas nuevas y el bloqueo local del editor conservando la UI anterior. Revalidar el editor, la base y la cola sin borrar almacenamiento.
## Control técnico G2

Los archivos chromium.log.txt y webkit.log.txt corresponden a la primera ejecución de 33 casos por motor anterior al cambio en el editor. Tras corregirlo, se volvieron a ejecutar los 26 recorridos afectados en cada motor, incluidos registro, historial, catálogo, sincronización, recuperación, PWA, formación de sesiones, fotos y regresión visual. Ambos dieron 26/26, sin omisiones (verified-chromium y verified-webkit). T03 y T07 adicionales dieron 1/1 por motor con cuentas independientes. Se conserva la validación previa de las funciones no modificadas de cuentas, permisos y rutinas.

C3 habilita F04 con la única excepción de Acceso de F03 indicada arriba y el aplazamiento físico ya acordado. La revisión formal sigue siendo del propietario. Las huellas de código y evidencias se guardan en el corte externo C3.
