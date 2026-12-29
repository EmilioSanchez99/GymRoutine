# FORM Atelier · Catálogo funcional F03

En el target gymroutine:atelier, abrir /?catalog=loading y usar los enlaces de navegación. La raíz / abre el registro de ensayo. Todos los ejemplos son locales. Ningún ejemplo usa una cuenta. Los contratos son entradas → intenciones. Las variantes HTML nativas mantienen eventos, valor y validación de Forms. El consumidor decide las acciones de negocio.

| Familia | Componente, estados y API | Ejemplo y prueba |
|---|---|---|
| 01 Cabecera | AtelierHeader · back → previous, profile. Marca y SVG decorativo, nombres accesibles | Campos, captura validation |
| 02 Botones | Action · grButton, type, busy, disabled. Principal, secundario, terciario y peligro. Confirmación aparte | Carga, doble apertura y confirmación única |
| 03 Campos | Field · idFor, label, hint, error. Input proyectado con aria-describedby e invalid. Texto, búsqueda, numérico, fecha, textarea y lectura | Campos, error con peso retenido |
| 04 Selección | select nativo con opciones o ngModel. Selección simple, deshabilitado nativo | Campos y Opciones de serie |
| 05 Elección | checkbox, switch y radio nativos con label. checked, disabled, change | Campos, teclado y axe |
| 06 Rango | input range, min, max, step y value → input | Campos, ArrowRight |
| 07 Filtros | Grupo de botones Action con aria-pressed y desplazamiento. Selección independiente del foco | Series, filtro Pendiente |
| 08 Navegación | AtelierNav · links, active, label → navigate. Enlaces con aria-current y apertura modificada nativa | Catálogo enrutado, Atrás y Adelante |
| 09 Minisesión | AtelierDock · action, status, busy → continueSession, list, menu. SessionDock anterior queda en el laboratorio | Series y registro, minimizar y retomar |
| 10 Métrica e índice | Metric · label, value, unit. Cero distinto de null. Índice actual/total en registro | Unitario de ausencia, captura set |
| 11 Fila | ListRow · title, detail y contenido proyectado → choose | Series, ejercicio con metadatos |
| 12 Mosaicos | SetTable · rows, current → selectSet. Seis estados textuales, aria-current | Series, prueba de selección sin edición |
| 13 Stepper | Quantity · field, label, name, value, step, unit, disabled, error → edit, adjust. Texto decimal sin confirmar | Registro, error en libras y coma |
| 14 Tabla | SetTable · caption, rows → edit. Encabezados, anterior, carga, cantidad, estado y descarga | Series, unitario de edición |
| 15 Diálogos | CDK Dialog y showModal. RoutedSheets.open/close coordina paneles de confirmación, foco y navegación | Atrás, Escape, dos capas, pulsación exterior |
| 16 Menú | Angular Aria Menu y CDK Overlay con itemSelected. Confirmación y opciones separadas | Acciones de serie, Space y teclado |
| 17 Avisos | Notice · message, critical y contenido. status o alert persistente | Error, reintento explícito y región de estado |
| 18 Estado | ViewState · kind loading/empty/error, message, action → request. Mantiene contexto | Carga y Error, unitario de reintento |
| 19 Foco | Disparador explícito, trampa modal, restauración tras renderizado y outline del sistema | Técnica, capas y foco tras reordenar |
| 20 Orden | ExerciseOrder · exercises con id estable, announcement → move. Asa CDK y botones con límites accesibles | Límites, dos arrastres y 40 recorridos de teclado |

## Fronteras

La tabla y los mosaicos muestran estados sin aplicar reglas de dominio. El selector de ejercicios, técnicas avanzadas, Drop-Set, superserie, Rest-Pause y descanso persistido conservan los consumidores actuales hasta F06/F07. En F08 quedan calendario, detalle y gesto de historial. Gráficos y tablas alternativas pertenecen a F09, formularios de recuperación y cuerpo a F10. Los avisos de cuenta corresponden a F11. La confirmación explícita de borrado y la alternativa a gestos se mantienen. No se sustituye IonModal en dispositivos sin validación física. Las rutas de catálogo son de QA. El historial local del registro de prueba no se exporta al producto.
