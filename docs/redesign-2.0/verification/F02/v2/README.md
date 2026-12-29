# GymRoutine 2.0 · Segunda verificación de F02

16 de diciembre de 2026 · FORM Atelier · Rama local redesign/2.0-f02-design-system sobre 6260e56a3353d340e22367a3130c79b9e140d890.

**Recomendación de bloqueo del cierre.** La revisión de rutas, preferencias y contraste queda acreditada. El laboratorio presenta una pérdida intermitente de foco reproducible también en el control F01. El propietario mantiene la decisión de aceptación y la excepción de LCP tiene carácter provisional. Se detiene el trabajo en F02.

[Galería autónoma](comparacion.html) · [Reproducción](REPRODUCIR.md) · [Resultados](resultados/)

## Correcciones acotadas

- En src/index.html y src/app/ui/atelier/index.html se usa /theme.js. La ruta anterior se resolvía contra la URL del documento antes de procesar base. Chromium y WebKit solicitaron /compartir/theme.js en la reproducción mínima. El despliegue actual parte de la raíz. El recurso sigue siendo local, externo al HTML y permitido por script-src 'self'. Se conservan las políticas de seguridad.
- DeviceTheme aplica el atributo inicial y escribe gym-theme únicamente al cambiar la selección. Los indicadores de sonido, vibración y avisos mantienen efectos independientes. Se añaden tres unitarias en device-preferences.spec.ts. Las pruebas verifican el arranque desde valores existentes, la identidad de la señal, cada escritura, la recarga, el valor inválido y el almacenamiento bloqueado.
- Las pruebas y las capturas apuntan a verification/F02/v2. Se contrastaron los 104 archivos de la primera entrega con el ZIP original. Los 218 hashes de MANIFEST.sha256 coinciden. El diff acumulado parte de la base aprobada e incluye el código nuevo de F02. El ZIP contiene los informes y evidencias por separado.

## Verificación sobre el código actualizado

| Caso | Resultado | Evidencia |
| --- | --- | --- |
| Lint, typecheck y compilaciones | PASS | npm run lint y npm run typecheck con salida 0. Builds público, QA de producto y laboratorio completos. Código público sin ruta al laboratorio. |
| Unitarias | PASS | 58/58, 12 archivos. Incluyen los tres casos nuevos. Ver test-public.txt. |
| Rutas y CSP | PASS | before.txt y deep.txt. 24 comprobaciones, 2 motores × 3 temas × 4 entradas. HTTP 200, MIME JavaScript y cuerpo cotejado con public/theme.js. Cabeceras CSP del build y nosniff. |
| Producto | PASS 66/66 | Ejecuciones completas independientes sobre el build corregido, un worker, 22 cuentas nuevas por motor. Ver chromium.txt y webkit.txt. |
| Actualización adicional | PASS | prefs-chromium.txt y prefs-webkit.txt. Una prueba HTTPS adicional por motor con los cuatro valores explícitos, comprobación previa y posterior, rollback de ensayo y persistencia de sesiones, snapshots, series, descargas, entrenamiento y outbox. |
| Fundamentos | PASS | 28 combinaciones sin diferencias de tokens, cuatro auditorías axe sin infracciones en la muestra, cambio de tema de overlay y funcionamiento en memoria. Ver foundations.txt y theme.txt. |
| Laboratorio | FAIL intermitente | Primera ejecución 14 PASS, 1 FAIL en WebKit y 1 omitida. Repetición 14 PASS, 1 FAIL en Chromium y 1 omitida. Ver finalqa.txt y repeat.txt. |
| Worker de fuentes | PASS en raíz QA | Siete recursos preparados. Los dos WOFF2 proceden del SW en ambas recargas offline. Ver foundations.txt. |
| Precarga de producto | FAIL parcial | Chromium 9/9. WebKit 3/3 con 36 de 36 y 0/6 con precarga parcial. HTTP 504 con cero recursos al detectar controlador y con 31 al esperar solo el índice. Ver offline.txt. |
| Galería | PASS | 92 imágenes decodificadas sin red y 84 selecciones revisadas por motor. Ver gallery.txt. |

La única ruta declarada con dos segmentos es /compartir/:id. Se ejercitó una UUID sintética mediante acceso directo y recarga online, navegación a /perfil offline y recarga de la ruta profunda con el shell preparado. Las rutas privadas aplican su guard de autenticación. La prueba comprueba la carga anterior al guard. Las suites de producto cubren el acceso autenticado y las rutinas compartidas. Se observó el tema en el primer requestAnimationFrame y se verificó la respuesta en vivo a prefers-color-scheme, con selección manual opuesta y opción system. La medida del primer frame es automatizada. Sigue pendiente la inspección de la pantalla física.

### Foco tras reordenar

La aserción de lab.qa.ts después de arrastrar y pulsar Intro en «Subir Jalón al pecho» encontró el control inactivo. Cinco repeticiones específicas en WebKit dieron tres éxitos y dos fallos. El mismo caso sobre el laboratorio compilado de cierre de F01 dio siete éxitos de diez, con dos fallos en Chromium y uno en WebKit. El resultado acredita que el síntoma ya se podía producir en la base. La causa precisa queda pendiente. Se preservan el controlador, la aserción y sus esperas. El gesto táctil CDP exclusivo de Chromium permanece omitido en WebKit. Ver baseline-focus.txt.

## Contraste y reglas para F03

En claro, warning sobre selected da 4,4752:1, inferior a 4,5:1 para texto normal. controlBorder sobre selected da 2,9609:1, inferior a 3:1 para un límite funcional. En oscuro dan 4,8961:1 y 3,1303:1. Se conserva la paleta. La fila .series es el consumidor de selected. Su acción es transparente y sin borde visible, el indicador inferior usa accent y el texto usa foreground. El aviso de la muestra se presenta sobre background. Las dos combinaciones señaladas están ausentes de la fila en los dos motores y temas.

Para F03 reservar warning sobre background o una superficie con contraste verificado. Sobre selected claro, usar foreground con texto e icono explícitos para el aviso y accent para el límite funcional si corresponde. Sus ratios son 10,21:1 y 7,00:1. Mantener controlBorder sobre background o surface, donde da 3,46:1 y 3,07:1 en claro. Verificar de nuevo cada estado sobre el fondo efectivo. Se comprobó también muted sobre surface, foco sobre selected y surface y los pares de texto y acción. Los valores restringidos se informan explícitamente fuera del conjunto aprobado.

## Tipografía y comparaciones

Se registra la aprobación visual del propietario. Fraunces se reserva a identidad, títulos y métricas editoriales. Manrope con tabular-nums corresponde a pesos, repeticiones, temporizadores y cifras que requieren avance estable. La inspección independiente confirma tnum en Manrope y su ausencia en Fraunces. Se preservan las formas originales y la cobertura latina de Fontsource Variable 5.3.2, con ambas licencias OFL 1.1.

- Fraunces, 36.444 B, SHA-256 0c1f61f79bbc1ee1676e9e84cc062066b4ec64ed48d29b9a18526da5aeab245b.
- Manrope, 24.532 B, SHA-256 8c2def024c1bf31aacf3624ae3c4d701269b4ec3dc765c04830839f0d36b2d9e.

La opción Registro · 320 × 700 combina compact-light y compact-dark con el registro del laboratorio. El viewport mide 320 × 700 CSS. Chromium produce PNG de 320 × 700 a DPR 1 y WebKit de 640 × 1400 a DPR 2. Las imágenes se presentan normalizadas a la misma escala CSS. La muestra mantiene el ejercicio, los controles de peso y repeticiones y el botón inferior. El valor anterior de 57,5 kg, la lista de ejercicios y las acciones corresponden al fixture de la POC. La comparación de 402 × 874 usa set. Las muestras de Inicio usan home, tablet y desktop según el tamaño. Inicio compacto se conserva para comparar los dos motores. Las referencias de origen no se han modificado.

## Rendimiento

JS inicial del producto de 195.835 B Brotli frente al control de 195.607 B, incremento de 228 B dentro del presupuesto de 215.167 B. Se incluyen nueve JS con theme.js. Total de 710.934 B sin compresión y 223.357 B gzip. El build enumera 741,47 kB de JS y CSS iniciales de Angular. El manifiesto de F02 contiene 299 recursos frente a 298 del control, con 287 idénticos y 36 precargados frente a 35. Ver metrics.txt.

Con las suites y los contenedores detenidos se realizaron dos tandas de cinco recorridos por build. La primera empezó con F02 y la segunda con el control de 1.4.0. Se incluyen las veinte muestras y sus comprobaciones de recarga y cola en perf.txt, control.txt y sus variantes -reverse. Valores en milisegundos. La columna agregada usa la mediana de diez muestras por versión.

| Métrica | Primera tanda F02 / control | Orden inverso F02 / control | Agregada F02 / control | Criterio |
| --- | --- | --- | --- | --- |
| LCP Acceso | 388 / 384 | 380 / 380 | 386 / 384 | FAIL ≤338,8 |
| LCP Inicio preparado | 108 / 100 | 100 / 104 | 100 / 102 | FAIL ≤92,4 |
| Confirmación real | 32,8 / 32,2 | 31,9 / 32,7 | 32,1 / 32,45 | PASS ≤100 |

Los rangos de F02 fueron 372–400, 96–112 y 30,1–33,2. Los del control fueron 372–388, 96–108 y 29,8–32,9. La igualdad exacta anterior de 364 y 96 ms no se reprodujo. El cambio observado en las medianas agregadas es +2 ms en Acceso y −2 ms en Inicio. Los rangos se solapan y el efecto varía con la tanda. La evidencia no permite atribuir la variación a la corrección. La excepción sigue siendo provisional. Conservar los presupuestos históricos y someter estas cifras al propietario.

## Condiciones abiertas

- INC-01, arranque temprano de WebKit. INC-02, serie de máquina vacía. INC-03, doble de Auth incompleto. Mantener el seguimiento independiente.
- Apertura directa sin red del laboratorio con parámetro pendiente, separada del problema de precarga del producto.
- Foco tras reordenación en el laboratorio, decisión de rendimiento y revisión del propietario.
- iPhone y Android físicos, PWA instalada, bloqueo, teclado, zonas seguras, arrastre táctil, VoiceOver y TalkBack. Verificar antes del reemplazo afectado y del lanzamiento.

La rama de fase continúa en la base inicial con trabajo local sin confirmar. Para revertir esta revisión, usar una copia separada del estado anterior y restaurar conjuntamente las dos entradas HTML, DeviceTheme y los auxiliares de verificación. Preservar el almacenamiento privado y el historial de evidencias. La integración, publicación y F03 quedan fuera de esta entrega.
