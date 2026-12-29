# Incidencias y discrepancias

## F00 · Seguimiento independiente

- **INC-01 · Arranque offline en WebKit.** El ensayo reprodujo HTTP 504 con pantalla en blanco. Al cortar en cuanto el controlador responde, había 2, 0 y 0 de los 35 recursos. Al esperar solo el índice había 31 en cada intento. Los seis fallaron. Con los 35 recursos preparados, los tres arranques pasaron. Chromium tenía 35 recursos al cortar incluso en el escenario temprano. Evaluar en una tarea independiente una señal de disponibilidad del conjunto completo, mensaje de preparación, recuperación del shell y reintento al recuperar conexión. Los 298 hashes comunes de recursos del build público coinciden con la copia de F00. [Evidencia](offline.txt).
- **INC-02 · Serie vacía.** La versión 1.4.0 permite confirmar una serie de máquina vacía e iniciar el descanso. Mantener el contrato hasta que el propietario apruebe una regla por modalidad. La simulación de 60 kg × 10 conserva el borrador y rechaza el vacío sin convertirlo en cero.
- **INC-03 · Doble de Auth.** En F00, cinco aserciones de rutas pasaron y tres recorridos registraron excepciones por ownerId() ausente. La suite general de 55 pruebas superada tampoco acredita que se haya corregido el doble. Añadir ownerId() con identidad sintética consistente y comprobar la ausencia de excepciones de navegación en un cambio independiente.
- **Cuentas de navegador.** La primera ejecución conjunta de F00 produjo 14 fallos en WebKit por reutilización de cuentas. F01 ejecutó una invocación por motor con 22 cuentas nuevas en cada una. [Procedimiento original](../F00/DOCKER-WSL.md).

## Propuesta de validación futura para INC-02

La ausencia se expresa con campo vacío o valor nulo. Cero es un número que requiere interpretación según la modalidad. Texto ilegible, formato ambiguo, infinito y cantidades fuera del rango admitido constituyen errores. No se propone rellenar ausencias con una serie anterior. Cada regla necesita aprobación de dominio y pruebas de compatibilidad.

| Modalidad | Dato requerido al confirmar | Interpretación que debe aprobarse |
| --- | --- | --- |
| Máquina | Repeticiones y carga de máquina | Distinguir placa mínima y resistencia propia antes de aceptar cero. |
| Barra | Repeticiones y carga según convención histórica | Verificar si se registra peso total o añadido. Una barra sin discos puede tener carga propia. |
| Mancuernas | Repeticiones y magnitud por unidad según definición | Conservar la convención, sin duplicar automáticamente por lado. |
| Peso corporal | Repeticiones | El lastre adicional puede ser cero. Separar ausencia de carga externa de peso corporal desconocido. |
| Lastre | Repeticiones y magnitud añadida | Decidir si cero representa la variante sin lastre. |
| Asistencia | Repeticiones y magnitud de ayuda | Distinguir ayuda cero y ayuda ausente, sin invertir el signo implícitamente. |
| Duración | Tiempo positivo y unidad declarada | Los segundos sustituyen a las repeticiones cuando así lo define el ejercicio. |

## F01 · Hallazgos corregidos en QA

La activación del menú con Enter precisó itemSelected. La devolución de foco al disparador CDK y al botón de movimiento requirió destinos explícitos en WebKit. Se corrigieron el nombre accesible de Confirmar serie, el ancho de la cuadrícula, el desbordamiento de texto al 200 % y la visibilidad parcial del campo activo al reducir la altura. La primera medición de diálogo de la iteración anterior mezclaba el tiempo del frame y performance.now(). Las cifras finales usan el mismo reloj en los dos extremos. No se han aplicado soluciones de F01 a los módulos de persistencia ni a las incidencias de la versión estable.
