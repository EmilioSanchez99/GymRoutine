# F05 · Inicio de gimnasio

## Adenda del propietario

La fecha y los siete días preceden al entrenamiento, con el nombre de la rutina en Fraunces y datos funcionales en Manrope. Se suprimen «Hoy.» y su espacio. El nombre Hoy sigue en navegación y el h1 no visible conserva «Tu entrenamiento». Los estados emptyPlan, moduleOff y offline originales son de Plan, Perfil y sesión. Se traslada su condición a Inicio, sin copiar datos de demostración ni rediseñar las otras pantallas. La columna lateral usa la semana local, igual que Progreso semanal. El resumen mensual evita inventar porcentajes de mejora. La última sesión abre la fecha correspondiente en Diario.

La ruta de Inicio se carga por separado bajo requireAccount. El arranque inicia la carga de código de la ruta solicitada en paralelo, sin acceder a datos antes del guard. preloadInitial habilita la precarga de scripts iniciales. Se mantiene registerImmediately. No se conserva el experimento de apertura anticipada de base de datos. En AccountDatabase.view las consultas independientes se lanzan en paralelo dentro de la misma transacción de lectura, con las mismas claves, filtros y relaciones. No cambia ninguna escritura, esquema, identidad, migración ni cola. El resultado de start y selectSession permite navegar únicamente tras éxito del store. Las entradas y la selección se conservan según el contrato de sesiones activas.

## Inventario incremental de retirada

| Superficie | Actuación |
|---|---|
| Inicio | Se eliminan los marcadores de escalada, hasClimb, el contador weekly de TrainingLinks y los accesos de alta e historial de escalada. Los cálculos de semana solo consideran slots gym y actividad de gimnasio. Se mantiene recuperación opcional. |
| Entrenamiento | F06 debe limitar el aviso active de TrainingLinks a recovery antes de seleccionar el registro. |
| Plan y Diario | F07 y F08 retirarán marcadores, leyendas y filtros de MonthPlan, alta y visualización, sin renombrar datos de usuarios ni alterar snapshots, rutinas compartidas o catálogo. |
| Evolución, módulos y Perfil | F09 separará estadísticas. F10 retirará código y rutas de escalada, preservando recuperación y cuerpo. F11 retirará restos del interruptor conjunto. F12 y F13 verificarán actualización y ausencia de accesos. |
| Datos heredados | Mantener week, training, meta, training-queue, training-cursor, conflictos, borradores y training_changes, write_training y RLS. No purgar recibos ni datos históricos. Cualquier migración posterior requiere autorización, copias restaurables y conciliación previa de clientes y colas. |

No se elimina ninguna prueba de infraestructura ni de gimnasio. La matriz normativa de INC-02 se reserva para F06 tras el control de F05. Las comprobaciones físicas de B no acreditan esta pantalla. No hay autorización de publicación.
