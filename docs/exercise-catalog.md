# Biblioteca de musculación · cambios pendientes de lanzamiento

La biblioteca reúne las 23 fichas de la guía y 108 altas. Las tres rutinas mantienen sus 7, 7 y 9 posiciones. Una ficha sin prescripción muestra el grupo muscular y la técnica. Las series y los descansos solo aparecen cuando existe una prescripción real. El buscador admite nombres españoles e ingleses, tildes y los alias de las fichas históricas.

| Grupo principal de navegación | Guía | Altas | Total |
|---|---:|---:|---:|
| Pecho | 3 | 15 | 18 |
| Espalda y trapecio | 1 | 20 | 21 |
| Hombros | 6 | 7 | 13 |
| Bíceps | 1 | 12 | 13 |
| Tríceps | 2 | 9 | 11 |
| Piernas y glúteos | 7 | 27 | 34 |
| Abdomen y core | 3 | 12 | 15 |
| Antebrazos y agarre | 0 | 6 | 6 |
| **Total** | **23** | **108** | **131** |

## Inventario y procedencia

El inventario completo de altas recoge el nombre español, la clave exacta de Free Exercise DB y la instrucción técnica de cada ejercicio. La tabla de la guía identifica sus 23 UUID por sufijo, los términos ingleses y los alias. La guía sigue siendo la referencia para técnica, fotografías, orden, unidades y prescripción de esas fichas. [Altas por grupo](../scripts/catalog/selection.txt) · [Correspondencias históricas](../scripts/catalog/guide.txt) · [Guía, págs. 3–11](Rutina_BasicFit_Escalada_Con_Fotos.pdf)

Free Exercise DB reorganiza la colección pública de Ollie Jennings. La revisión utilizada contiene 876 entradas y declara The Unlicense. Importamos identificadores, nombres ingleses y campos descriptivos estructurados. GymRoutine aporta nombres españoles, técnica, errores, patrones y convenciones de registro. Cada alta remite al archivo `exercises/<source_id>.json` de la revisión fijada. [Revisión f00c92c](https://github.com/yuhonas/free-exercise-db/tree/f00c92c7dcf1216a928a52c3706c7ce8e2f71ed5) · [Licencia](https://github.com/yuhonas/free-exercise-db/blob/f00c92c7dcf1216a928a52c3706c7ce8e2f71ed5/LICENSE.md) · [Colección original](https://github.com/wrkout/exercises.json)

Las 131 fichas incluyen una miniatura y una lámina ampliable servidas desde la aplicación. GymBells aporta 125 ilustraciones anatómicas sobre fondo blanco bajo CC BY-NC 4.0, gratuitas para uso no comercial. Las seis restantes proceden de Open Exercise Illustrations (press inclinado e hip thrust en máquina), Everkinetic (aperturas con poleas en banco), RepDB (extensión unilateral de rodilla) y BruceBlaus (las dos rotaciones de antebrazo). La ilustración de rotación muestra el gesto sentado con mancuerna y la ficha explica la variante tumbada. La plancha frontal y la lateral muestran su postura mantenida. Cada crédito enlaza el original y la licencia. Las 23 fichas históricas permiten desplegar la imagen de la guía. El service worker conserva las láminas consultadas para volver a abrirlas sin conexión. [Créditos por ejercicio](../public/exercise-media/creditos.html)

## Variantes y candidatos pendientes

| Candidatos | Decisión |
|---|---|
| Press plano con barra, laterales en máquina o mancuernas, press de hombros con mancuernas, curl femoral sentado o tumbado, gemelos sentado o de pie | La búsqueda lleva a la ficha histórica que agrupa la variante. Se conserva la carga registrada en cada serie y su UUID. La ficha de press de pecho en máquina conserva también su propia identidad histórica. |
| Remo sentado en máquina | Reutilizamos el remo con apoyo de pecho para máquinas con ese apoyo. |
| Peso muerto rumano con barra, hip thrust con barra, prensa de gemelos, curl femoral unilateral de pie, aperturas posteriores en polea | Altas independientes por diferencias de equipo o ejecución respecto de la guía. |
| Dominadas y fondos asistidos, de pecho o tríceps | Pendientes de una convención de asistencia. La carga seleccionada representa ayuda. La ficha de dominada con banda y la máquina de fondos por palanca no representan la máquina asistida. |
| Cruce de poleas a media altura | Pendiente. Las dos trayectorias diagonales tienen ficha propia. |
| Curl bayesiano, patada de tríceps en polea, prensa unilateral, patada de glúteo en máquina, hip thrust en multipower, abducción de cadera en polea | Pendientes de ficha curada para la ejecución exacta. La aducción en polea trabaja en sentido contrario a la abducción. |
| Peso muerto rumano unilateral | Se difiere la variante. La fuente incluye peso muerto a una pierna con pesa rusa. |
| Bird dog, hollow body hold y suspensión en barra | Pendientes de correspondencia exacta y de revisar el registro por lados o duración. |
| Agarre de discos | La fuente incluye Plate Pinch. Pendiente de acordar cómo registrar el peso total de discos y el tiempo por mano. |
| Paseo del granjero y mountain climbers | Excluidos de esta selección. La fuente los clasifica como strongman y pliometría. El primero también requiere decidir cómo expresar la distancia. |

Entre las altas adicionales hay remo invertido, flexiones inclinadas, flexiones con agarre cerrado, dominadas escapulares, buenos días con barra y curl Zottman. Se priorizaron movimientos de fuerza con una convención de carga ya disponible.

## Reproducir la importación

Desde la raíz, con Python 3.10 o posterior:

```sh
python scripts/catalog/import.py --check
python -B -m unittest discover -s scripts/catalog
python scripts/catalog/import.py --fetch --check
```

La primera orden reconstruye y compara el SQL usando el extracto incluido. La tercera contrasta también los metadatos con el JSON remoto fijado y su SHA-256. Para usar una descarga local, sustituir `--fetch` por `--source ruta/exercises.json`. Sin `--check`, el generador escribe la migración. Tras publicarla, cualquier cambio de catálogo requiere otra migración incremental. [Importador](../scripts/catalog/import.py) · [Metadatos originales seleccionados](../scripts/catalog/source.json)

Los UUID v5 derivan de la identidad externa y son independientes del idioma y del orden. El importador comprueba claves, duplicados y categorías, traduce músculos, conserva principales y secundarios, normaliza equipo y asigna una de las convenciones del registro. La sentadilla goblet se adapta a mancuerna y el banco Scott usa barra Z según las instrucciones de origen. Se corrigen el músculo principal de la aducción en polea y la clasificación de las aperturas inclinadas. La plancha frontal se registra en segundos. La plantilla conserva la unidad y lateralidad en la prescripción. Sus alias sirven para localizar una ficha agrupada y no identifican la variante usada en una serie antigua.

## Persistencia y compatibilidad

La migración amplía la tabla compartida `exercises` con `catalog_details` y permite omitir la página y el ordinal cuando la fuente es externa. Un índice único protege la identidad externa. Solo se añade información descriptiva a las fichas originales. El cliente anterior continúa leyendo sus columnas, 23 fotos y plan de tres días. Los permisos de catálogo y las políticas de propietario se heredan de las mismas tablas. [Migración SQL](../supabase/migrations/20261202000100_exercise_catalog.sql)

La instalación nueva descarga el catálogo en la preparación habitual. En las bases ya preparadas, el coordinador de sincronización comprueba el marcador de versión después de procesar las operaciones privadas. La actualización hace `bulkPut` en la tabla de catálogo y confirma el marcador en una transacción. Si el backend todavía devuelve la colección antigua o se pierde la conexión, conserva la copia anterior y vuelve a comprobarla. Las sesiones, prescripciones, fotos y operaciones pendientes están en tablas o claves independientes. El esquema Dexie sigue en v3.

El SQL de esta ampliación ocupa 72 541 bytes en el repositorio. Sus filas viajan desde el backend propio y quedan disponibles en el dispositivo. En el build local se midieron 1 466 161 bytes de JavaScript frente a 1 464 101 en el artefacto archivado de 1.0.0 (+2 060 bytes sin comprimir). El paquete de aplicación sigue en 1.0.0.

## Evidencia de compatibilidad

Validación local cerrada el 3 de diciembre de 2026. Pasaron lint, comprobación estricta de tipos, build de producción, 31 pruebas unitarias, tres pruebas del importador y cinco pruebas de integración de cuentas, rutinas y persistencia. La regeneración desde el extracto local coincidió con la migración versionada. Playwright completó los 26 recorridos en Chromium y los 26 en WebKit sobre el build final.

- En PostgreSQL aislado se aplicó la migración sobre el esquema anterior con una sesión iniciada y una operación de serie pendiente. La prueba comparó los campos históricos de las 23 fichas, sus fotografías, las prescripciones privadas y el diario de operaciones. El reenvío de la misma serie produjo un solo registro.
- En el navegador se preparó una réplica con el contenido de 1.0.0, una sesión activa y su operación pendiente. Tras reconectar recibió las 108 altas. En modo avión volvió a abrir la sesión con sus siete ejercicios y permitió cerrar el entrenamiento, buscar por alias y consultar el press Pallof.
- El cliente archivado de 1.0.0, dirigido al Supabase local ampliado, superó dos recorridos de edición y entrenamiento. Una segunda instalación recuperó una serie de seis repeticiones con 15 kg y mostró los 90 kg de volumen esperados. La prueba de cambio de cuenta comprobó el aislamiento de ese historial.
- La galería recoge ventanas de 402 × 874 píxeles CSS. La prueba verificó además 360 y 430 px en claro y oscuro, navegación inferior visible, apertura de ficha con el teclado y un control de al menos 44 px de altura. [Capturas de biblioteca](design/final/README.md)

El siguiente paso propuesto es definir el contrato de las rutinas personalizadas, incluyendo la selección de equipo, carga, repeticiones o segundos y lateralidad antes de añadir un ejercicio. Las variantes asistidas requieren decidir cómo representar los kilos de ayuda antes de habilitar su registro.

## Archivos de la entrega

| Área | Archivos |
|---|---|
| Datos nuevos | [Selección y técnica](../scripts/catalog/selection.txt), [equivalencias de la guía](../scripts/catalog/guide.txt), [extracto externo](../scripts/catalog/source.json), [importador](../scripts/catalog/import.py) y [migración](../supabase/migrations/20261202000100_exercise_catalog.sql). |
| Persistencia y presentación | [Tipos de Supabase](../src/app/auth/database.types.ts), [base Dexie](../src/app/workouts/account-database.ts), [sincronización](../src/app/workouts/workout-sync.ts), [estado de la biblioteca](../src/app/workouts/routine-store.ts), [búsqueda](../src/app/workouts/routine-panel.ts) y [ficha](../src/app/workouts/routine-panel.html). |
| Estadísticas | [Grupos musculares](../src/app/progress/muscles.ts), [vista de Progreso](../src/app/progress/progress-page.ts) y [prueba de identidad](../src/app/progress/statistics.spec.ts). |
| Verificación | [Pruebas del importador](../scripts/catalog/test_catalog.py), [migración histórica](../scripts/test-schema-upgrade.mjs), [cuentas temporales](../scripts/with-qa-accounts.mjs), [actualización offline y capturas](../e2e/catalog.spec.ts), [histórico en otro dispositivo](../e2e/phase-two.spec.ts) y [CI](../.github/workflows/ci.yml). |
| Documentación | [Roadmap](../ROADMAP.md), [cambios pendientes](../CHANGELOG.md), [base de datos](database.md), [uso offline](offline-first.md), [sincronización](synchronization.md), [decisiones sobre fuentes](decisions/0002-fuentes.md) y [galería de biblioteca y ficha](design/final/README.md). |

La revisión de las láminas del 3 de diciembre de 2026 comprobó la decodificación de 131 miniaturas y 131 demostraciones (1 914 846 bytes WebP en total) en Chromium y WebKit. En ambos navegadores pasó la reapertura del press Pallof en modo avión. Pasaron también lint, tipos y build de producción.
