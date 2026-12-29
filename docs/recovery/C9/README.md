# GymRoutine 2.0 · Bloque C · Revisión independiente
21 de diciembre de 2026 · C9-v001 · rama local redesign/2.0-f05-f06-hoy-entrenamiento

**Recomendación favorable para revisión independiente. Integración pendiente del propietario.** Se conserva un FAIL de rendimiento con excepción expresa para este candidato. La aprobación visual y funcional del propietario corresponde a V2.2 en iPhone 16 Pro. El marcado accesible posterior cuenta con autorización acotada y validación automatizada. No se ha instalado en el teléfono.

| Corte | Identidad Git |
|---|---|
| Base B, commit | d24644616c088e55a1d72967f421e7447769b67f |
| C3 · F05 | f323f5502a3b1ae862ea5023d585c68b6d6c18ef |
| V1 | 1e490f2f26a1caa50d66c9eae138caf18f94c9b9 |
| V2.2 congelada | 826c9c40675920446a1fe32010fed73d7a9e8db1 |
| Final con pruebas y marcado | 581686997015f1d542207d3e1d8de123b0f2562b |

## Lectura recomendada
1. Abrir [Galeria.html](Galeria.html) sin red. La comparación contiene 48 combinaciones y 152 imágenes a 402 × 874. Visual contiene además nueve ejercicios, iteraciones y comparativa V2. La galería C7 conserva las referencias y el estado anterior.
2. Consultar [control y T25](Informes/Control.md), [matriz](Informes/Matriz.md) y [resultado por prueba y motor](Evidencias/E2E.tsv). Hay intentos fallidos conservados. El TSV identifica la última ejecución aplicable de cada caso.
3. Revisar Informes/F05.md, F06.md, iPhone.md y Reproduccion.md. Diffs y Codigo corresponden a los 53 archivos del bloque. En Evidencias, archivos.txt cubre el bloque y files.txt los cambios desde la aprobación.
4. Antecedentes-C7 reproduce el ZIP anterior. Sus decisiones, estados y rutas se leen en su contexto histórico. Prevalecen los informes raíz y el último apartado del ADR. Se mantiene el ZIP original con SHA-256 5E80A6DF859D74A31BFC374675A77CB04AF8DB7BB515EC70B38E45A6A5B59D32.

Sin commits, integración, despliegue, F07 ni operaciones en producción o backend remoto. Se han usado índices temporales. No se incluyen credenciales ni configuraciones operativas privadas.
