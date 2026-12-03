# Rutinas personalizadas · candidata 1.1.0

## Probar la aplicación

1. Arranca Docker y Supabase local con `npm run backend:start`. Aplica las migraciones con `npx --no-install supabase migration up --local`. Prepara las cuentas con `npm run backend:prepare`.
2. Ejecuta `npm start` y entra en **Entrenamientos → Mis rutinas**. Una cuenta nueva puede elegir la guía original o crear otra rutina. Una cuenta que utilizaba el plan antes de la migración lo conserva activo.
3. Pulsa **Crear rutina**, ponle nombre y crea dos entrenamientos. En **Ejercicios**, abre la tarjeta del entrenamiento y pulsa **Añadir ejercicio**. Busca «Pallof», toca la miniatura para consultar la ficha y vuelve al selector. Pulsa **+** para incorporarlo y **Listo** para volver al entrenamiento. Toca un ejercicio añadido para editar sus objetivos u organizarlo.
4. Puedes crear un **Ejercicio personal** con equipo, tipo de carga, músculos e instrucciones. Indica si se registra en segundos o repeticiones. Está disponible para las demás rutinas de tu cuenta. En la lista de rutinas, **Ejercicios personales** permite editarlo y archivarlo.
5. En **Semana**, toca el lunes, asigna ambos entrenamientos y confirma. Toca el viernes y repite uno. También puedes dejar la semana vacía. Revisa el resumen, decide si quieres activar la rutina y pulsa **Guardar rutina**.
6. Abre una ficha de la biblioteca y toca **Añadir a mi rutina**. Elige entrenamiento y configura sus objetivos. La ficha y el asistente comparten el editor de configuración.
7. Para probar sin cobertura, utiliza `npm run build` y `npm run preview`. Entra con conexión y espera a que Perfil indique «Sincronizado». Activa el modo avión, crea o edita una rutina y realiza un entrenamiento. Si definiste descargas, **Añadir serie** abre también los tramos previstos. Introduce los resultados reales y confirma la serie. Al volver a tener red, comprueba los pendientes en Perfil y abre el historial desde otra instalación.
8. Para entrenar en un día distinto, inicia el entrenamiento desde su tarjeta. En una rutina guardada puedes abrir **Ver entrenamientos** e iniciar un entrenamiento sin cambiar la rutina activa.

## Datos y propiedad

El programa agrupa entrenamientos ordenados, prescripciones y asignaciones semanales. La asignación semanal referencia el identificador de un entrenamiento, de modo que repetirlo varios días conserva una sola definición. El ejercicio mantiene la misma identidad entre rutinas. Una copia de rutina recibe identificadores nuevos para sus entrenamientos, entradas y asignaciones. Los registros realizados conservan los anteriores.

Las cuentas existentes conservan los identificadores de `routines`, `routine_days`, `routine_exercises` y `weekly_plan`. El cliente proyecta las filas originales, incluidas las ediciones privadas, como un programa editable. La primera edición completa crea una revisión. El índice del catálogo oficial sigue teniendo 131 ejercicios. Los personales se resuelven desde el diario privado del propietario.

| Migración | Efecto |
|---|---|
| `20261203000100_personal_programs.sql` | Diario privado `routine_changes`, índice único de revisiones por entidad, recibos por operación y lectura con RLS. Selección de la rutina original para las cuentas existentes. El inicio de sesión deportiva admite referencias a revisiones anteriores de la misma cuenta. |
| `20261203000200_routine_batch.sql` | Una transacción de PostgreSQL confirma conjuntamente las operaciones de cada guardado, incluida la activación opcional. |
| `20261203000300_legacy_program_edits.sql` | Los cambios del editor de 1.0 participan en el control de versiones. El trigger propaga ediciones compatibles de series, orden o semana y rechaza objetivos concurrentes incompatibles. |

La cuenta se obtiene de `auth.uid()`. Las operaciones validan propietario, rutina, entrenamiento, pertenencia de los ejercicios, rangos y asignaciones. La aplicación autenticada tiene acceso de lectura a su diario y escribe a través de RPC. Una entidad de selección por propietario contiene como máximo un identificador de rutina activa.

## Sin cobertura y entre dispositivos

Dexie v4 añade las tablas de revisiones locales, operaciones pendientes y conflictos. La actualización conserva sesiones, tramos, cursores y operaciones de las versiones anteriores. El guardado de una plantilla y su operación comparten una transacción. La sincronización envía los cambios de definición antes de los entrenamientos que los referencian. Un recibo por operación evita duplicados cuando se pierde la respuesta. Los conflictos conservan la propuesta local y la revisión recibida. En **Mis rutinas** el usuario puede revisar ambas y elegir cuál debe prevalecer.

El borrador del asistente se escribe de manera síncrona en el almacenamiento local del navegador bajo una clave específica de la cuenta. Esto permite recuperar el último campo al cerrar WebKit inmediatamente. Una marca detecta la edición del mismo borrador desde otra pestaña. La transacción de guardado deja un recibo que distingue un borrador pendiente de otro ya confirmado aunque se interrumpa la limpieza. El borrador permanece en el dispositivo donde se estaba editando.

## Histórico, objetivos y descargas

El inicio captura nombre e identificador de rutina y entrenamiento, orden, ficha completa y prescripción de cada ejercicio. La serie y sus descargas guardan el resultado real en el modelo existente. El peso objetivo se expresa internamente en gramos y su valor aparece en la ficha. Cada descarga planificada abre un tramo con peso y cantidad vacíos. El usuario puede quitarlo o añadir más durante la sesión. Las estadísticas siguen usando las series confirmadas y las convenciones del equipo y del lado registrados.

Archivar una plantilla o un ejercicio conserva sus revisiones y los snapshots. Esto permite enviar después un entrenamiento iniciado antes de archivar o sustituir una entrada, incluso desde otro dispositivo. El calendario muestra la distribución vigente y conserva los registros en su fecha real. El historial inferior sigue leyendo los ejercicios y los resultados de la sesión.

## Pruebas y preparación para publicar

| Área | Archivos principales |
|---|---|
| Definición, copia y validación | [Modelo de programa](../src/app/programs/program.ts) y [pruebas de dominio](../src/app/programs/program.spec.ts) |
| Experiencia de usuario | [Mis rutinas y asistente](../src/app/programs/program-manager.html), [acciones](../src/app/programs/program-manager.ts), [objetivos por ejercicio](../src/app/programs/target-editor.ts) y [galería](design/final/README.md#rutinas-personalizadas) |
| Persistencia y sincronización | [Repositorio de programas](../src/app/programs/program-repository.ts), [base por cuenta](../src/app/workouts/account-database.ts) y [coordinador](../src/app/workouts/workout-sync.ts) |
| Entrenamiento, calendario y estadísticas | [Estado de entrenamientos](../src/app/workouts/routine-store.ts), [plan del mes](../src/app/workouts/month-plan.ts) y [progreso](../src/app/progress/progress-store.ts) |
| PostgreSQL | [Diario privado](../supabase/migrations/20261203000100_personal_programs.sql), [guardado por lotes](../supabase/migrations/20261203000200_routine_batch.sql) y [compatibilidad con 1.0](../supabase/migrations/20261203000300_legacy_program_edits.sql) |

Las pruebas de dominio cubren identidad al duplicar, semana vacía, segundos y validación. Las pruebas SQL comprueban RLS, referencias privadas, repetición de recibos, conflicto de versión y rollback de un lote. Los recorridos de navegador cubren borrador, selección múltiple, ejercicio personal, edición de una plantilla con sesión abierta, descargas, borrado, consulta desde otra instalación e incorporación directa desde el catálogo.

Durante la verificación se corrigieron la pérdida del último campo de un borrador tras recargar WebKit, la creación de los tramos de descarga al abrir una serie y la edición de una duración al vaciar ambos campos. En las pruebas de navegación se espera a la ficha concreta tras filtrar el catálogo. La comprobación de dos pestañas admite que el servidor ya haya confirmado el inicio antes de que aparezca el estado en la segunda pestaña.

```powershell
npm test
npm run lint
npm run typecheck
npm run build
npm run test:accounts
npm run test:routines
node scripts/test-schema-upgrade.mjs
npm run test:e2e -- --browser=chromium --workers=1 --timeout=90000
npm run test:e2e -- --browser=webkit --workers=1 --timeout=120000
```

Antes de publicar quedan la prueba en la PWA instalada en dispositivos físicos, la revisión del cambio y la promoción autorizada, incluida la preparación del backend antes del nuevo cliente. El paquete sigue anunciando la versión pública 1.0.0.

## Resultados locales del 3 de diciembre de 2026

| Comprobación | Resultado |
|---|---|
| Compilación, TypeScript y ESLint | Correctos |
| Vitest | 34 de 34 pruebas |
| Integración con Supabase local | 1 de 1 prueba de cuentas y 5 de 5 pruebas de rutinas y sincronización |
| Migración de PostgreSQL aislado | Rutina original activa, sesión intacta y operación pendiente aplicada exactamente una vez tras las tres migraciones |
| Chromium | 30 de 30 recorridos en una ejecución |
| WebKit | 28 de 30 en la ejecución completa. Los dos casos de catálogo y concurrencia pasaron al repetirlos con las esperas corregidas y cuentas independientes. Los recorridos de creación y de incorporación desde el catálogo también pasaron sobre el último build. |
| Compatibilidad visual | Mis rutinas en ambos temas a 360, 402, 430 y 1024 px. Ocho capturas de la lista y del asistente a 402 × 874. |

La verificación se realizó en Windows. Firefox no estaba instalado. La comprobación de la PWA instalada en iOS y Android sigue pendiente.
