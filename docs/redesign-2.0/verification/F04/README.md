# F04 · Navegación y conservación de la sesión

La rama local redesign/2.0-f03-f04-atelier-shell parte de c64bf87a7b39c29dacef741e3e930a4e9bb8157e. C3 fija la biblioteca y el editor anteriores a estos cambios. El registro audit4 identifica el build público main-W7KSHGAW.js, el de cuentas locales main-RVE2EZV2.js y Atelier por separado. La copia de QA hereda la instalación verificada de la raíz. No contiene una segunda copia del lockfile, de ahí el aviso de audit4. Ficheros de src, angular.json, ngsw-config.json y package.json idénticos. No se distribuye la configuración de cuentas.

## Rutas y decisiones

| Entrada | Comportamiento | Verificación |
|---|---|---|
| /, comodín, /inicio | Retorno a Inicio. Hoy prioriza sesión activa o próximo día. | routes4e, flow8, shell |
| /entrenamientos | Plan mantiene el panel. vista=sesion activa concentración. Minimizar vuelve a Hoy. | flow8, register, phase-two |
| vista=rutinas, rutina, #rutina-…, vista=biblioteca, ejercicio | Se conservan las URLs. El ensayo de transporte usa valores sintéticos. Los programas y el catálogo usan registros reales de QA. | routes4e, programs, catalog, add-to-program |
| /calendario, modulo, registro, fecha | Diario conserva calendario y módulos existentes. | routes4e, training, history-offline |
| /progreso y /perfil | Evolución y acceso a Perfil por la cabecera. Los títulos de documento siguen los nombres históricos. | progress-review, shell, flow8 |
| /acceso, /recuperar, /activar | Se conserva Auth y la invitación privada. Se adelanta el import de Acceso solo al pedir Acceso o Recuperar. | accounts, invitation, block-deep |
| /r con fragmento y /compartir/:id | Se mantienen guardas y vuelta al enlace compartido. No se mueve el secreto a la consulta. | routine-sharing, block-deep |
| panel | Una entrada Router por apertura, conservar query y fragmento, cerrar con Atrás. Adelante no reejecuta comandos. | flow8 y block-lab |

La minisesión abre la sesión del almacén. El menú usa dialog modal y RoutedSheets. Confirmar el estado final requiere el flujo explícito anterior. El borrador de edición decimal y el ejercicio expandido viven en memoria por usuario y sesión. Se limpian al cambiar esa clave. Tras recargar solo se recuperan los valores persistidos. El caso de conflicto entre sesiones sigue en el panel existente. La agrupación de F03 y F04 no adelanta el contenido especializado de las fases posteriores.

Los temas usan Fraunces y Manrope locales. Los WOFF2 pesan 36.444 y 24.532 B, coinciden con los originales y están en el grupo de precarga. CSS público de 43.525 B. La paleta y los límites de uso son los de F03/foundations.log.txt. En selección clara, warning como texto normal y controlBorder como borde funcional no cumplen. Se usan foreground y accent. Las sustituciones en las pruebas comparan exactamente #252A25 y #F0EDE4. Se conservaron las aserciones de geometría.

## Evidencia visual y accesibilidad

En comparacion.html se emparejan las referencias y la UI a la misma escala por motor y tema. Acceso conserva el formulario real. Hoy y resume mantienen actividad semanal y contenido anterior. Perfil sigue mostrando el panel de 1.4.0. El menú usa acciones disponibles y condiciona descanso al reloj real. Tablet centra la columna con barra inferior y escritorio coloca la navegación al lado. El contenido de la zona central conserva la densidad anterior. Revisar visualmente jerarquía, alturas, foco, iconos y textos, especialmente con minisesión y al ampliar. No se ha certificado fidelidad píxel a píxel.

Capturas a DPR 1 con 402 × 874 CSS, sin barra simulada. Tablet 768 × 1024, escritorio 1440 × 900. Hoy también 320 × 700, 360 × 800, 390 × 844, 430 × 932 y 874 × 402. routes4e comprueba ancho de main, cabecera y navegación en ocho rutas por motor con zoom CSS 200 % desde 640. En Chromium se llega a Perfil con Tab. El WebKit instalado omite enlaces con Tab incluso en un HTML mínimo. En ese motor se comprobó tabIndex 0, se dio foco al enlace y se validaron Intro e historial. Queda por comprobar el acceso por Tab con teclado físico. Esta preparación solo afecta al enlace de Perfil. INC-04 se ejercita sin forzar foco.

flow8 registra diez ejecuciones de axe por motor sin infracciones para acceso, home, profile, sessionMenu y resume en ambos temas. En el recorrido inicial WebKit registró 504 al solicitar imágenes sin descargar (flow7). La prueba de instalación preparada ahora descarga y decodifica siete miniaturas antes de desconectar y comprueba su lectura y decodificación offline. Las fotos nunca descargadas requieren red. Se conservan los errores del primer intento. El laboratorio tiene sus propios límites, estados, foco y pruebas de reflow en atelier.

## Medición T25

Diez observaciones por versión en Chromium 159.0.8154.6 a 402 × 874. Tandas verified-perf1 y 4 del candidato, 2 y 3 del control limpio. Contextos nuevos, datos sintéticos, mismo equipo, sin otras suites durante la medición. Mínimo / mediana / máximo y diferencia de medianas. Las cifras se expresan en ms salvo indicación.

| Indicador | Control | F04 | Diferencia | Presupuesto | Dictamen |
|---|---:|---:|---:|---:|---|
| LCP Acceso | 332 / 342 / 348 | 92 / 96 / 100 | −246 | 338,8 | PASS |
| LCP Inicio preparado | 92 / 94 / 96 | 84 / 92 / 100 | −2 | 92,4 | PASS |
| Confirmar tras persistir | 31,3 / 32,9 / 34,3 | 31,3 / 32,3 / 33,5 | −0,6 | 100 | PASS |
| JS inicial Brotli en B | 195.830 | 196.788 | +958 | 215.167 | PASS |

Diez recargas con igualdad de sesión, serie, peso, repeticiones, marca de finalización, reloj y claves de outbox por versión. Inicio queda a solo 0,4 ms del límite de mediana. Seis décimas de diferencia al confirmar carecen de valor predictivo. El control supera ambos LCP. No se trasladó la excepción de F03. Ver f04-metrics y las cuatro tandas sin agregar. El dato de JS inicial usa la lista de chunks iniciales más theme.js del protocolo histórico. La sonda complementaria hot4 incluye la ruta diferida y registra 209.951 B. En frío WebKit contabilizó además 16.234 B correspondientes al worker, 226.185 B en total. No es la misma métrica. La sonda de diagnóstico no sustituye las tandas. CLS observado en el candidato inferior a 0,001. No hay medición de campo de INP. Ver block-lab para tiempos de interacción, desplazamiento y memoria aproximada. No se infiere ausencia de fugas de una muestra corta.

Se descartó diferir el registro del SW porque falló una recarga de Perfil. Se mantiene registerImmediately. En el primer instrumento la espera asíncrona anunció 38 recursos con solo cinco en caché (diag8 y f04-diag0). Se descartó la tanda. El medidor final enumera las claves del grupo shell y exige todas las URL de ngsw.json antes de cortar en ambos builds. Esta limitación de la espera antigua afecta también a la fuerza probatoria del recuento en F03. Sus diez recorridos completos y los resultados de persistencia siguen registrados. No se interpreta el mensaje impreso por la espera antigua como inventario independiente.

## Disponibilidad y actualización

offline4 corta tras obtener controlador, tras el índice o tras el grupo completo. Con controlador solo fallaron 3/3 por motor. Tras el índice fallaron 3/3 en Chromium y 2/3 en WebKit. Con 38/38 pasaron 3/3 por motor. INC-01 sigue abierta y también afecta a Chromium. No prometer disponibilidad inmediata en la primera instalación. En esa sonda se reproduce además INC-02, una serie sin gramos ni cantidad puede quedar completada y activar descanso. No se cambia el contrato. En el laboratorio preparado con SW auxiliar las cuatro aperturas de fundamentos devolvieron 200 con contenido (reflow4). INC-05 sigue separada del producto.

upgrade4 reveló que localizar archivos en caché puede ser anterior a activar una versión. WebKit reabrió el build previo. upgrade5 espera VERSION_READY, sin forzar actualización. El cliente abierto conservó F03 y la nueva página offline sirvió F04. Comparación exacta de preferencias, sesión, serie, reloj y diez entradas de cola en ambos motores. block-deep comprueba 24 combinaciones de tema, enlace, recarga y red con CSP del producto. Los ensayos de actualización HTTPS y recuperación de arranque se identifican en el informe conjunto.

La guía manual, las incidencias, el dictamen y la regresión están en el informe del bloque.
