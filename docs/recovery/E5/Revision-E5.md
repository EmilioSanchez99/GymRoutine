# GymRoutine · Bloque E · Revisión E5

23/12/2026 · Candidato local pendiente de aprobación visual y funcional. Etapa 2 sin autorizar.

[Abrir galería comparativa](Galeria-E.html) · [Guía de QA](QA-iPhone-E-v001/LEEME.md) · [Checkpoint](F09-F10-checkpoints/E5/state.txt)

## Identificación

- Rama redesign/2.0-f09-f10-evolucion-recuperacion sobre d14043b050da2f0d3a02f488e83ec661e9b6b14c. Cambios locales sin commit. A–E aprobadas. La integración permanece intacta.
- Build local main-SYTL6S3K.js. SHA-256 de ngsw.json de build 954C7447B12F5676499A4267745B15EF20A03CC45B5F8642125FA14CCBEF59B2. QA · E tiene identidad propia, 309 entradas verificadas y manifiesto BB7ECF3D8A984D5304EA67FD29C1B32D064E7CFAB98C297EC3BE9B4A553E4E8F.
- Galeria-E.html autónoma, SHA-256 4F189EEF76814DE7503FD3673C9B4BD4FBE483ECDD6A9E253C9D5C95B70AA2AB. 108 imágenes únicas, 14 estados seleccionables, 56 capturas E. La columna FORM usa referencias originales con datos propios. D5.2 usa el artefacto previo con la misma semilla de gimnasio y su evidencia archivada de historial. Cuando falta un equivalente se indica o se muestra la pantalla contenedora. Las referencias de contexto para tabla, distribución y carga focal no simulan pantallas nuevas.
- Controles de presentación después de E2 y E4 compartidos en E5 para evitar builds separados. La última corrección de lint hizo estricta la comprobación de ausencia de duración. Se repitió la captura de detalle en ambos motores con el build definitivo y se conservaron las demás imágenes sin cambios de presentación.

## Qué revisar

1. **Evolución**. Pestañas Resumen, Récords y Ejercicio, seis ventanas móviles, 30 días por defecto. Contrastar la primera vista con el ejercicio elegido. Los contadores del resumen son globales y la línea se acota a la variante. Se reemplaza la variación porcentual de muestra por una diferencia absoluta de sesiones. Sin ejercicio seleccionado hay barras de sesiones. La distribución indica series principales y frecuencia. El detalle conserva mapa y secundarios.
2. **Ejercicio y récords**. Selector con búsqueda, equipo y lado, gráfica y tabla, marcas y primera fecha, historial y detalle. La carga es por unidad de mancuerna y el volumen considera las unidades. La vista de detalle compartida ya no muestra un total que agregue variantes incompatibles. Un tiempo sin convención cuenta como actividad y queda excluido de las marcas.
3. **Recuperación y mediciones**. Revisar la fecha elegida en Diario, zonas, notas y opcionales. En Mediciones comprobar altura obligatoria, peso, IMC y grasa aportada. Editar y eliminar desde el registro. Las hojas conservan borradores. No se ha añadido ninguna fórmula. Se conserva el interruptor de Perfil y su valor.
4. **Retirada**. Sin menús, alta, historial ni estadísticas exclusivas de escalada. Un enlace retirado ofrece volver al Diario. Se mantienen los datos, los nombres heredados, los conflictos, las semanas originales y la sincronización. Una rutina histórica puede seguir llamándose «Gimnasio + escalada».

## Cambios y comprobaciones

| Área | Archivos bajo src/app salvo indicación | Resultado |
|---|---|---|
| F09 | progress/progress-page.ts, .html y .scss, progress-chart.ts, statistics.ts y statistics.spec.ts, workouts/session-detail.ts | Gráficas Chart.js diferidas, tabla alternativa y corrección de récords. Prueba en rojo con 45 s desconocidos y fallo de secuencia mixta, después verde. |
| F10 | training/training-page.ts y .html, training.scss, training-links.ts, training-index.ts, training-data.spec.ts, training-progress.spec.ts y retirada de training-progress.ts | Diario, formularios y evolución corporal. Se conservan contratos de escritura y sincronización. |
| Integración | section-page.ts, auth/profile-panel.ts, workouts/month-plan.ts, routes.spec.ts, ui/atelier/_tracking.scss y src/redesign.scss | Jerarquía y estilos compartidos, rutas y módulo optativo. |
| Preparación posterior | e2e/training.spec.ts y e2e/convergence.spec.ts | Casos adaptados a la retirada. Suites integradas pendientes, no se les atribuye PASS. |

- PASS · Baseline y cierre 218/218 SHA-256 protegidos y git diff --check. Sin cambios de paquetes, esquema, SW fuente ni migraciones.
- PASS · 46 pruebas dirigidas en 6 archivos con Angular CLI y Vitest, incluidas las comprobaciones de límites. Las pasadas de 30 y 20 durante el desarrollo se solapan y no se suman. ESLint src, Angular ngc, TypeScript de specs y scripts/build.mjs ejecutados con Node y binarios instalados. Sin instalaciones.
- PASS dirigido · Chromium y WebKit, dos cuentas locales sintéticas retiradas al terminar. Alta, edición y eliminación corporal con API bloqueada, cero de grasa y fatiga, fecha de Diario, enlace retirado, periodo de 7 días, búsqueda y tabla. La ventana del 17 al 23 contiene dos sesiones, incluidas las del primer día. Se corrigió la expectativa inicial de una al contrastar fechas. Reconexión con cinco operaciones por cuenta, incluida una de legado, hasta vaciar la cola. Ver review.log y final.log. La prueba de reconexión corresponde al candidato anterior a los últimos ajustes de presentación, con persistencia intacta.
- PASS dirigido · 402 × 874 claro y oscuro, controles de desbordamiento en 320, 360, 430, 874 × 402 y 1024 en vistas seleccionadas. Axe sin hallazgos críticos o graves en las seis superficies examinadas por motor. Galería abierta y recorrida sin conexión en ambos motores. No equivale a certificar WCAG ni a validar iOS.
- **Pendientes** · Validación física y HTTPS. No se ejecutó una comparación canónica exhaustiva D/E de todas las salidas, el flujo completo de borrado y acuse entre instalaciones, conflicto concurrente real o cambio de cuenta durante escritura, ni la matriz completa de errores, foco, restauración de filtros o teclado decimal en iOS. Los resultados son dirigidos. No se atribuye aprobación al propietario.
- E6–E8, T18/T19, T25 y regresión integrada quedan fuera de esta entrega. Conservar INC-01/03/04/05, INC-02 vigente, físicos T06/22/23/24 y seguimiento F12. Sin arrastrar la excepción de 102 ms.

## Recuperación

F09-F10-checkpoints/E0 a E5 contienen estado, diff acumulado desde la base, archivos nuevos por separado y evidencias disponibles en cada corte. E5 incluye además capturas y auxiliares de prueba sin cuentas. Para reproducir, partir de una copia local limpia del SHA indicado, verificar huellas, comprobar el parche con git apply --check y aplicar únicamente el diff del corte elegido junto a su árbol src adicional. Nunca acumular parches de cortes sucesivos. Evitar reset sobre el trabajo actual. Para deshacer vistas, aislar primero F10 y luego F09 conservando la protección de récords. Ningún rollback de instalación se ha ejecutado. Para ello se mantiene la estrategia R independiente de T19.

**Parada obligatoria en E5.** Revisar visual y funcionalmente antes de autorizar otra etapa. Sin commit, publicación, producción ni Supabase remoto.
