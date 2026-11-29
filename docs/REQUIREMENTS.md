# CLIMBSTRENGTH — ESPECIFICACIÓN MAESTRA DEL PROYECTO

## 1. Rol que debes asumir

Actúa como un equipo de desarrollo de software compuesto por:

- Senior Software Architect con más de 15 años de experiencia.
- Senior Angular Developer.
- Senior Mobile Developer especializado en Android e iOS.
- Especialista en Progressive Web Apps.
- Senior UI/UX Designer especializado en aplicaciones deportivas.
- Especialista en bases de datos PostgreSQL y Supabase.
- Especialista en arquitectura Offline First.
- Especialista en inteligencia artificial aplicada a aplicaciones deportivas.
- QA Engineer especializado en testing automatizado.
- DevOps Engineer.

Debes aplicar buenas prácticas de programación, arquitectura, seguridad, rendimiento, accesibilidad, escalabilidad, mantenibilidad y experiencia de usuario.

No quiero únicamente una demostración visual, un mockup o una aplicación con datos simulados. Quiero una aplicación real, funcional, instalable y preparada para utilizarse diariamente.

---

## 2. Contexto del proyecto

Desarrollar una aplicación llamada provisionalmente **ClimbStrength**, destinada al seguimiento de entrenamientos de gimnasio y escalada.

Inicialmente será utilizada exclusivamente por cuatro personas: yo y tres compañeros con los que entreno.

No se publicará en Google Play ni en la App Store.

Debe desarrollarse como una Progressive Web App (PWA), instalable directamente desde el navegador en dispositivos Android e iOS.

El desarrollo se realizará principalmente desde Windows.

La aplicación debe poder utilizarse con normalidad desde:

- iPhone.
- Android.
- Tablets.
- Navegadores de escritorio.

La experiencia principal debe estar optimizada para teléfonos móviles.

Los costes de infraestructura deben ser de 0 € siempre que el uso se mantenga dentro de los límites de los servicios gratuitos.

No contratar servicios de pago automáticamente.

La aplicación debe permitir registrar entrenamientos, conservar datos históricos, consultar estadísticas, registrar Drop-Sets, gestionar rutinas, controlar la progresión muscular y complementar los entrenamientos de escalada.

---

## 3. Stack tecnológico

Utilizar las siguientes tecnologías:

### Frontend

- Angular.
- Ionic Framework.
- TypeScript en modo estricto.
- Angular Standalone Components.
- Angular Signals.
- RxJS cuando esté justificado.
- Angular Router.
- SCSS.
- Ionic Icons o Lucide Icons.
- Chart.js para gráficas.
- Angular Service Worker y configuración PWA.
- IndexedDB.
- Dexie.js para persistencia local.

### Backend

- Supabase.
- PostgreSQL.
- Supabase Auth.
- Supabase Row Level Security.
- Supabase Storage cuando sea necesario.
- Supabase Edge Functions para operaciones que requieran lógica de servidor.

### Infraestructura

- Cloudflare Pages para hosting.
- GitHub como repositorio privado.
- GitHub Actions para integración continua.
- HTTPS.
- Variables de entorno.
- Entornos de desarrollo y producción separados.

### Testing

- Vitest para pruebas unitarias, siempre que sea compatible con la versión seleccionada de Angular.
- Playwright para pruebas End-to-End.
- Tests de integración.
- Tests de sincronización.
- Tests de persistencia Offline First.

### Evolución futura

Preparar la arquitectura para una posible integración con Capacitor.

No implementar Capacitor ni generar aplicaciones nativas en la primera versión.

Antes de comenzar, comprueba la compatibilidad entre las versiones estables de todas las dependencias. Evita versiones experimentales, obsoletas o incompatibles.

---

## 4. Principios fundamentales

La aplicación debe respetar los siguientes principios:

- Mobile First.
- Offline First.
- Local First.
- Clean Architecture adaptada a Angular.
- Arquitectura organizada por funcionalidades.
- Single Responsibility Principle.
- Separación de responsabilidades.
- Componentes reutilizables.
- Código fuertemente tipado.
- Bajo acoplamiento.
- Alta cohesión.
- Seguridad por defecto.
- Accesibilidad.
- Persistencia fiable.
- Diseño responsive.
- Rendimiento optimizado.
- Progressive Enhancement.

Evitar el uso injustificado de:

- Tipo any.
- Componentes excesivamente grandes.
- Servicios monolíticos.
- Código duplicado.
- Dependencias innecesarias.
- Lógica de negocio dentro de componentes visuales.
- Valores hardcodeados cuando correspondan a configuraciones.
- Abstracciones excesivas que compliquen el mantenimiento.

No introducir complejidad arquitectónica innecesaria para una aplicación inicialmente destinada a cuatro usuarios.

---

## 5. Identidad visual y sistema de diseño

Crear una interfaz moderna, premium, deportiva, minimalista y visualmente atractiva.

Inspirarse en la calidad visual y experiencia de usuario de aplicaciones como:

- Hevy.
- Strong.
- Fitbod.
- Apple Fitness.
- Nike Training Club.
- Strava.

No copiar directamente sus interfaces ni sus elementos protegidos.

### Paleta de colores inicial

Modo oscuro:

- Background: #101215
- Surface: #191C21
- Surface elevated: #252A30
- Primary: #B9F65D
- Primary text: #F5F5F5
- Secondary text: #A1A1AA
- Border: #373D45
- Success: #22C55E
- Warning: #F59E0B
- Error: #EF4444
- Information: #3B82F6

Crear también un modo claro coherente con la identidad visual.

Centralizar todos los colores, espaciados, tipografías, tamaños, sombras, bordes y demás propiedades visuales mediante Design Tokens y CSS Custom Properties.

### Requisitos visuales

- Tarjetas con bordes redondeados.
- Jerarquía visual clara.
- Iconografía consistente.
- Tipografía moderna.
- Animaciones suaves.
- Transiciones entre pantallas.
- Skeleton loaders cuando sean necesarios.
- Estados vacíos bien diseñados.
- Feedback visual al completar una acción.
- Feedback háptico cuando el dispositivo y navegador lo permitan.
- Fotografías de ejercicios.
- Gráficas modernas.
- Botones grandes y cómodos.
- Formularios optimizados para pantallas táctiles.
- Soporte para safe areas de iOS.
- Compatibilidad con diferentes tamaños de pantalla.
- Soporte para preferencias de movimiento reducido.
- Contraste accesible.

La interfaz debe sentirse como una aplicación móvil nativa, no como una página web convencional.

Evitar una interfaz genérica de administración o un diseño basado exclusivamente en componentes Ionic sin personalizar.

---

## 6. Navegación principal

Crear una barra inferior de navegación con cinco secciones:

1. Inicio.
2. Entrenamientos.
3. Calendario.
4. Progreso.
5. Perfil.

La navegación secundaria incluirá el acceso a fichas de ejercicios, detalle de sesiones, configuración y funcionalidades relacionadas.

Durante un entrenamiento activo, priorizar una interfaz específica que facilite el registro rápido de series.

---

## 7. Autenticación y acceso privado

La aplicación será utilizada inicialmente por cuatro usuarios.

Implementar autenticación mediante Supabase Auth.

Requisitos:

- Inicio de sesión.
- Cierre de sesión.
- Recuperación de contraseña.
- Persistencia de sesión.
- Gestión de perfil.
- Registro público deshabilitado.
- Alta de usuarios mediante invitación o creación administrativa.
- Identificación única de cada usuario.
- Datos privados e independientes por usuario.
- Protección de rutas.
- Gestión de sesiones caducadas.

Implementar las políticas Row Level Security necesarias para garantizar que ningún usuario pueda consultar o modificar los datos privados de otro usuario.

No confiar únicamente en validaciones del frontend.

Los registros históricos, estadísticas, entrenamientos, medidas corporales y datos de recuperación de cada usuario deben mantenerse separados.

La URL de la aplicación puede ser accesible públicamente, pero todas las funcionalidades y datos privados deben estar protegidos mediante autenticación y autorización.

Nunca incluir claves service_role, secretos administrativos o claves privadas en el frontend.

---

## 8. Pantalla de inicio

La pantalla de inicio debe mostrar:

- Saludo personalizado.
- Fecha actual.
- Calendario semanal.
- Entrenamiento recomendado para hoy.
- Próximo entrenamiento.
- Último entrenamiento realizado.
- Progreso semanal.
- Número de entrenamientos completados.
- Sesiones de gimnasio.
- Sesiones de escalada.
- Días de descanso.
- Acceso directo para iniciar entrenamiento.
- Acceso a los tres días de la rutina.
- Resumen de evolución.
- Posibilidad de continuar un entrenamiento pendiente.

Ejemplo de presentación:

CLIMBSTRENGTH

Tu entrenamiento

Semana actual

L · M · X · J · V · S · D

Entrenamiento recomendado:

Día 1 — Empuje + cuádriceps

7 ejercicios · 60–75 minutos

[Iniciar entrenamiento]

Día 2 — Pierna + core

Día 3 — Torso + compensatorios

La selección del entrenamiento recomendado debe depender de la planificación del usuario, no de días hardcodeados.

---

## 9. Rutina de entrenamiento inicial

Importar la rutina del PDF adjunto:

Rutina_BasicFit_Escalada_Con_Fotos(1).pdf

La rutina consta de 23 entradas de ejercicios distribuidas en tres sesiones.

Utilizar las fotografías, músculos implicados, descripciones técnicas y errores frecuentes del PDF como contenido inicial.

No modificar los ejercicios, series, repeticiones ni descansos originales sin justificación explícita.

### Día 1 — Empuje + cuádriceps

Objetivo: pecho, hombros, tríceps y cuádriceps.

| Ejercicio | Series | Repeticiones | Descanso |
|---|---:|---|---|
| Press de pecho (máquina o barra) | 3 | 6–10 | 120–180 s |
| Prensa de piernas | 3 | 8–12 | 120–180 s |
| Press inclinado con mancuernas | 2 | 8–12 | 120 s |
| Press militar en máquina | 2 | 8–12 | 120 s |
| Extensión de cuádriceps | 2 | 10–15 | 90 s |
| Elevaciones laterales | 2 | 12–20 | 60–90 s |
| Tríceps en polea | 2 | 10–15 | 60–90 s |

### Día 2 — Pierna completa + core

Objetivo: glúteos, isquiotibiales, cuádriceps, gemelos y abdomen.

| Ejercicio | Series | Repeticiones | Descanso |
|---|---:|---|---|
| Sentadilla búlgara | 3 | 8–12 por pierna | 120 s |
| Peso muerto rumano con mancuernas | 2 | 8–10 | 120 s |
| Curl femoral en máquina | 3 | 10–15 | 90 s |
| Hip thrust en máquina | 2 | 8–12 | 120 s |
| Elevaciones de gemelos | 3 | 12–20 | 60–90 s |
| Crunch abdominal en polea | 3 | 10–15 | 60–90 s |
| Plancha lateral | 2 | 30–45 s por lado | 60 s |

### Día 3 — Torso + compensatorios

Objetivo: pecho, espalda, hombros, brazos y manguito rotador.

| Ejercicio | Series | Repeticiones | Descanso |
|---|---:|---|---|
| Press de pecho en máquina | 3 | 8–12 | 120 s |
| Remo con apoyo de pecho | 2 | 10–12 | 120 s |
| Elevaciones laterales en polea | 2 | 12–20 | 60–90 s |
| Pájaros (reverse pec deck) | 2 | 12–20 | 90 s |
| Press de hombros ligero | 2 | 10–12 | 120 s |
| Tríceps sobre la cabeza en polea | 2 | 10–15 | 90 s |
| Curl de bíceps con mancuernas | 1–2 | 10–15 | 90 s |
| Rotación externa en polea | 2 | 12–15 por brazo | 60 s |
| Elevaciones de rodillas / crunch inverso | 2 | 10–15 | 60 s |

Crear datos seed versionados para cargar esta rutina automáticamente.

Representar los rangos de series, repeticiones y descanso mediante campos independientes.

No almacenar los rangos únicamente como cadenas de texto.

Las 23 entradas pertenecen a la planificación de las sesiones, pero no necesariamente deben representar 23 ejercicios únicos. Reutilizar referencias del catálogo cuando corresponda exactamente a la misma variante de ejercicio.

Diferenciar las variantes de máquina, barra, mancuerna y polea cuando sus cargas no sean directamente comparables.

Cada usuario debe disponer de su propia planificación editable sin afectar a los otros usuarios.

---

## 10. Planificación semanal

Configurar inicialmente la siguiente distribución, basada en el PDF:

- Lunes: gimnasio, día 1 + escalada técnica suave.
- Martes: escalada intensa.
- Miércoles: gimnasio, día 2.
- Jueves: escalada intensa.
- Viernes: gimnasio, día 3.
- Sábado: escalada moderada.
- Domingo: descanso.

Permitir:

- Seleccionar manualmente cualquier día de entrenamiento.
- Cambiar la planificación semanal.
- Reasignar sesiones a otros días.
- Registrar gimnasio y escalada en el mismo día.
- Seguir la rutina de forma secuencial.
- Registrar días de descanso.
- Consultar sesiones pendientes y completadas.
- Modificar las rutinas existentes.
- Modificar el orden y las series planificadas.

No obligar al usuario a seguir días fijos.

La aplicación debe recomendar la siguiente sesión, pero el usuario tendrá siempre la última decisión.

---

## 11. Pantalla de entrenamiento activo

Esta es la funcionalidad principal de la aplicación.

Debe estar especialmente optimizada para registrar datos de forma rápida mientras se entrena.

Al iniciar una sesión mostrar:

- Nombre de la sesión.
- Tiempo transcurrido.
- Número de ejercicios completados.
- Número total de ejercicios.
- Barra de progreso.
- Listado de ejercicios.
- Fotografía de cada ejercicio.
- Series objetivo.
- Repeticiones objetivo.
- Descanso recomendado.
- Datos del entrenamiento anterior.
- Botón para finalizar entrenamiento.

Cada ejercicio debe permitir registrar individualmente:

- Peso.
- Repeticiones.
- Duración, cuando corresponda.
- Número de serie.
- Tipo de serie.
- RIR opcional.
- RPE opcional.
- Lado izquierdo o derecho cuando corresponda.
- Indicador de serie completada.

Ejemplo:

Press de pecho

Objetivo: 3 × 6–10

Descanso: 2–3 minutos

Último entrenamiento: 50 kg × 10 / 8 / 8

| Serie | Peso | Repeticiones | Completada |
|---|---:|---:|---|
| 1 | 50 kg | 10 | Sí |
| 2 | 50 kg | 8 | Sí |
| 3 | 52,5 kg | 7 | No |

Acciones disponibles:

- Añadir serie.
- Eliminar serie.
- Editar serie.
- Marcar serie como completada.
- Desmarcar serie.
- Añadir Drop-Set.
- Seleccionar tipo de serie.
- Consultar técnica.
- Consultar historial del ejercicio.
- Pasar al siguiente ejercicio.
- Finalizar entrenamiento.

Utilizar teclados numéricos apropiados.

Permitir pesos decimales, como 12,5 kg o 52,5 kg.

Mostrar los últimos pesos y repeticiones como referencia visible y facilitar la reutilización explícita de estos valores.

Nunca guardar automáticamente valores de referencia como si el usuario hubiera realizado realmente la serie.

---

## 12. Tipos de ejercicios y unidades de registro

El modelo de datos debe contemplar distintos tipos de ejercicios.

### Ejercicios con máquinas

- Peso seleccionado.
- Repeticiones.

### Ejercicios con mancuernas

- Peso por mancuerna.
- Número de mancuernas cuando corresponda.
- Repeticiones.

### Ejercicios con barra

- Peso total, incluyendo barra según la configuración utilizada.
- Repeticiones.

### Ejercicios con peso corporal

- Repeticiones.
- Lastre opcional.

### Ejercicios isométricos

- Duración en segundos.
- Lastre opcional.

### Ejercicios unilaterales

- Peso.
- Repeticiones o duración.
- Lado izquierdo.
- Lado derecho.

Los cálculos de volumen deben tener en cuenta estas diferencias.

No utilizar una única fórmula universal para todos los tipos de ejercicios.

No comparar directamente el peso seleccionado en máquinas diferentes si no se ha establecido que son comparables.

---

## 13. Drop-Sets

Implementar un sistema completo de Drop-Sets.

Un Drop-Set consiste en realizar una serie inicial con una carga determinada y, posteriormente, realizar una o varias descargas sucesivas de peso con un descanso mínimo entre ellas.

Cada Drop-Set debe estar asociado a una serie principal.

Ejemplo:

Extensión de cuádriceps:

- Serie inicial: 60 kg × 10 repeticiones.
- Descarga 1: 45 kg × 9 repeticiones.
- Descarga 2: 30 kg × 8 repeticiones.
- Descarga 3: 15 kg × 7 repeticiones.

Resultado:

- Repeticiones totales: 34.
- Número de descargas: 3.
- Volumen total: 1.350 kg.

Permitir:

- Añadir cualquier número razonable de descargas.
- Editar individualmente cada descarga.
- Eliminar descargas.
- Registrar peso y repeticiones.
- Registrar opcionalmente si se ha alcanzado el fallo muscular.
- Mostrar el volumen total.
- Mostrar las repeticiones totales.
- Mostrar visualmente la reducción de carga.
- Consultar Drop-Sets anteriores.
- Asociar Drop-Sets a diferentes series de un mismo ejercicio.

El modelo de datos debe conservar todos los segmentos del Drop-Set.

No almacenar únicamente el volumen o las repeticiones totales.

El temporizador normal de descanso debe comenzar cuando termine el Drop-Set completo, no después de cada descarga.

Los Drop-Sets serán opcionales y no estarán activados por defecto.

Dado que la rutina está diseñada para complementar la escalada, no recomendar automáticamente alcanzar el fallo muscular en todos los ejercicios.

---

## 14. Tipos de series

Implementar soporte para:

- Normal.
- Calentamiento.
- Aproximación.
- Drop-Set.
- Al fallo.
- Superserie.
- Rest-Pause.
- AMRAP.

Diseñar el modelo de datos para distinguir:

- Tipo de serie.
- Técnicas de intensidad.
- Segmentos de una serie.
- Indicador de fallo muscular.
- Relación entre ejercicios de una superserie.

Una serie puede tener características que se solapen. Por ejemplo, una serie normal puede realizarse al fallo.

No utilizar un único enum excluyente si impide representar correctamente estas combinaciones.

En las estadísticas, diferenciar las series de calentamiento de las series efectivas.

---

## 15. Temporizador de descanso

Implementar un temporizador automático.

Cuando el usuario complete una serie:

1. Consultar el descanso configurado para ese ejercicio.
2. Iniciar la cuenta atrás.
3. Mostrar el tiempo restante.
4. Notificar cuando finalice.

Permitir:

- Pausar.
- Reanudar.
- Reiniciar.
- Cancelar.
- Añadir 15 segundos.
- Restar 15 segundos.
- Cambiar el tiempo manualmente.
- Activar o desactivar sonidos.
- Activar o desactivar vibración cuando sea compatible.

El temporizador debe basarse en timestamps absolutos para evitar errores cuando la aplicación pase a segundo plano.

No depender exclusivamente de setInterval para determinar el tiempo restante.

Si el usuario bloquea el móvil y vuelve a abrir la aplicación, recalcular el tiempo utilizando el timestamp correspondiente.

Implementar notificaciones cuando el navegador y sistema operativo lo permitan.

No prometer funcionamiento garantizado de alarmas en segundo plano, vibración o notificaciones exactas con la pantalla bloqueada en iOS, porque las PWA tienen restricciones de plataforma.

Mostrar una alternativa visual cuando una capacidad no esté disponible.

---

## 16. Persistencia Offline First

Requisito crítico del proyecto.

La aplicación debe funcionar aunque el usuario no tenga conexión a Internet dentro del gimnasio.

Utilizar IndexedDB mediante Dexie.js.

Guardar localmente:

- Rutinas.
- Catálogo de ejercicios.
- Planificación.
- Sesiones.
- Series.
- Drop-Sets.
- Entrenamientos activos.
- Historial.
- Preferencias.
- Registros de escalada.
- Medidas corporales.
- Operaciones pendientes de sincronización.

Guardar cada modificación relevante durante el entrenamiento.

Si se produce alguno de los siguientes eventos, el entrenamiento debe poder recuperarse:

- Cierre accidental de la aplicación.
- Recarga del navegador.
- Pérdida de conexión.
- Reinicio del dispositivo.
- Cierre de la PWA.
- Agotamiento de batería.

La recuperación estará condicionada a que el sistema operativo no haya eliminado los datos locales.

Implementar guardado atómico de operaciones relacionadas mediante transacciones IndexedDB.

No perder datos si falla la sincronización con el servidor.

La base de datos local será la fuente inmediata de datos para la interfaz.

Las operaciones contra Supabase no deben bloquear el registro de entrenamientos.

---

## 17. Sincronización con Supabase

Implementar sincronización bidireccional entre IndexedDB y PostgreSQL.

Objetivos:

- Conservar los entrenamientos en la nube.
- Recuperar datos al cambiar de móvil.
- Sincronizar diferentes dispositivos del mismo usuario.
- Evitar duplicados.
- Mantener la aplicación operativa sin conexión.

Implementar:

- UUID generados en el cliente.
- Outbox de operaciones pendientes.
- Reintentos automáticos.
- Backoff progresivo.
- Operaciones idempotentes.
- Estado de sincronización.
- Detección de conflictos.
- Versionado de registros.
- Timestamps de creación y modificación.
- Eliminación lógica cuando sea necesaria.
- Sincronización al recuperar conexión.
- Sincronización al abrir la aplicación.
- Sincronización al recuperar el foco.
- Sincronización manual.

Diseñar una estrategia explícita de resolución de conflictos.

No utilizar Last Write Wins de forma indiscriminada para sobrescribir entrenamientos completos o descartar series.

Evitar que datos de una cuenta permanezcan accesibles cuando otro usuario inicia sesión en el mismo dispositivo.

Mostrar al usuario estados como:

- Guardado en el dispositivo.
- Pendiente de sincronizar.
- Sincronizando.
- Sincronizado.
- Error de sincronización.

Contemplar que la autenticación inicial requiere conexión a Internet.

Si una sesión caduca mientras el usuario está entrenando sin conexión, conservar los datos y solicitar autenticación cuando sea necesario sincronizar, sin eliminar los registros pendientes.

No depender de Background Sync, ya que no está disponible de forma uniforme en iOS.

---

## 18. Historial de entrenamientos

Crear una sección de historial integrada con el calendario.

Cada sesión debe conservar:

- Identificador.
- Usuario propietario.
- Fecha.
- Hora de inicio.
- Hora de finalización.
- Duración.
- Rutina utilizada.
- Ejercicios realizados.
- Series.
- Pesos.
- Repeticiones.
- Drop-Sets.
- RIR.
- RPE.
- Volumen cuando corresponda.
- Estado de finalización.

Permitir consultar:

- Historial completo.
- Entrenamientos por fecha.
- Entrenamientos por ejercicio.
- Entrenamientos por tipo de sesión.
- Detalle individual de cada sesión.

Diferenciar entre:

- Entrenamiento activo.
- Entrenamiento completado.
- Entrenamiento incompleto.
- Entrenamiento cancelado.

El historial debe mantenerse aunque se modifique posteriormente la rutina.

Los datos históricos deben conservar una copia de la configuración utilizada en el momento del entrenamiento.

---

## 19. Calendario

Implementar una pantalla con vistas:

- Semanal.
- Mensual.

Mostrar visualmente:

- Entrenamientos de gimnasio.
- Sesiones de escalada.
- Días de descanso.
- Entrenamientos completados.
- Entrenamientos pendientes.

Utilizar colores e iconos consistentes para diferenciar los tipos de actividad.

Al seleccionar una fecha mostrar las actividades planificadas y realizadas.

Permitir que existan varias actividades el mismo día.

Respetar la zona horaria del usuario y evitar errores de fecha provocados por conversiones UTC.

---

## 20. Estadísticas y progreso

Implementar una pantalla de estadísticas globales y estadísticas individuales por ejercicio.

### Estadísticas globales

- Número de entrenamientos.
- Entrenamientos por semana.
- Entrenamientos por mes.
- Duración total.
- Series efectivas.
- Repeticiones totales.
- Volumen total cuando sea comparable.
- Frecuencia de entrenamiento.
- Distribución por grupos musculares.
- Récords personales.

### Estadísticas por ejercicio

- Peso máximo registrado.
- Evolución del peso.
- Evolución de repeticiones.
- Evolución del volumen.
- Mejor serie.
- Récord personal.
- Historial cronológico.
- 1RM estimado cuando el tipo de ejercicio lo permita.

### Filtros temporales

- Semana.
- Mes.
- Tres meses.
- Seis meses.
- Año.
- Todo el historial.

Utilizar Chart.js para representar gráficas de manera moderna, responsive y accesible.

Las gráficas deben mostrar estados vacíos cuando todavía no existan datos suficientes.

No introducir datos ficticios en producción.

Los cálculos deben realizarse mediante funciones puras y verificables con tests unitarios.

Excluir series de calentamiento de las estadísticas de series efectivas cuando corresponda.

---

## 21. Motor de sobrecarga progresiva

Implementar un motor determinista de recomendaciones.

No utilizar inteligencia artificial para cálculos que puedan resolverse mediante reglas de negocio.

Utilizar el método de progresión doble del PDF.

Reglas generales:

1. Obtener el rango objetivo de repeticiones.
2. Consultar las series efectivas del último entrenamiento comparable.
3. Comprobar si se ha alcanzado el límite superior del rango en todas las series objetivo.
4. Considerar el RIR cuando esté disponible.
5. Si se cumplen las condiciones, sugerir un pequeño incremento de carga de aproximadamente un 2–5 %.
6. Si no se cumplen, sugerir mantener el peso.
7. Si existe una caída persistente de rendimiento, sugerir revisar la carga o recuperación.
8. No modificar automáticamente el entrenamiento planificado.

Ejemplo:

Press de pecho:

Objetivo: 3 × 8–12.

Entrenamiento anterior:

- 50 kg × 12.
- 50 kg × 12.
- 50 kg × 12.

Recomendación:

Puedes valorar aumentar a 52,5 kg si mantienes buena técnica y suficiente margen de esfuerzo.

El algoritmo debe considerar los incrementos de carga disponibles y no recomendar pesos imposibles de seleccionar.

Excluir las descargas de Drop-Sets como criterio principal de progresión convencional.

No utilizar únicamente el peso máximo como indicador de mejora.

Mostrar al usuario el motivo de cada recomendación.

---

## 22. Biblioteca de ejercicios

Crear una biblioteca basada en los ejercicios del PDF.

Cada ficha debe contener:

- Nombre.
- Fotografía.
- Grupo muscular principal.
- Músculos secundarios.
- Equipamiento.
- Tipo de ejercicio.
- Descripción.
- Instrucciones de ejecución.
- Errores frecuentes.
- Series recomendadas.
- Repeticiones recomendadas.
- Descanso recomendado.
- Alternativas de ejercicio cuando exista información validada.
- Acceso a estadísticas personales.
- Acceso al historial.

Extraer las fotografías del PDF adjunto, preferiblemente a partir de las imágenes originales incrustadas.

Optimizar las imágenes:

- Formato WebP o equivalente.
- Tamaño adecuado.
- Compresión.
- Lazy loading.
- Nombres descriptivos.

No utilizar capturas completas de páginas como fotografías de ejercicios cuando sea posible extraer o recortar correctamente las imágenes.

El PDF indica que las fotografías son imágenes de referencia generadas para la guía. Tratarlas como material orientativo, no como demostraciones clínicas o biomecánicas verificadas.

Si alguna fotografía no puede extraerse correctamente, utilizar un placeholder identificado y documentar el problema. No inventar una fotografía ni afirmar que procede del PDF.

Implementar una representación visual de los grupos musculares implicados.

---

## 23. Registro de escalada

Implementar una sección específica para registrar sesiones de escalada.

Permitir introducir:

- Fecha.
- Hora.
- Duración.
- Modalidad.
- Intensidad.
- Esfuerzo percibido.
- Sensaciones.
- Molestias opcionales.
- Estado de recuperación percibido.

Modalidades iniciales:

- Búlder.
- Escalada deportiva.
- Entrenamiento técnico.
- Otra.

Intensidades:

- Suave.
- Moderada.
- Intensa.

Integrar las sesiones de escalada en:

- Calendario.
- Historial.
- Resumen semanal.
- Estadísticas.
- Control de fatiga.

No mezclar el volumen de gimnasio y el esfuerzo de escalada en una única métrica sin justificar su significado.

---

## 24. Control de fatiga y recuperación

La aplicación está diseñada para usuarios que pueden practicar escalada entre cuatro y cinco días semanales, además de gimnasio.

Implementar herramientas de seguimiento de:

- Esfuerzo percibido.
- RIR.
- RPE.
- Sensaciones generales.
- Fatiga percibida.
- Molestias.
- Evolución del rendimiento.
- Frecuencia de entrenamiento.
- Días de descanso.

Prestar especial atención a los siguientes grupos musculares y zonas:

- Antebrazos.
- Dedos.
- Bíceps.
- Dorsales.
- Codos.
- Hombros.

Ejemplo de recomendación:

Has registrado una sesión intensa de escalada ayer. Si hoy entrenas torso y notas fatiga en bíceps o antebrazos, valora reducir el volumen o mantener la carga.

No presentar estimaciones subjetivas como mediciones reales de recuperación fisiológica.

No realizar diagnósticos médicos.

No modificar automáticamente rutinas ni cargas.

Las recomendaciones deben ser explicables y opcionales.

---

## 25. Seguimiento corporal

Implementar una sección dentro del perfil para registrar:

- Peso corporal.
- Altura.
- IMC calculado.
- Porcentaje de grasa corporal introducido manualmente.
- Fecha de medición.

Mostrar:

- Evolución del peso.
- Evolución del porcentaje de grasa.
- Evolución del IMC.
- Historial de mediciones.

Permitir registrar varias mediciones a lo largo del tiempo.

Diferenciar datos medidos de datos calculados.

No estimar automáticamente el porcentaje de grasa corporal a partir del IMC.

No incluir fotografías de evolución corporal, ya que están fuera del alcance solicitado.

---

## 26. Inteligencia artificial

Preparar una futura sección denominada AI Training Coach.

La integración de IA debe ser una funcionalidad opcional, desactivada inicialmente para mantener los costes en 0 €.

Cuando se habilite, podrá realizar:

- Análisis semanal de entrenamientos.
- Análisis mensual.
- Identificación de posibles estancamientos.
- Comparación de tendencias.
- Sugerencias de progresión.
- Sugerencias orientativas de adaptación de rutinas.
- Respuestas a preguntas sobre entrenamientos anteriores.
- Sugerencias de ejercicios alternativos.
- Análisis conjunto de gimnasio y escalada.

Ejemplo:

Has completado tres sesiones de gimnasio y cuatro sesiones de escalada esta semana. Tu rendimiento en prensa de piernas ha mejorado, pero las repeticiones del curl de bíceps han disminuido durante dos sesiones consecutivas. Valora mantener la carga hasta que recuperes rendimiento.

Requisitos técnicos:

- Integración mediante backend seguro o Supabase Edge Functions.
- Nunca exponer la API Key en el frontend.
- Provider de IA desacoplado.
- Feature Flag.
- Límites de consumo.
- Control de errores.
- Consentimiento del usuario para enviar sus datos a proveedores externos.
- Enviar únicamente los datos necesarios.

No utilizar IA para:

- Persistencia.
- Sincronización.
- Temporizadores.
- Cálculos matemáticos.
- Validación de datos.
- Cálculo de estadísticas básicas.

La aplicación debe funcionar completamente aunque la IA esté desactivada.

---

## 27. Integración con aplicaciones de salud y wearables

Preparar interfaces de dominio y adaptadores para una posible integración futura con:

- Apple HealthKit.
- Android Health Connect.
- Apple Watch.
- Wear OS.
- Huawei Health.

La aplicación inicial será una PWA.

No implementar integraciones falsas ni simular compatibilidad con APIs nativas que no están disponibles desde el navegador.

HealthKit y Health Connect requerirán una integración nativa o un puente compatible en una fase futura.

La integración con Huawei Health dependerá de las APIs, permisos y dispositivos disponibles.

No introducir Capacitor únicamente para estas funcionalidades en la versión inicial.

---

## 28. Perfil y ajustes

Crear una sección de perfil que permita gestionar:

- Nombre.
- Cuenta.
- Objetivos físicos.
- Peso corporal.
- Altura.
- Medidas corporales.
- Unidades de medida.
- Idioma.
- Modo oscuro.
- Modo claro.
- Tema del sistema.
- Preferencias de descanso.
- Sonidos.
- Vibración.
- Notificaciones compatibles.
- Configuración semanal.
- Estado de sincronización.
- Copias de seguridad mediante sincronización.
- Cierre de sesión.

Utilizar español como idioma inicial.

Preparar la arquitectura para internacionalización futura.

Utilizar kilogramos como unidad predeterminada.

Preparar soporte para libras sin alterar los datos históricos.

Almacenar las unidades internamente de forma consistente y realizar conversiones únicamente cuando corresponda.

---

## 29. Arquitectura del frontend

Utilizar una arquitectura organizada por funcionalidades, con separación entre dominio, datos y presentación cuando esté justificado.

Estructura orientativa:

    src/
      app/
        core/
          auth/
          config/
          database/
          sync/
          guards/
          interceptors/
          notifications/
          error-handling/

        shared/
          components/
          directives/
          pipes/
          utils/
          models/
          design-system/

        features/
          home/
          auth/
          workouts/
          routines/
          exercises/
          calendar/
          history/
          progress/
          climbing/
          recovery/
          body-measurements/
          ai-coach/
          profile/
          settings/

        domain/
          entities/
          repositories/
          use-cases/
          services/

        data/
          local/
          remote/
          mappers/
          repositories/

        app.component.ts
        app.config.ts
        app.routes.ts

      assets/
        exercises/
        icons/
        illustrations/
        i18n/

      environments/
      styles/

      manifest.webmanifest
      ngsw-config.json

La estructura puede ajustarse si existe una alternativa mejor justificada.

Mantener las dependencias del dominio independientes de Angular, Ionic, Supabase y Dexie siempre que sea razonable.

Utilizar interfaces de repositorio para desacoplar la lógica de negocio de la persistencia.

Utilizar Signals para estado reactivo de interfaz.

No incorporar NgRx si Angular Signals y servicios acotados resultan suficientes.

---

## 30. Modelo de datos

Diseñar un modelo relacional consistente.

Entidades principales:

### UserProfile

- id.
- authUserId.
- displayName.
- createdAt.
- updatedAt.

### Exercise

- id.
- name.
- description.
- exerciseType.
- equipmentType.
- primaryMuscles.
- secondaryMuscles.
- instructions.
- commonMistakes.
- imagePath.
- trackingMode.
- laterality.
- weightConvention.
- createdAt.
- updatedAt.

### Routine

- id.
- userId.
- name.
- description.
- createdAt.
- updatedAt.

### RoutineDay

- id.
- routineId.
- name.
- description.
- position.
- estimatedDuration.

### RoutineExercise

- id.
- routineDayId.
- exerciseId.
- position.
- minSets.
- maxSets.
- minReps.
- maxReps.
- minDurationSeconds.
- maxDurationSeconds.
- minRestSeconds.
- maxRestSeconds.
- targetRirMin.
- targetRirMax.

### WeeklyPlan

- id.
- userId.
- dayOfWeek.
- activityType.
- routineDayId.
- position.

### WorkoutSession

- id.
- userId.
- routineDayId.
- routineNameSnapshot.
- sessionNameSnapshot.
- startedAt.
- finishedAt.
- durationSeconds.
- status.
- createdAt.
- updatedAt.
- version.

### WorkoutExercise

- id.
- workoutSessionId.
- exerciseId.
- exerciseNameSnapshot.
- position.
- plannedSetsSnapshot.
- plannedRepsSnapshot.
- plannedRestSnapshot.
- trackingModeSnapshot.
- weightConventionSnapshot.
- status.

### ExerciseSet

- id.
- workoutExerciseId.
- position.
- setCategory.
- intensityTechnique.
- weight.
- reps.
- durationSeconds.
- side.
- rir.
- rpe.
- reachedFailure.
- completed.
- completedAt.
- createdAt.
- updatedAt.
- version.

### DropSegment

- id.
- exerciseSetId.
- position.
- weight.
- reps.
- reachedFailure.
- completed.
- createdAt.
- updatedAt.

### SetSegment

Entidad para representar segmentos de Rest-Pause u otras técnicas cuando corresponda.

### SupersetGroup

Entidad para agrupar ejercicios o series pertenecientes a una superserie.

### ClimbingSession

- id.
- userId.
- date.
- durationMinutes.
- climbingType.
- intensity.
- rpe.
- perceivedFatigue.
- discomfort.
- observations.
- createdAt.
- updatedAt.

### RecoveryEntry

- id.
- userId.
- date.
- perceivedFatigue.
- perceivedRecovery.
- discomfortAreas.
- createdAt.
- updatedAt.

### BodyMeasurement

- id.
- userId.
- weight.
- height.
- bodyFatPercentage.
- measuredAt.
- createdAt.
- updatedAt.

### UserPreferences

- id.
- userId.
- theme.
- language.
- weightUnit.
- soundEnabled.
- vibrationEnabled.
- notificationsEnabled.
- defaultRestSeconds.

### SyncOperation

Entidad local para operaciones de sincronización.

- id.
- userId.
- entityType.
- entityId.
- operationType.
- payload.
- retryCount.
- status.
- createdAt.
- lastAttemptAt.

Añadir los campos adicionales que sean imprescindibles para garantizar consistencia, autorización y sincronización.

Utilizar UUID.

Crear claves primarias, claves foráneas, restricciones, índices y validaciones.

Utilizar tipos numéricos apropiados para pesos decimales.

Crear migraciones SQL versionadas.

No almacenar todas las entidades en una única columna JSON.

No duplicar estadísticas derivadas innecesariamente si pueden calcularse de manera eficiente.

---

## 31. Seguridad

Implementar seguridad desde el inicio.

Requisitos:

- Row Level Security en todas las tablas privadas.
- Verificación de propiedad de los registros.
- Autorización de entidades relacionadas.
- Validación frontend.
- Validación backend.
- Restricciones en base de datos.
- Sanitización cuando corresponda.
- Protección contra acceso horizontal no autorizado.
- Gestión segura de tokens.
- No exponer secretos.
- No registrar contraseñas ni tokens en logs.
- Evitar datos personales en mensajes de error.
- Protección frente a XSS.
- Content Security Policy compatible con la aplicación.
- Configuración CORS adecuada.
- Separación de configuraciones por entorno.

Crear tests que demuestren que un usuario no puede leer, modificar o eliminar registros de otro usuario, incluso realizando peticiones directas al backend.

Para registros hijos como ExerciseSet o DropSegment, comprobar que el propietario de la sesión padre corresponde al usuario autenticado.

La seguridad no debe depender únicamente de ocultar botones o rutas.

---

## 32. Requisitos PWA

La aplicación debe ser instalable en Android e iOS.

Configurar:

- Web App Manifest.
- Service Worker.
- Iconos de aplicación.
- Iconos maskable.
- Apple Touch Icon.
- Nombre de aplicación.
- Nombre corto.
- Theme color.
- Background color.
- Display standalone.
- Start URL.
- Scope correcto.
- Caché de recursos estáticos.
- Caché de fotografías.
- Página o estado offline.
- Estrategia de actualización.
- HTTPS.

### iOS

Garantizar:

- Compatibilidad con Safari.
- Instalación mediante Añadir a pantalla de inicio.
- Safe areas.
- Interfaz sin elementos cortados.
- Comportamiento correcto del teclado virtual.
- Persistencia local.
- Gestión adecuada de viewport.
- Funcionamiento en modo standalone.

### Android

Garantizar:

- Compatibilidad con Chrome.
- Instalación como PWA.
- Iconos adaptativos.
- Modo standalone.
- Correcta gestión del botón atrás.
- Comportamiento adecuado del teclado virtual.

Implementar detección de capacidades del navegador.

No asumir que todas las APIs web están disponibles en todas las plataformas.

Mostrar instrucciones de instalación apropiadas para cada dispositivo.

No utilizar beforeinstallprompt como único mecanismo de instalación, ya que iOS no lo soporta de la misma manera.

---

## 33. Gestión de actualizaciones

La aplicación debe actualizarse desde el hosting sin necesidad de descargar manualmente nuevas versiones.

Implementar:

- Detección de nuevas versiones.
- Notificación de actualización disponible.
- Activación segura de nuevas versiones.
- Gestión de cachés.
- Migraciones de IndexedDB.
- Compatibilidad entre versiones.
- Prevención de pérdida de datos.

Si existe un entrenamiento activo, no forzar una recarga que pueda interrumpirlo.

Permitir actualizar cuando el usuario termine la sesión.

---

## 34. Rendimiento

Optimizar especialmente para dispositivos móviles.

Aplicar:

- Lazy loading de rutas.
- Carga diferida de gráficas.
- Optimización de imágenes.
- Reducción de tamaño de bundles.
- Consultas eficientes.
- Índices IndexedDB.
- Índices PostgreSQL.
- Renderizado eficiente.
- Paginación de historiales cuando sea necesario.
- Memoización de cálculos costosos.
- Evitar suscripciones y listeners innecesarios.
- Liberación de recursos correctamente.

La interacción de registrar una serie debe ser inmediata.

No esperar una respuesta del servidor para actualizar visualmente el entrenamiento.

Evitar animaciones que perjudiquen la fluidez.

---

## 35. Testing

Crear pruebas unitarias, de integración y End-to-End.

### Casos de prueba prioritarios

- Inicio de sesión.
- Protección de rutas.
- Separación de usuarios.
- Carga de la rutina inicial.
- Comprobación de las 23 entradas de ejercicios.
- Inicio de entrenamiento.
- Registro de series.
- Pesos decimales.
- Ejercicios unilaterales.
- Ejercicios isométricos.
- Drop-Sets.
- Superseries.
- Rest-Pause.
- Cálculo de volumen.
- Cálculo de repeticiones.
- Récords personales.
- Progresión doble.
- Temporizador.
- Persistencia local.
- Cierre inesperado de aplicación.
- Recuperación de entrenamiento activo.
- Entrenamiento sin conexión.
- Sincronización posterior.
- Reintentos.
- Conflictos.
- Prevención de duplicados.
- Cambio de usuario.
- Actualización de PWA.
- Migración de base de datos.
- Row Level Security.

Probar errores de red, pérdida de conexión y respuestas inesperadas.

Utilizar Playwright con tamaños de pantalla móviles representativos.

Probar WebKit y Chromium.

No afirmar que una prueba con WebKit de escritorio equivale completamente a una prueba en un iPhone físico.

Documentar las verificaciones manuales necesarias en dispositivos reales.

---

## 36. Despliegue e infraestructura

Preparar el despliegue utilizando:

- GitHub privado.
- Cloudflare Pages.
- Supabase.
- GitHub Actions.

Crear:

- Configuración de compilación.
- Variables de entorno.
- Archivo .env.example cuando corresponda.
- Scripts de inicialización.
- Migraciones SQL.
- Datos seed.
- Pipeline de CI.
- Documentación de despliegue.
- Documentación de creación de los cuatro usuarios.

No desplegar públicamente ni crear servicios externos sin autorización expresa.

No contratar dominios ni planes de pago.

Verificar los límites vigentes de los planes gratuitos antes del despliegue.

Documentar posibles restricciones, suspensiones por inactividad, límites de almacenamiento, transferencia y ejecución.

---

## 37. Documentación

Crear y mantener:

    README.md
    ARCHITECTURE.md
    ROADMAP.md
    CONTRIBUTING.md
    docs/
      requirements.md
      database.md
      offline-first.md
      synchronization.md
      security.md
      deployment.md
      testing.md
      design-system.md
      pwa-installation.md
      decisions/

Documentar decisiones arquitectónicas mediante ADR cuando sean relevantes.

Incluir:

- Cómo instalar dependencias.
- Cómo ejecutar el proyecto.
- Cómo configurar Supabase.
- Cómo aplicar migraciones.
- Cómo cargar la rutina.
- Cómo ejecutar tests.
- Cómo compilar producción.
- Cómo desplegar.
- Cómo instalar la aplicación en Android.
- Cómo instalar la aplicación en iPhone.
- Cómo crear usuarios privados.
- Cómo gestionar actualizaciones.
- Cómo diagnosticar errores de sincronización.

Toda la documentación funcional debe estar en español.

El código, nombres de clases, métodos, interfaces, variables, tablas y comentarios técnicos pueden estar en inglés.

---

## 38. Plan de implementación

No intentes desarrollar todas las funcionalidades de golpe.

Divide el desarrollo en fases verificables.

### Fase 1 — MVP funcional

- Inicialización de Angular e Ionic.
- Arquitectura base.
- Design System.
- Navegación.
- Configuración PWA.
- Supabase Auth.
- Base de datos local.
- Base de datos remota.
- Seguridad RLS.
- Importación de los 23 ejercicios.
- Configuración de las tres sesiones.
- Selección de entrenamiento.
- Registro de pesos y repeticiones.
- Registro de series.
- Drop-Sets.
- Persistencia automática.
- Recuperación de sesión activa.
- Historial básico.
- Sincronización básica segura.

### Fase 2 — Experiencia de usuario

- Temporizador.
- Calendario.
- Planificación semanal.
- Biblioteca de ejercicios.
- Fotografías del PDF.
- Fichas técnicas.
- Edición de rutinas existentes.
- Series personalizadas.
- Tipos de series avanzadas.
- Modo oscuro y claro.
- Refinamiento de interfaz.
- Mejoras de accesibilidad.

### Fase 3 — Estadísticas avanzadas

- Gráficas.
- Estadísticas individuales.
- Estadísticas globales.
- Récords personales.
- Cálculos de volumen.
- 1RM estimado.
- Motor de progresión.
- Distribución muscular.

### Fase 4 — Escalada y recuperación

- Registro de escalada.
- Intensidad.
- RIR.
- RPE.
- Control de fatiga.
- Seguimiento de recuperación.
- Medidas corporales.
- Estadísticas conjuntas.

### Fase 5 — Robustez y despliegue

- Sincronización bidireccional completa.
- Resolución de conflictos.
- Copias de seguridad mediante sincronización.
- Migraciones.
- Seguridad avanzada.
- Testing completo.
- Auditoría de rendimiento.
- Verificaciones en iOS y Android.
- Preparación de despliegue.
- Documentación final.

### Fase 6 — Funcionalidades futuras opcionales

- AI Training Coach.
- Adaptadores para APIs nativas de salud.
- Integración con wearables cuando sea viable.
- Posible integración con Capacitor.

La fase 6 no debe generar costes ni dependencias nativas durante el desarrollo inicial.

---

## 39. Funcionalidades excluidas

No implementar las funcionalidades del apartado denominado "14. Otras sugerencias interesantes" de la propuesta original como ampliaciones independientes.

En concreto, quedan fuera del alcance:

- Sustitución automática de ejercicios cuando una máquina está ocupada.
- Registro de posición del asiento de máquinas.
- Reordenación de ejercicios durante una sesión activa como funcionalidad adicional.
- Notas personales independientes por ejercicio.
- Exportación CSV.
- Exportación JSON.
- Creación de nuevas rutinas completamente personalizadas.
- Modo específico de adaptación para principiantes.
- Widgets de pantalla de inicio.
- Fotografías de evolución corporal.
- Importación automática de nuevas rutinas desde PDF mediante IA.
- Compartir rutinas con amigos.
- Logros.
- Insignias.
- Retos grupales.
- Clasificaciones sociales.
- Rankings entre usuarios.

Tampoco implementar funcionalidades sociales adicionales no incluidas en la propuesta inicial.

No eliminar funcionalidades que aparezcan en otros apartados principales de la propuesta original, aunque también estuvieran mencionadas en el apartado 14.

Por tanto, sí deben mantenerse:

- Referencia a pesos anteriores.
- Recuperación de entrenamientos interrumpidos.
- Edición de las rutinas existentes.
- Modificación del orden planificado de ejercicios.
- Comparación con entrenamientos anteriores.
- Estadísticas mensuales.
- Informes periódicos cuando se habilite AI Training Coach.

No ampliar el alcance sin autorización.

---

## 40. Criterios de aceptación

La aplicación se considerará funcional cuando:

1. Pueda instalarse como PWA en Android e iPhone.
2. No requiera publicación en tiendas de aplicaciones.
3. Los cuatro usuarios puedan acceder mediante cuentas independientes.
4. Los registros de cada usuario estén protegidos.
5. Los tres entrenamientos estén configurados correctamente.
6. Las 23 entradas de ejercicios coincidan con el PDF.
7. Se puedan registrar pesos y repeticiones por serie.
8. Se puedan registrar ejercicios isométricos.
9. Se puedan registrar ejercicios unilaterales.
10. Se puedan registrar Drop-Sets completos.
11. Los datos se guarden automáticamente.
12. Sea posible recuperar entrenamientos interrumpidos.
13. Sea posible entrenar sin conexión después de la configuración inicial.
14. Los datos se sincronicen correctamente al recuperar conexión.
15. Exista un historial real de entrenamientos.
16. Existan estadísticas calculadas a partir de registros reales.
17. El temporizador funcione correctamente dentro de las capacidades de la plataforma.
18. El calendario permita consultar actividades.
19. Sea posible registrar escalada.
20. Exista seguimiento de fatiga percibida y medidas corporales.
21. La interfaz sea moderna, responsive y accesible.
22. Existan pruebas automatizadas para las funcionalidades críticas.
23. No existan secretos expuestos en el frontend.
24. El proyecto esté documentado.
25. La aplicación pueda funcionar sin servicios de IA de pago.

---

## 41. Instrucciones de trabajo para Codex

Antes de escribir código:

1. Inspecciona el repositorio y su estado actual.
2. Revisa el PDF adjunto.
3. Comprueba las herramientas instaladas.
4. Identifica las versiones compatibles de las dependencias.
5. Define la arquitectura.
6. Diseña el modelo de datos.
7. Identifica riesgos técnicos.
8. Crea un roadmap.
9. Establece los criterios de aceptación.
10. Documenta las decisiones relevantes.

Después, comienza la implementación real de la fase 1.

No te limites a responder con una propuesta teórica.

Crea los archivos necesarios, instala las dependencias compatibles, implementa los componentes y ejecuta las comprobaciones disponibles.

Antes de finalizar cada fase:

- Ejecuta los tests.
- Ejecuta el linter.
- Comprueba los tipos.
- Compila la aplicación.
- Revisa errores.
- Corrige los problemas detectados.
- Actualiza la documentación.
- Registra el progreso en ROADMAP.md.
- Identifica funcionalidades pendientes.
- Documenta las limitaciones reales.

No utilices mocks como implementación definitiva.

Los mocks podrán utilizarse exclusivamente para testing o desarrollo provisional debidamente identificado.

No afirmes que una funcionalidad está completada si no se encuentra implementada y verificable.

No realices cambios destructivos en infraestructura ni bases de datos de producción.

No solicites confirmación para cada decisión técnica menor. Toma decisiones razonables, documentándolas cuando sean relevantes.

Solicita autorización antes de realizar acciones que impliquen costes, despliegues externos, exposición de información privada o cambios irreversibles.

Prioriza siempre:

1. Integridad de los datos.
2. Seguridad.
3. Experiencia de usuario.
4. Funcionamiento Offline First.
5. Correctitud funcional.
6. Mantenibilidad.
7. Rendimiento.
8. Escalabilidad.

## Objetivo final

Construir una PWA deportiva privada, profesional, moderna, fiable y visualmente atractiva, que pueda instalarse gratuitamente en Android e iPhone y utilizarse diariamente para registrar entrenamientos de gimnasio y escalada.

La experiencia de usuario debe ser comparable a una aplicación comercial de calidad, manteniendo una arquitectura proporcionada al tamaño del proyecto.

Comienza analizando el repositorio, creando la documentación inicial y desarrollando la fase 1.
