# GymRoutine — F3.5: Rediseño específico de la pestaña Progreso

La aplicación ha mejorado visualmente después del rediseño de F3.5, pero sigo sin estar satisfecho con la pestaña Progreso.

Actualmente parece un dashboard web administrativo con gráficas y listados de datos, en lugar de una aplicación deportiva premium.

Quiero realizar un rediseño profundo de esta pantalla, conservando todas las funcionalidades, estadísticas y algoritmos existentes.

## 1. Referencias y contexto

Antes de comenzar, revisa:

- AGENTS.md.
- REQUIREMENTS.md.
- ARCHITECTURE.md.
- ROADMAP.md.
- docs/design/UI-SPECIFICATION.md.
- docs/design/design-tokens.json.
- docs/design/prototype.html.
- docs/design/mockups/progress.png.
- Los componentes actuales de la sección Progreso.
- Las capturas adjuntas de la implementación actual.

Mantén la identidad visual aprobada en F3.5 y utiliza los componentes compartidos del resto de GymRoutine.

Las referencias visuales deben respetarse como especificaciones de diseño, no únicamente como inspiración.

## 2. Problemas actuales que debes corregir

- Demasiadas gráficas visibles simultáneamente.
- Desplazamiento vertical excesivo.
- Gráficas demasiado altas para la información representada.
- Etiquetas que se cortan o desbordan horizontalmente.
- Fechas en formato ISO.
- Nombres de ejercicios excesivamente largos.
- Información técnica concatenada en las etiquetas.
- Desplegables HTML con triángulos predeterminados.
- Listados musculares que incluyen numerosos registros con cero series.
- Récords personales presentados como bloques de texto.
- Falta de jerarquía visual.
- Información redundante.
- Formato poco cuidado de números y unidades.
- Gráficas con escasos datos que ocupan demasiado espacio.
- Falta de iconografía y elementos visuales.
- Apariencia genérica de dashboard web.

No quiero que te limites a modificar colores, bordes y márgenes. Quiero reorganizar visualmente toda la experiencia de Progreso.

## 3. Identidad visual

Mantén los Design Tokens existentes.

Como referencia:

- Background: #101215.
- Surface: #191C21.
- Elevated surface: #252A30.
- Accent: #B9F65D.
- Primary text: #F5F5F5.
- Secondary text: #A1A1AA.
- Border: #373D45.

Utiliza:

- Márgenes laterales de aproximadamente 16–20 px.
- Separación entre secciones de 24 px.
- Separación entre tarjetas de 10–12 px.
- Padding interno de 16 px.
- Bordes redondeados de 16–20 px.
- Tipografía con jerarquía clara.
- Iconografía consistente.
- Sombras y bordes discretos.
- Valores estadísticos destacados.
- Espacios visuales suficientes.

Utiliza el verde lima exclusivamente para acciones importantes, indicadores activos y tendencias destacadas.

No sobrecargues la interfaz con este color.

Respeta el modo claro y oscuro.

## 4. Organización general de Progreso

Reorganiza la pantalla en el siguiente orden:

1. Cabecera.
2. Selector temporal.
3. Selector de ejercicio.
4. Resumen de métricas.
5. Actividad y evolución.
6. Distribución muscular.
7. Récords personales.
8. Accesos a estadísticas detalladas.

La pantalla principal debe funcionar como un resumen visual.

No debe mostrar simultáneamente todas las estadísticas disponibles.

Aplica Progressive Disclosure: mostrar inicialmente la información esencial y permitir acceder a los detalles cuando el usuario lo solicite.

Considera utilizar vistas secundarias, tabs internos, bottom sheets o modales para las estadísticas detalladas.

## 5. Cabecera y filtros

Mantén una cabecera limpia:

ESTADÍSTICAS

Tu progreso

Cada entrenamiento cuenta.

Rediseña el selector temporal como un segmented control moderno:

- Semana.
- Mes.
- 3 meses.
- 6 meses.
- Año.
- Todo.

El periodo seleccionado debe destacarse con un fondo discreto y texto verde lima.

Sustituye el desplegable actual de Filtrar por ejercicio por un selector visual:

[Icono de mancuerna] Todos los ejercicios [Chevron]

Al pulsarlo, abrir un selector cómodo para dispositivos móviles con los ejercicios disponibles.

Permitir volver a Todos los ejercicios.

No utilizar desplegables HTML nativos sin personalización visual.

## 6. Tarjetas de resumen

Mostrar inicialmente cuatro métricas principales en una cuadrícula de dos columnas:

- Entrenamientos.
- Series efectivas.
- Volumen externo.
- Tiempo entrenado.

Cada tarjeta debe contener:

- Icono identificativo.
- Nombre de la métrica.
- Valor principal destacado.
- Unidad de medida.
- Indicador secundario cuando exista información relevante.

Ejemplo:

Entrenamientos

3

+3 respecto al periodo anterior

Volumen externo

2.180 kg

Carga acumulada

Tiempo entrenado

12 min

Tiempo total

Evitar mostrar decimales innecesarios.

Utilizar Intl.NumberFormat y formatos localizados en español.

Ejemplos:

- 2180 → 2.180 kg.
- 66.67 → 66,7 kg.
- 12.33 minutos → 12 min o 12 min 20 s.
- 2026-11-29 → 29 nov. 2026.

Las unidades deben diferenciarse visualmente del valor principal.

Las métricas adicionales actualmente disponibles deben conservarse, pero trasladarse a una vista secundaria de estadísticas detalladas.

## 7. Rediseño de gráficas

Mantén Chart.js y los cálculos estadísticos existentes.

Rediseña completamente su presentación.

Requisitos:

- Gráficas adaptadas a dispositivos móviles.
- Altura proporcionada a la cantidad de información.
- Líneas de cuadrícula discretas.
- Tipografía legible.
- Barras redondeadas.
- Líneas suaves sin distorsionar los datos.
- Tooltips personalizados.
- Unidades correctamente formateadas.
- Etiquetas cortas.
- Sin desbordamiento horizontal.
- Sin nombres técnicos concatenados.
- Sin textos excesivamente inclinados.
- Sin valores decimales innecesarios en ejes de recuentos.
- Sin elementos visuales redundantes.

Para recuentos de entrenamientos y series, utilizar ticks enteros cuando corresponda.

En lugar de mostrar simultáneamente gráficas semanales, mensuales, series y volumen, crear una tarjeta de actividad con un selector de métrica:

- Entrenamientos.
- Series.
- Volumen.
- Tiempo.

La granularidad temporal debe adaptarse al periodo seleccionado.

Por ejemplo:

- Semana: días.
- Mes: semanas.
- Año: meses.

Si existe una vista detallada adicional, mantener todas las estadísticas originales accesibles desde ella.

Cuando solo exista un punto de datos, mostrar un resumen compacto o una gráfica proporcional a la información disponible.

No inventar puntos históricos, interpolar entrenamientos inexistentes ni simular tendencias.

Los periodos sin sesiones pueden representarse con cero cuando corresponda realmente a un intervalo completo.

Diferenciar entre ausencia de datos y un valor real de cero.

## 8. Información detallada de las gráficas

Actualmente aparecen numerosos desplegables denominados Consultar datos.

Conserva el acceso accesible a los datos numéricos, pero cambia completamente su presentación.

Utilizar:

- Botones secundarios discretos.
- Chevron personalizado.
- Bottom sheets.
- Modales de detalle.
- Tablas compactas y accesibles.

No mostrar por defecto grandes bloques de datos debajo de cada gráfica.

No eliminar los datos ni las alternativas accesibles necesarias.

## 9. Distribución muscular

La sección actual muestra demasiados grupos musculares con cero series y bloques de texto muy largos.

Rediseñarla como una tarjeta visual denominada Grupos musculares.

Mostrar inicialmente los músculos trabajados durante el periodo seleccionado.

Ejemplo:

Pectoral — 2 series principales.

Tríceps — 2 participaciones secundarias.

Hombros — 2 participaciones secundarias.

Representar los valores mediante barras horizontales o indicadores compactos.

Diferenciar visualmente:

- Participación principal.
- Participación secundaria.

Incorporar una representación anatómica mediante SVG vectorial frontal y posterior, utilizando los músculos definidos en el catálogo existente.

Destacar las zonas trabajadas mediante colores coherentes con GymRoutine.

No presentar la visualización como una medición fisiológica exacta de activación muscular.

No mostrar grupos musculares con cero series en la vista resumida.

Añadir un acceso Ver detalle para consultar todos los grupos musculares, incluidos aquellos que no se hayan trabajado.

La vista detallada debe organizar los valores en filas o tarjetas, evitando concatenar todos los datos en una única línea.

## 10. Récords personales

Elimina la presentación actual de los récords como párrafos de texto.

Crear tarjetas compactas y visualmente diferenciadas.

Cada récord debe contener:

- Icono relacionado con el tipo de récord.
- Nombre del récord.
- Ejercicio.
- Valor conseguido.
- Unidad.
- Fecha.
- Comparación con el récord anterior, cuando exista.

Ejemplo:

[Icono trofeo]

Mayor carga

50 kg

Press de pecho · 29 nov.

Utiliza un color dorado discreto para destacar los récords personales, manteniendo la identidad visual general.

Mostrar inicialmente los récords más recientes o relevantes.

Añadir un acceso Ver todos para consultar el historial completo.

Conservar todos los tipos de récord existentes:

- Mayor carga.
- Repeticiones.
- Volumen por serie.
- Volumen por sesión.
- 1RM estimado.
- Duración isométrica.

No introducir insignias, rankings o gamificación adicional.

## 11. Progreso individual por ejercicio

Cuando el usuario seleccione un ejercicio, transformar el contenido en una vista específica de progreso individual.

No limitarse a filtrar el mismo dashboard global.

Mostrar:

- Fotografía del ejercicio.
- Nombre.
- Músculos trabajados.
- Equipamiento o variante cuando esté identificado.
- Mejor carga.
- Mejor serie.
- Volumen.
- 1RM estimado cuando corresponda.
- Evolución histórica.
- Recomendación de progresión.
- Historial reciente.

Crear una gráfica principal de evolución con un selector:

- Peso.
- Repeticiones.
- Volumen.
- 1RM.

Evitar mostrar cuatro gráficas independientes simultáneamente.

Mantener las convenciones de carga y las variantes de equipamiento.

No mezclar estadísticas de variantes incompatibles.

Si el equipamiento no está identificado, no repetir innecesariamente la expresión Sin identificar en todos los títulos y etiquetas.

Conservar esta información en los detalles cuando sea relevante para interpretar los datos.

No inferir equipamiento desconocido.

## 12. Recomendaciones de progresión

Conservar íntegramente el motor de sobrecarga progresiva existente.

Mejorar su representación visual mediante una tarjeta denominada Próximo objetivo.

Mostrar:

- Recomendación principal.
- Motivo de la recomendación.
- Carga actual.
- Carga sugerida cuando corresponda.
- Información sobre las series objetivo.

Utilizar iconografía discreta.

No modificar los algoritmos existentes por motivos estéticos.

No generar recomendaciones falsas cuando no existan datos suficientes.

## 13. Historial

Presentar las sesiones recientes mediante tarjetas cronológicas.

Ejemplo:

29 de noviembre

Press de pecho

Serie 1 — 50 kg × 10

Serie 2 — 50 kg × 8

[Ver entrenamiento completo]

Permitir consultar el detalle completo sin abandonar innecesariamente el contexto de progreso.

No mostrar identificadores técnicos, fechas duplicadas o nombres concatenados de equipamiento como parte del título principal.

## 14. Componentes reutilizables

Revisa los componentes visuales existentes y reutilízalos.

Cuando sea necesario, crea componentes como:

- ProgressMetricCard.
- ProgressPeriodSelector.
- ExerciseFilterSelector.
- ActivityChartCard.
- MetricSegmentedControl.
- MuscleDistributionCard.
- MuscleAnatomyMap.
- PersonalRecordCard.
- ExerciseProgressHeader.
- ProgressionRecommendationCard.
- WorkoutHistoryCard.
- StatisticsDetailSheet.

Adapta los nombres a las convenciones existentes.

Evita duplicar estilos o lógica.

Centraliza el formato de números, fechas y unidades.

Mantén separada la presentación de los cálculos estadísticos.

## 15. Verificación visual obligatoria

No consideres finalizada esta tarea únicamente porque compile correctamente.

Utiliza Playwright para:

1. Ejecutar la aplicación.
2. Capturar la pantalla actual antes de modificarla.
3. Implementar el rediseño.
4. Generar capturas después de los cambios.
5. Compararlas con las referencias de docs/design.
6. Revisar visualmente todas las secciones.
7. Corregir las diferencias.
8. Repetir el proceso cuando sea necesario.

Prueba como mínimo:

- 375 px de ancho.
- 390 px de ancho.
- 402 × 874 px.
- 430 px de ancho.
- Escritorio.
- Modo claro.
- Modo oscuro.

Comprueba diferentes escenarios de datos:

- Usuario sin entrenamientos.
- Usuario con una única sesión.
- Usuario con varios ejercicios.
- Usuario con varios meses de historial.
- Usuario con Drop-Sets.
- Ejercicios isométricos.
- Ejercicios con variantes de equipamiento.

Los datos simulados solo pueden utilizarse en entornos de prueba.

Verifica que ningún contenido quede cortado o desbordado.

Comprueba que la navegación inferior no oculta contenido.

Guarda las capturas finales en docs/design/reviews/progress/.

## 16. Restricciones

- No modificar la lógica de negocio.
- No modificar los algoritmos estadísticos.
- No modificar la base de datos salvo necesidad imprescindible y justificada.
- No eliminar estadísticas existentes.
- No eliminar registros históricos.
- No modificar la autenticación.
- No modificar la sincronización.
- No romper el funcionamiento Offline First.
- No introducir datos ficticios en producción.
- No modificar el resto de pantallas innecesariamente.
- No cambiar la configuración de acceso local por Wi-Fi.
- No comenzar la fase 4.
- No realizar push ni merges sin autorización.

Si durante la revisión detectas errores de cálculo existentes, documéntalos por separado en lugar de alterar silenciosamente los resultados.

## 17. Criterios de aceptación

La tarea estará terminada cuando:

- La pestaña Progreso tenga una estética coherente con el resto de GymRoutine.
- Se reduzca considerablemente el desplazamiento vertical inicial.
- Todas las estadísticas existentes continúen disponibles.
- Las gráficas sean legibles y proporcionadas.
- No existan etiquetas cortadas.
- Las fechas y números estén localizados.
- Los récords personales se presenten mediante tarjetas visuales.
- La distribución muscular sea compacta e intuitiva.
- Exista una experiencia diferenciada entre progreso global e individual.
- Los estados vacíos estén correctamente diseñados.
- Funcione correctamente en dispositivos móviles.
- Los tests existentes continúen pasando.
- La compilación de producción sea correcta.

Quiero una interfaz con una calidad visual comparable a Hevy, Strong, Apple Fitness y Strava, sin copiar directamente sus diseños.

Prioriza la limpieza visual, la jerarquía de información, la consistencia y la facilidad de uso.

Trabaja autónomamente hasta completar el rediseño.

Al finalizar, proporciona las capturas del antes y después, los archivos modificados, los resultados de los tests y cualquier limitación pendiente.

Comienza inspeccionando la implementación actual de Progreso y sus componentes.
