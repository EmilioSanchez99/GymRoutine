# GymRoutine — F4: Escalada, recuperación y composición corporal

## 1. Objetivo y fuentes de referencia

Las fases F1, F2, F3 y el rediseño F3.5 se han integrado en `develop`. Quiero implementar F4 en una rama nueva, conservando la aplicación actual y su estética. He aprobado el prototipo navegable de F4; es la referencia visual y de interacción, no una nueva aplicación que deba reemplazar la existente.

Lee `AGENTS.md`, `ROADMAP.md`, `ARCHITECTURE.md`, los requisitos del proyecto (incluido `docs/REQUIREMENTS.md` si se encuentra allí), las decisiones arquitectónicas y las especificaciones de diseño. Revisa especialmente `docs/design/design-tokens.json`, `docs/design/UI-SPECIFICATION.md`, `docs/design/prototype.html`, las referencias de Progreso y `docs/design/GymRoutine_F4_Prototipo.html`. Inspecciona la aplicación real antes de modificarla. Si alguna ruta ha cambiado, localiza el documento equivalente.

Utiliza el HTML de F4 como fuente visual obligatoria: distribución, jerarquía, tarjetas, iconografía, colores, formularios, navegación y estados. Reutiliza el código Angular/Ionic y los componentes existentes; no copies el JavaScript de demostración, las fechas fijas, las estadísticas inventadas ni los registros de ejemplo. No sustituyas pantallas funcionales por versiones simplificadas del prototipo. Conserva todas las capacidades aprobadas de F3 y F3.5, incluidos filtros temporales, progreso individual, estadísticas y detalles bajo demanda.

## 2. Git: crear una rama nueva desde develop antes de programar

El primer paso operativo es verificar el estado del repositorio y crear la rama. No escribas código ni modifiques documentación directamente en `develop` o `main`.

1. Ejecuta `git status --short --branch`, `git branch --show-current` y comprueba el remoto `origin`.
2. Si hay cambios locales sin guardar, no los descartes, no los guardes en un stash automáticamente y no los arrastres a otra rama. Informa y solicita indicaciones si impiden continuar con seguridad. No uses `git reset --hard`, `git clean` ni force push.
3. Con el árbol de trabajo limpio y el remoto disponible, ejecuta, comprobando el resultado de cada comando antes del siguiente:

```bash
git fetch origin
git switch develop
git pull --ff-only origin develop
git switch -c feature/phase-4
```

Comprueba que `develop` coincide con `origin/develop` antes de crear la rama. Si `develop` local no existe, créala siguiendo `origin/develop` y verifica la base. Si existen commits locales divergentes, la rama de destino ya existe o el pull falla, no sobrescribas nada: informa del bloqueo. Si no puedes acceder a GitHub, no afirmes que la base está actualizada.

Verifica que estás en `feature/phase-4` y que su commit inicial coincide con el de `develop` actualizado. Toda la implementación, documentación, migraciones y pruebas de F4 deben realizarse exclusivamente en esa rama. No hagas commits automáticos, push, merge, pull request ni despliegue sin mi autorización. Al finalizar, indica la rama y el commit base, y propón un Conventional Commit.

## 3. Alcance y arquitectura

Implementa F4 sobre Angular, Ionic, Signals, IndexedDB/Dexie, Supabase y los patrones ya establecidos. No sustituyas el stack ni introduzcas dependencias innecesarias. Usa los repositorios, sincronización, navegación, autenticación, modelos, validaciones y sistema de diseño existentes. Si el roadmap difiere del presente prompt, documenta las diferencias; aplica este prompt como ajuste de alcance de F4 sin alterar fases anteriores.

Mantén las cinco pestañas: Inicio, Entrenamientos, Calendario, Progreso y Perfil. Las nuevas pantallas serán rutas secundarias o vistas internas. Implementa el registro de escalada, RIR/RPE, recuperación percibida, composición corporal y estadísticas conjuntas. Los avisos de fatiga serán únicamente contextuales y sencillos; aplaza un motor avanzado de fatiga. No implementes F5, F6, IA, integración nativa con salud/relojes, rankings ni otras funciones excluidas del alcance original.

## 4. Módulo opcional por usuario

En Perfil, crea una tarjeta «Módulos de entrenamiento» con interruptor «Escalada y recuperación», como en el HTML aprobado. Por defecto, mantén F4 desactivada para las cuentas existentes y nuevas, de manera que cada persona decida si quiere usarla. La preferencia debe persistir localmente y sincronizarse de forma privada entre dispositivos del mismo usuario.

Al activarla, mostrar las secciones de escalada, recuperación y composición corporal del prototipo. Al desactivarla, recuperar la experiencia de gimnasio previa: retirar las tarjetas y filtros de F4 del resumen, calendario, progreso y navegación secundaria. No borrar registros, ni alterar rutinas, estadísticas de gimnasio o sesiones ya existentes. Al reactivarla, recuperar el historial. No retirar funcionalidades de RIR/RPE que ya estuvieran disponibles en fases anteriores. Si existiera seguimiento corporal previo, conservar su acceso. Gestiona las rutas directas a módulos desactivados de forma segura y sin errores.

## 5. Inicio y Entrenamientos

Reproduce la integración del prototipo:

- Inicio: calendario semanal con indicadores de gimnasio (verde lima) y escalada (ámbar), pudiendo coexistir ambos el mismo día. Mantén el progreso del objetivo semanal de gimnasio como métrica independiente; añade debajo las sesiones y minutos de escalada de la semana real.
- Conserva la tarjeta del próximo entrenamiento de gimnasio y las tres rutinas originales. No alteres su orden planificado ni sus ejercicios.
- Añade una sección compacta «Escalada y recuperación», con accesos «Registrar escalada», «Recuperación» y «Ver escalada», además de una tarjeta de las últimas sensaciones con su fecha real o un estado vacío.
- Entrenamientos: conserva las tarjetas de gimnasio actuales y añade una tarjeta de escalada con acción principal «Registrar escalada» y secundaria «Ver historial de escalada».
- Historial de escalada: resumen semanal, tiempo escalando, listado cronológico y acceso al detalle de cada sesión. Permite corregir registros con validación y eliminar registros propios con confirmación, respetando la estrategia de sincronización existente.

## 6. Registro de escalada

Crear una pantalla móvil de registro con los componentes del prototipo. Campos:

- Fecha y, si corresponde, hora de la actividad. Fecha actual como valor inicial; al abrir desde el calendario, usar la fecha seleccionada.
- Modalidad: Búlder, Deportiva, Técnica, Otra.
- Duración en minutos, entero positivo (1–1440).
- Intensidad: Suave, Moderada, Intensa.
- RPE de sesión (1–10), fatiga percibida (0–10), opcionales.
- Zonas con molestias opcionales, multiselección: dedos, antebrazos, bíceps, codos, hombros, espalda, pecho, piernas y otras, reutilizando el catálogo de zonas existente si procede.
- Observaciones opcionales.

Usa chips seleccionables, sliders accesibles, campos táctiles y un botón principal ámbar «Guardar sesión». No precargues puntuaciones subjetivas como si el usuario las hubiera informado: distinguir ausencia de datos de cero; los valores de ejemplo del HTML no son registros reales. Guardar primero en IndexedDB, actualizar las pantallas inmediatamente y sincronizar por la vía existente. Evitar duplicados al pulsar varias veces o reintentar sincronización.

El detalle debe mostrar modalidad, fecha, duración, intensidad, RPE, fatiga, molestias y observaciones cuando existan; acceso al calendario. Mostrar estados vacíos y errores comprensibles. No añadir seguimiento de grados, vías o intentos de escalada en esta fase.

## 7. Recuperación y esfuerzo durante el entrenamiento

Pantalla «Recuperación» basada en el prototipo:

- Fatiga general percibida (0–10).
- Recuperación percibida (0–10).
- Zonas con fatiga o molestias mediante chips multiselección.
- Observaciones opcionales y fecha del registro.

Conservar entradas históricas, no sobrescribir todo el historial con la última medición. Mostrar la última entrada en Inicio y permitir registrar nuevas sensaciones. No generar una puntuación fisiológica automática ni inferir recuperación real. Identificar cuándo la última entrada es antigua; no presentarla como estado actual.

Durante el entrenamiento de gimnasio, reutiliza o completa los campos opcionales por serie: RIR (repeticiones en reserva; 0 significa que no quedan repeticiones adicionales) y RPE (esfuerzo percibido de 1 a 10). Distingue RPE por serie y por sesión. Conserva los valores de cada serie, no un único valor global. Usa un panel compacto plegado por defecto; no dificulta registrar peso, repeticiones, Drop-Sets ni descansos. No impongas una conversión RIR/RPE ni valores por defecto ficticios.

Si hay molestias o fatiga registradas recientemente y relevantes para los músculos del entrenamiento, permite mostrar una tarjeta contextual discreta «Ten en cuenta tus sensaciones», con fecha, motivo y acceso a actualizar sensaciones. No crear un motor de recomendaciones avanzado ni alterar cargas o rutinas automáticamente. No diagnosticar lesiones, no afirmar que se mide la recuperación muscular y no recomendar entrenar pese al dolor. Si no hay datos, omitir el aviso. Evita que acceder al formulario de recuperación durante un entrenamiento pierda el borrador o reinicie el temporizador.

## 8. Calendario e historial

Conserva las vistas semanal y mensual existentes. Introduce indicadores diferenciados de gimnasio y escalada que no dependan exclusivamente del color. Permite filtros «Todo», «Gimnasio» y «Escalada», y conserva los filtros existentes si son compatibles. Muestra múltiples actividades el mismo día, con enlaces a sus detalles. Permite iniciar el registro de escalada desde una fecha seleccionada. Distingue actividades planificadas y realizadas; no contabilizar planes como sesiones reales.

Usa fechas locales y semanas de lunes a domingo. Mantén los días de descanso planificados; un día sin actividad registrada no prueba que el usuario haya descansado. No modifiques la planificación de gimnasio de otros usuarios ni generes sesiones ficticias.

## 9. Progreso y estadísticas

Con F4 activada, añade un selector interno «Resumen / Gimnasio / Escalada». Mantén el selector temporal actual completo (Semana, Mes, 3 m, 6 m, Año, Todo), aunque el prototipo solo enseñe dos periodos. No reintroducir las gráficas y listados extensos que se corrigieron durante F3.5.

- Resumen: sesiones de gimnasio, sesiones de escalada, tiempo por actividad, tiempo total y días sin actividad registrada. Gráfica compacta de minutos por día/semana/mes según periodo, con series diferenciadas en lima y ámbar. Respetar límites temporales reales, deduplicar días y no sumar dos veces sesiones.
- Gimnasio: conservar todas las métricas, gráficos, selector de ejercicio, récords, progresión, historial y estadísticas musculares de F3/F3.5, sin regresiones ni nuevos cálculos incompatibles.
- Escalada: número de sesiones, duración acumulada, RPE medio calculado solo con registros válidos, distribución por intensidad, evolución temporal e historial. No equiparar minutos o RPE con volumen de gimnasio ni convertir escalada en series musculares ficticias.
- Formatear números, duraciones y fechas en español. Mostrar estados vacíos y ausencia de datos; no inventar tendencias. Mantener acceso a detalles y alternativas accesibles, con Progressive Disclosure.

Con F4 desactivada, conservar la presentación y comportamiento previo de Progreso. Los cálculos deben funcionar sin conexión a partir de datos locales y actualizarse tras cada registro, edición, eliminación o sincronización.

## 10. Composición corporal

Añade la sección «Salud y recuperación» en Perfil, con accesos a estado de recuperación, composición corporal e historial de escalada, como en el prototipo. En composición corporal:

- Registrar fecha, peso (kg), altura (cm) y porcentaje de grasa corporal opcional introducido manualmente.
- Validar números finitos, peso y altura positivos, porcentaje en rango válido. Admitir decimales y respetar las preferencias de unidades ya existentes.
- IMC calculado como peso en kg dividido entre altura en metros al cuadrado. No almacenar una estimación ficticia de grasa corporal ni presentar el IMC como un diagnóstico.
- Mostrar última medición, fecha, historial y gráficas de evolución de peso, IMC y grasa si existen datos. Mostrar «Sin datos» si no se ha registrado grasa. Ordenar por fecha efectiva y resolver correctamente varias mediciones en una fecha.
- Permitir añadir y corregir mediciones con los patrones existentes. Guardar localmente y sincronizar de forma privada. No añadir fotografías corporales ni conexiones externas.

## 11. UI/UX: fidelidad visual obligatoria

Conserva la identidad F3.5: fondos oscuros, tarjetas suaves, verde lima de gimnasio y un ámbar cálido discreto para escalada. Usa los tokens del sistema actual y los del prototipo; si añades tokens de escalada, centralízalos y define equivalentes accesibles para el modo claro. Reutiliza tipografía, iconos, espaciado, bordes y botones existentes. Evita formularios HTML sin estilo, desplegables genéricos, párrafos largos y exceso de scroll. Respeta las safe areas de iOS, el teclado virtual, el contraste, la navegación táctil, las etiquetas accesibles y el foco. La navegación inferior permanece igual; no agregues una sexta pestaña.

Usa el prototipo como referencia visual directa para las pantallas nuevas. No copies sus limitaciones de datos, navegación de demostración ni sus simplificaciones de pantallas existentes. Mantén los datos reales y los componentes funcionales actuales.

## 12. Persistencia, sincronización y seguridad

Inspecciona primero los modelos actuales; reutiliza las entidades de escalada, recuperación, mediciones y preferencias si ya existen. Si faltan campos o entidades, amplía el esquema de manera incremental. Diseña migraciones Dexie y PostgreSQL versionadas, no destructivas y verificables con datos anteriores a F4. UUID, timestamps, validaciones, versión y propiedad de usuario según la arquitectura existente. Registra mutaciones en la outbox de manera atómica y respeta las reglas actuales de sincronización bidireccional, idempotencia, conflictos y eliminaciones. No introduzcas una segunda estrategia paralela de sincronización.

Los registros de actividad, molestias, recuperación, medidas corporales y preferencias son privados. Aplica RLS y validación backend en todas las tablas afectadas y en las operaciones relacionadas. No exponer claves privadas, no enviar estos datos a terceros, no registrar información sensible en logs y no permitir que un cambio de cuenta revele datos de otra. Conservar borradores y registros pendientes si expira la sesión o se pierde conexión. Desactivar F4 nunca debe borrar registros. No ejecutar migraciones destructivas ni aplicar migraciones a servicios remotos sin autorización; utiliza entornos de prueba seguros.

## 13. Implementación, pruebas y revisión visual

Actualiza el roadmap con bloques de F4 y criterios verificables, respetando su numeración existente. Implementa secuencialmente: (1) modelos, preferencias y migraciones; (2) registro e historial de escalada; (3) recuperación y RIR/RPE; (4) integración en Inicio, Entrenamientos y Calendario; (5) Progreso y composición corporal; (6) pruebas y refinamiento visual. Comprueba cada bloque antes de avanzar. Trabaja de forma autónoma salvo bloqueos, credenciales, riesgos de pérdida de datos o cambios importantes de arquitectura.

Pruebas unitarias e integración: validaciones, cálculos, fechas y periodos, RPE opcional, IMC, aislamiento por usuario, RLS, migración de datos anteriores, persistencia, recuperación tras recarga, sincronización offline y online, deduplicación, conflictos y preferencia activada/desactivada. Verifica que las estadísticas, Drop-Sets, temporizadores y entrenamientos de gimnasio anteriores continúan funcionando. No marcar completado algo no comprobado.

Verificación visual obligatoria mediante Playwright: abre el HTML aprobado y la app real; captura y compara Inicio, Entrenamientos, Calendario, Progreso (los tres modos), Perfil, registro/detalle de escalada, recuperación, entrenamiento activo y composición corporal. Prueba F4 activada y desactivada, modo claro y oscuro, estados vacíos y datos de prueba representativos. Usa 402 × 874 px CSS como referencia y comprueba anchos 375, 390 y 430 px y escritorio. Corrige desbordamientos, etiquetas cortadas, contraste y elementos ocultos por la navegación inferior. Guarda capturas sanitizadas en `docs/design/reviews/f4/`. Utiliza usuarios y datos de prueba, no los registros privados reales en capturas o fixtures. No confundir WebKit de escritorio con una prueba física en iOS.

Ejecuta los scripts reales de lint, tipado, tests, E2E y compilación de producción del repositorio. Registra resultados y bloqueos; no inventes verificaciones. Conserva la configuración HTTPS por Wi-Fi, certificados y scripts de arranque actuales, además del funcionamiento PWA offline. No borres la base de datos local ni desinstales la PWA para resolver errores.

## 14. Criterios de aceptación e informe final

- La rama `feature/phase-4` nace del `develop` actualizado; no se modifican las ramas base.
- F4 es opcional, persistente por cuenta y reversible sin pérdida de datos.
- Se pueden guardar sesiones de escalada, sensaciones y mediciones reales, recuperar sus historiales y sincronizar sin duplicados.
- Se pueden registrar RIR/RPE opcionales por serie sin entorpecer el entrenamiento de gimnasio.
- Inicio, Entrenamientos, Calendario, Progreso y Perfil integran F4 con la estética aprobada y mantienen las funcionalidades anteriores.
- No se añaden pestañas principales, IA, diagnósticos ni funcionalidades de fases posteriores.
- La PWA sigue funcionando sin conexión tras la configuración inicial; los datos de las cuentas están aislados.
- Migraciones, compilación y pruebas críticas verificadas, o limitaciones documentadas de forma explícita.
- Capturas comparadas con el HTML aprobado, documentación y roadmap actualizados.

Al acabar, informa de la rama y commit base, tareas completadas y pendientes, archivos principales, migraciones (locales/prueba y pendientes de aplicar en remoto), decisiones y diferencias respecto al prototipo, pruebas y resultados, capturas, limitaciones y pasos exactos para probar en el iPhone con el script Wi-Fi existente. Propón el commit `feat: complete F4 - climbing, recovery and body tracking` sin ejecutarlo automáticamente. No hagas push ni merges y no comiences F5.

Comienza por comprobar Git y crear la rama indicada. Después continúa con la implementación real de F4, no solo una propuesta teórica.
