# COMPONENT-LIBRARY · GymRoutine 2.0

Etapa 5 · catálogo de contratos visuales aprobados. Ver ejemplos interactivos en el HTML y tokens en JSON.

| Componente | Diseño y estados | Implementación futura candidata |
|---|---|---|
| Wordmark, header, icon button | Marca editorial, atrás contextual, foco, etiqueta accesible; perfil | Propio HTML/SVG |
| Primary/secondary/tertiary/destructive | 54/44 px, una acción principal por vista; pressed, focus, disabled, busy; peligro explícito y confirmación | Propio, botón nativo |
| Input, search, numeric, date, select, textarea | Label persistente, hint, error, disabled, read-only, validación inline, conservar valor; border de control ≥3:1 | Nativo + Angular Forms; Aria para combobox complejo |
| Checkbox, radio, switch | Etiqueta y área completa, on/off/disabled; no simular checkbox por color | Nativo o Aria |
| Tabs y filtros | Línea bajo seleccionado, scroll cuando no cabe, focus y selección diferenciados | Angular Aria si corresponde |
| Signature / index | Número contextual actual/total, no bloque redundante, contraste AA | Propio |
| List row / exercise row | Separador, miniatura opcional, metadato, estado textual, acciones 44 px | Propio |
| Exercise picker | Buscar, filtrar, resultados, vacío, carga, error y ficha; conservar búsqueda al volver | Propio + virtualización CDK si justificada |
| Series meter / set tiles | Completada, actual, pendiente, extra, calentamiento, fallo; número y símbolo, navegación libre | Propio |
| Set table | Serie, anterior comparable, carga, reps/s, estado; fila actual, edición, descargas sangradas; cabecera semántica | HTML table + inputs |
| Numeric stepper | +/- 48 px, entrada nativa decimal/numérica, incremento de equipo configurable, cero válido para peso, reps/tiempo positivos, kg/lb según unidad; no guardar al teclear | Propio |
| Advanced series | Tipo, equipo/convención, lateralidad, RIR/RPE, fallo, AMRAP, superserie, drop-set, rest-pause. Mostrar resumen en fila; detalle en sheet | Propio + dialog |
| Drop-set | Serie padre y descargas numeradas; cada descarga tiene carga, reps/s, estado y quitar; cancelar padre requiere semántica actual | Propio |
| Superset | Pareja A/B con línea y texto, permitir salto y deshacer vínculo; descanso según contrato vigente | Propio |
| Rest-pause | Tramos de pausa y trabajo; secuencia legible, campos positivos, no confundir con descanso entre series | Propio |
| Rest timer | Estado idle/running/paused/ended; tiempo tabular, -15/+15, pausa/reinicio/cancelar; reconstruir a partir de hora objetivo persistida, no intervalo como fuente | Propio + reloj existente |
| Session dock / mini session | Acción de confirmar/continuar, acceso a lista y cierre, indicador guardado local; safe area | Propio |
| Sheet / dialog | Scrim, asa visual, título, cerrar, foco inicial, trampa de foco, Escape y restauración; swipe solo como alternativa no obligatoria; acción fija si formulario largo | CDK Dialog/Overlay o diálogo nativo validado |
| Menu / actions | Menú contextual con eliminar separado; cerrar al pulsar fuera o Esc | Aria/CDK |
| Calendar / week strip | Día actual y seleccionado diferenciados; puntos con leyenda textual, varias actividades por día; navegación mes anterior/siguiente y lista accesible | Propio |
| History row / detail | Fecha, estado, resumen, opción menú y deslizar a derecha, confirmación; tabla de series y detalle por ejercicio | Propio |
| Metrics / charts | Una métrica protagonista, ejes/unidad/periodo, tendencia solo con datos comparables, tabla de datos alternativa; sin datos no equivale a cero | Chart.js existente + SVG/HTML accesible |
| Recovery / body forms | Datos percibidos, campos opcionales, zonas, peso/grasa/altura según modelo real; no inventar scores | Propio + Forms |
| Notice / banner / toast | Texto + icono, aviso persistente si requiere acción; toast informativo con aria-live polite, error crítico persistente; no anunciar cada segundo | Propio |
| Loading / empty / error | Skeleton discreto solo cuando necesario, texto real, acciones de salida/reintento; mantener datos cacheados y contexto | Propio |
| Swipe / reorder | Alternativa botón/teclado obligatoria, evitar conflicto con scroll; confirmar borrado | Pointer Events/CDK drag-drop |

## Reglas transversales

- Cada componente consume tokens semánticos, no HEX ni márgenes aislados.
- Definir estado normal, foco visible, deshabilitado, ocupado, error, vacío y seleccionado cuando proceda. No mostrar estados inexistentes ni simular datos reales.
- API futura: inputs explícitos y outputs de intención; no escribir Dexie/Supabase directamente desde componentes de presentación. No introducir nuevo motor de estado.
- Interacciones de teclado, foco, lector de pantalla y tacto se verifican con tests; usar directivas Aria/CDK solo donde aporten valor y después de validar versiones.
- Fichas y componentes de entrenamiento son propios; reutilizar Chart.js, formularios Angular y servicios existentes. Los ejemplos HTML son una referencia visual, no código para copiar en producción.
- Documentar captura en 360/402/430 px, tema claro/oscuro, texto aumentado y estados críticos. Probar teclado y bloqueo en dispositivos físicos.


## Adenda normativa de etapa 5

- Referencias obligatorias: [prototipo](references/prototype/GymRoutine_2_0_FORM_Atelier.html), [catálogo](references/FORM_Atelier_Design_System.html), [inventario](references/mockups/inventory.json), [tokens](design-tokens.json).
- La aprobación visual no modifica contratos funcionales. El código de demo (incluido almacenamiento local, gráficos, login, importación por código y temporizador) no es código de producción.
- En discrepancias, preservar el modelo real y documentar una excepción visual; no simular éxito ni inventar datos. Véase [UX-FLOWS](UX-FLOWS.md), [MIGRATION-PLAN](MIGRATION-PLAN.md) y [TESTING-STRATEGY](TESTING-STRATEGY.md).
- Los nombres gr-* son APIs propuestas; adaptar al repositorio tras inspección. No modificar REQUIREMENTS.md ni las referencias históricas sin permiso.
- Contraste, fuentes reales, teclado, lector de pantalla y dispositivos físicos son gates de implementación, no certificados obtenidos.
