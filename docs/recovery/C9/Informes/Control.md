# Controles y desviaciones

| Control | Resultado | Evidencias |
|---|---|---|
| Integridad | PASS | integridad.txt, 218 referencias, aplicación de parches y comparación de fuentes |
| Lint y tipos | PASS | lint-release.log, typecheck-release.log, codes.txt. ESLint sobre src y comprobación Angular y especificaciones |
| Unitarias | PASS | test.log, 76 pruebas en 14 archivos sobre la congelación. El ajuste posterior solo afecta al marcado |
| Producto y FORM Atelier | PASS | build.log, build-release.log, atelier.log, lab.log. 59 correctas y un arrastre táctil emulado omitido en WebKit por requerir CDP |
| Backend local | PASS | accounts.log 1, routines.log 6, inc.log. Limpieza de cuentas sintéticas, replay, segundo dispositivo, conflictos y eliminación concurrente |
| E2E | PASS por caso | 35 descubiertas y 1 condicionada a los builds de reversión. 36 por motor, con ejecuciones por grupos y repeticiones dirigidas. No fue una única pasada limpia |
| Accesibilidad | PASS en el alcance corregido | axe-release.log, 48 auditorías sin infracciones. isolation y release incluyen estados de la sesión, foco y recorrido de 23 fichas. Plan conserva el hallazgo heredado role-img-alt para F07 |
| Actualización y rollback | PASS automatizado | https de ambos motores, reg, inc. Actualización aplazada, arranque interrumpido, VERSION_READY, conservación de identidad y cola, dos escrituras por transición V2.2 → F05 → B y replay de 10 a 0. Se reutiliza V2.2 sin cambio posterior de protocolo, SW ni arranque |
| Físico | Parcial | V2.2 aprobada en iPhone por el propietario. Marcado final, VoiceOver, bloqueo, permisos y recuperación física de actualización pendientes de comprobación en dispositivo |

## T25 · Medianas locales
| Métrica | B | F05 | V2.2 | Límite | Dictamen |
|---|---:|---:|---:|---:|---|
| Acceso LCP, ms | 96 | 86 | 96 | 338,8 | PASS |
| Inicio offline LCP, ms | 92 | 92 | 94 | 92,4 | **FAIL con excepción expresa** |
| Confirmación, ms | 32,05 | 31,95 | 33,70 | 100 | PASS |
| JS inicial Brotli, B | 196788 | 197150 | 199465 | 215167 | PASS. Tras el marcado, 199319 |

Diez muestras por variante, dos tandas de cinco, orden V2.2, F05, B, B, V2.2, F05. Mismo Chromium y lockfile EAC779E58C3B3563F94F813D96F9AC6DE14955B625FC2562AEFB5DB53CA82652. El control B incorpora DEP-C01. Véanse tools.txt, order.txt, perf1–6.log, stat.log y los tres JSON. Se verificó la cola tras recargar. La carga inicial de CPU osciló entre 2 y 20 %. La diferencia observada de +2 ms frente a F05 y B (+2,17 %) no demuestra por sí sola causalidad. En V2.2 el intervalo fue 84–100 ms y la desviación absoluta mediana 6 ms. CLS de Inicio 0.

El exceso de 1,6 ms sigue registrado como FAIL. El propietario lo aceptó solo para V2.2 y autorizó su traslado condicionado a estas dos correcciones. Diffs/accesibilidad.diff aísla todo el cambio de producto. equivalence.log compara hashes, importaciones y tamaños. Main e Inicio son equivalentes tras resolver referencias de archivos, orden de importaciones y el alias minificado S → M. CSS y fuentes coinciden byte a byte. Los dos módulos excluidos de esa igualdad contienen el detalle del resumen y la sección de entrenamiento. No se volvió a medir LCP ni se extendió la excepción a futuras versiones. supp.log recoge fuentes, desplazamiento, memoria Chromium y navegación como observaciones, sin extrapolarlas al teléfono.

## Incidencias de ejecución
Los registros iniciales incluyen selectores antiguos, sincronización entre pasos, conflicto de revisión al borrar antes de persistir la copia y los dos defectos de axe. Se conservaron las aserciones de volumen, cola, borrado y relectura. El primer intento de etiqueta no resolvió axe. El siguiente superó axe pero la prueba del modo compacto reveló que el botón podía perder su nombre. La versión final exige el tiempo y «En pausa» tras recargar y comprueba la descripción. Los registros release e isolation cierran las repeticiones. No se marca como PASS una comprobación física pendiente.
