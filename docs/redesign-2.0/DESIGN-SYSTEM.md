# GymRoutine 2.0 — FORM Atelier

**Etapa 5 · Especificación visual aprobada por el propietario**  
**Referencia aprobada:** `GymRoutine_2_0_FORM_Atelier.html` (etapa 3).  
**Ámbito:** diseño, comportamiento y validación visual. No es una implementación Angular ni una migración de datos.

## 1. Fuente de verdad y alcance

1. El prototipo aprobado determina composición, identidad, navegación, jerarquía y flujo principal. Se conserva sin modificar dentro del catálogo y del paquete.
2. `design-tokens.json` formaliza valores extraídos de su CSS y añade tokens semánticos para estados y accesibilidad. Los tokens nuevos están identificados en sus notas.
3. `references/FORM_Atelier_Design_System.html` es el catálogo autónomo: componentes interactivos, atlas en ambos temas y referencias responsive aprobadas. Las capturas son de referencia, no código de producción.
4. Este documento define comportamiento y criterios de aceptación. Las pantallas «Diseño nuevo» han sido aprobadas como especificaciones visuales, no como prueba de funcionalidades existentes. La etapa 5 revalida el repositorio en el commit indicado en REDESIGN-2.0.md.
5. En caso de conflicto, preservar la funcionalidad y datos existentes, documentar la discrepancia y solicitar validación. No alterar silenciosamente un contrato para ajustarlo a una maqueta.

**Nombre:** GymRoutine. FORM Atelier es la denominación interna del sistema de diseño, no un nuevo nombre comercial. El wordmark tipográfico `GymRoutine.` es la referencia aprobada. El símbolo, icono de instalación y assets de tienda requieren revisión de marca posterior; no se sustituye el manifest actual durante esta fase.

## 2. Principios

- Editorial: títulos serif, reglas horizontales, fecha y numeración como estructura.
- Deportivo: cifras tabulares, controles grandes, objetivo y valor anterior a la vista.
- Una superficie principal; no tarjetas anidadas, sombras decorativas ni degradados gratuitos.
- Una acción dominante por contexto; secundarios y destructivos separados.
- La identidad no depende del framework. No usar la apariencia predeterminada de Ionic, Material o shadcn.
- La confirmación explícita y la integridad del registro prevalecen sobre cualquier animación.

## 3. Fundamentos y tokens

| Semántica | Claro | Oscuro |
|---|---|---|
| background | #ECE8DD | #1C211D |
| foreground | #252A25 | #F0EDE4 |
| accent | #344733 | #B9C9AD |
| onAccent | #FFFFFF | #202A20 |
| muted | #596054 | #B0B9A8 |
| surface | #E0DBCD | #292F28 |
| selected | #D4DAC8 | #384638 |
| line | #C3BFB1 | #444D42 |
| warning | #79583D | #D1B08A |
| danger | #A12C32 | #FFA3A2 |
| controlBorder (nuevo) | #777D70 | #879480 |
| focus / success (alias nuevo) | #344733 | #B9C9AD |
| onDanger (nuevo) | #FFFFFF | #202A20 |

Sage #B8BCA7 y earth #A08B70 son colores de marca secundarios, no texto funcional sin validar contraste. `line` es decorativo; no utilizarlo como único límite de un campo, foco o estado interactivo. `controlBorder` es la corrección aprobada visualmente para campos y botones secundarios. Estados de éxito, aviso y error incluyen texto o icono, no solo color. Selección mediante indicador, peso y/o texto. Preferencia de tema: sistema por defecto propuesto, selección manual claro/oscuro persistida por dispositivo; aplicar antes del primer render para evitar destello. Mantener el comportamiento de preferencias actual si el contrato difiere hasta aprobar adaptación.

### 3.1 Tipografía

Fraunces (400) para títulos y métricas editoriales; Manrope (400, 500, 600, 700, 750) para UI y datos. Números tabulares en series, temporizador, estadísticas. El prototipo declara ambas pero no incluye archivos de fuentes; sus capturas usan sustituciones locales. Antes de aprobar la implementación: verificar licencias de las distribuciones exactas, autoalojar WOFF2 con licencia correspondiente, validar español y números, comparar métricas con el prototipo y evitar descargas externas durante el entrenamiento. Si el aspecto cambia, ajustar tamaño/espaciado o solicitar aprobación; no sustituir la identidad sin validación.

| Rol | px | Peso | Interlineado |
|---|---:|---:|---:|
| Título de página | 42 (37 compacto) | 400 | 1.04 |
| Título de registro | 38 | 400 | 1.04 |
| Título de sección | 23 | 400 | 1.15 |
| Ejercicio | 15–16 | 700 | 1.35 |
| Cuerpo | 15 (16 durante entreno) | 400–500 | 1.4 |
| Botón | 15–16 | 700 | 1.4 |
| Secundario | 13 | 400–600 | 1.4 |
| Eyebrow | 11 | 750 | 1.4 |
| Métrica funcional | 30 | 700 | 1.05 |
| Métrica editorial | 48 | 400 | 1 |
| Carga / reps | 48–60 | 750 | 1 |
| Temporizador | 48–62 | 700–750 | 1 |

Inputs editables de texto al menos 16 px en móvil para reducir zoom involuntario. No aplicar mayúsculas a textos largos; solo etiquetas breves. Usar formato local español (57,5 kg) y conservar precisión de almacenamiento; no redondear datos persistidos al cambiar unidad.

### 3.2 Geometría y composición

Escala: 4, 8, 12, 16, 22 (margen móvil aprobado), 24, 32, 40, 48 px. Margen compacto 16. Separador 1 px; foco y selección 2 px; aviso 3 px. Botón principal 54 px, campo 46 px, stepper 48 × 48 px, objetivo táctil general ≥44 × 44 px, controles principales de entrenamiento ≥48 px. Radio 3 px; sheet móvil 14 px superior; diálogo escritorio 8 px propuesto. Iconos 21 px, stroke 1,6, extremos redondos, SVG con `currentColor`. Los iconos de acción sin texto necesitan nombre accesible. Índice editorial de 105 px (88 compacto). Fotografías funcionales, no decorativas: conservar catálogo existente, recorte consistente, alt cuando aporta información, placeholder local si falta imagen. Los dibujos del prototipo son esquemáticos y no sustituyen las fotos reales.

Elevación: ninguna en superficies normales. Overlay con scrim #10150F88; sombra de sheet `0 -4px 30px #0002`, toast `0 4px 14px #0002`. Animación de sheet 180 ms ease-out; feedback 120 ms, transición contextual 220 ms y máximo orientativo 260 ms (propuestas). Reducir movimiento: eliminar traslaciones y animaciones no esenciales; no desactivar el temporizador ni ocultar estados. Vibración/háptica opcional, solo si plataforma y preferencias lo permiten; nunca único feedback. No asumir soporte de vibración en iOS PWA.

## 4. Arquitectura de información

| Destino | Pantallas / tareas |
|---|---|
| Hoy | Sesión prevista, semana, actividad reciente, continuar sesión, acceso a recuperación |
| Plan | Rutina activa, días, Mis rutinas, editor, biblioteca, ficha, compartir/importar |
| Diario | Calendario, detalle del día, historial, resumen, escalada, recuperación |
| Evolución | Resumen, ejercicio, récords, mediciones |
| Perfil | Cuenta, preferencias, módulos, permisos, sincronización, actualizaciones |
| Acceso | Login, activación por invitación, recuperación |
| Sesión activa | Modo concentración, ejercicio actual, tabla, registro, descanso, opciones y finalización |

Móvil: barra inferior de cuatro destinos, indicador lineal, perfil en cabecera. Ocultar barra en modo concentración; mostrar dock con acción principal y acceso a recorrido/finalización. Minimizar sin perder sesión, acceso persistente para retomarla. Atrás debe volver al contexto previo; no iniciar otra sesión ni descartar borrador sin confirmación. Restaurar ruta segura, ejercicio y serie tras reabrir, con temporizador recalculado.

## 5. Contratos de componentes

Los nombres `gr-*` son propuestas de API, no rutas ni componentes ya creados. La capa visual recibe estado y emite intención; no ejecuta Supabase ni escribe IndexedDB directamente. Usar HTML semántico primero, Angular Aria y CDK donde aporten comportamiento. Validar versiones antes de instalar. No introducir dependencia nueva por un componente sencillo.

| Familia / nombre propuesto | Entradas y estados | Eventos / comportamiento | Base |
|---|---|---|---|
| `gr-button`, `gr-icon-button` | variant primary/secondary/text/danger/icon; busy, disabled, focus | click; bloquear doble envío; busy mantiene ancho | HTML button propio |
| `gr-field`, `gr-textarea` | label, value, hint, error, required, disabled | input/blur; error asociado, conservar borrador | HTML + Angular Forms |
| `gr-select`, `gr-check`, `gr-switch`, `gr-range` | opciones, selección, checked, min/max/step | change; teclado, nombre accesible, estado mixto si procede | HTML nativo / Aria |
| `gr-header`, `gr-nav`, `gr-dock` | título, back, destino activo, acciones | navegación, volver, minimizar; safe area | Router + propio |
| `gr-session-index`, `gr-metric` | numerador, denominador, unidad, etiqueta | lectura; sin interacción ficticia | propio |
| `gr-stepper` | value, min/max/step, unit, error, previous | edición directa, +/-; no guardar al cambiar | propio |
| `gr-set-table`, `gr-set-strip` | filas, anterior, activa, estado, técnica | seleccionar/editar/confirmar; semántica de tabla; texto estado | propio |
| `gr-rest-clock` | deadline, pausedRemaining, status, next, sound | start/pause/resume/adjust/skip; expirar una vez | lógica existente + propio |
| `gr-exercise-row`, `gr-reorder-list` | id, orden, objetivo, imagen, estado | seleccionar, mover, añadir; alternativa por botones | propio + CDK DragDrop |
| `gr-tabs`, `gr-filter` | opciones, active, count | cambiar selección; foco y teclado; scroll horizontal | Aria si aplica |
| `gr-week`, `gr-calendar` | fecha, actividad, plan, selected | seleccionar día/mes; teclado; etiqueta de actividad | propio |
| `gr-chart`, `gr-stat` | puntos, unidades, periodo, sin datos | filtros, detalle; tabla accesible alternativa | SVG/Chart.js personalizado |
| `gr-sheet`, `gr-dialog`, `gr-menu` | title, contenido, acciones, riesgo | cerrar/confirmar; focus trap, Escape, restaurar foco | CDK Dialog/Overlay |
| `gr-notice`, `gr-toast`, `gr-sync-state` | severidad, estado, pending, mensaje | retry/dismiss; aria-live sin saturación | propio |
| `gr-skeleton`, `gr-empty`, `gr-error` | estado, mensaje, retry | siguiente acción, reintentar; sin ceros falsos | propio |
| `gr-drop-editor`, `gr-superset`, `gr-rest-pause` | serie padre, tramos, vínculo, status | añadir/quitar/confirmar; sin duplicar registros | propio |
| `gr-icon`, `gr-status-mark` | nombre, tamaño, label, estado | icono decorativo aria-hidden; etiqueta si informativo | SVG propio |
| `gr-notification-settings` | permiso real, preferencia, plataforma | solicitar permiso tras gesto, alternativa interna | Web APIs / futura capa nativa |
| `gr-history-row` | id, fecha, duración, resumen, status | gesto derecha abre menú; botón equivalente; confirmar borrado | propio |
| `gr-active-session-banner` | id, progreso, estado local | continuar/minimizar; no crea otra sesión | propio |

### Estados transversales

Normal, hover (solo puntero), pressed, focus-visible, disabled, busy, selected, completed, pending, invalid, offline, empty, error. No reducir opacidad de información necesaria para leerla. Deshabilitar por motivo explicado; no bloquear acciones de recuperación. Para errores de campo: mensaje inmediato tras intento o blur, no anunciar cada tecla; mantener foco y contenido. Botones en carga: bloquear repetición, anunciar resultado. Las acciones destructivas requieren confirmación explícita, con acción segura claramente disponible. Evitar el cierre accidental de una sheet con cambios no guardados. Modal largo: encabezado y acción persistentes cuando sea posible; contenido desplazable y sin scroll de fondo. En móvil, bottom sheet; en escritorio, diálogo centrado. Si teclado abierto, adaptar a visual viewport, desplazar campo enfocado y no ocultar la confirmación.

## 6. Flujos críticos y reglas de negocio a preservar

### 6.1 Entrenamiento

- Hoy → iniciar sesión prevista o continuar activa. Día/plan real de usuario y zona horaria, no fecha fija de demo. Una sesión activa por contexto de cuenta según contrato vigente. Si hay conflicto entre dispositivos, no sobreescribir silenciosamente.
- Ejercicio activo → serie preparada con valores comparables previos, objetivo y unidad. Si no hay datos previos, mostrar ausencia y permitir entrada manual; no inventar carga. Comparar variante, equipo y lado cuando el modelo lo permita.
- Editar carga/reps con teclado numérico nativo o incrementos. Peso cero válido cuando corresponda a peso corporal; distinguir reps, segundos y modalidades existentes. Validar límites del dominio real; los límites de demo no son reglas definitivas.
- Confirmar → validar → escritura local atómica → actualizar UI → iniciar descanso → cola de sync. Si falla escritura, conservar borrador y no iniciar descanso. Evitar duplicados por doble toque, reintento o reconexión. Editar serie confirmada no debe iniciar otro descanso salvo decisión explícita.
- Drop-set: serie padre y descargas con carga, reps, estado realizado. Guardar solo descargas efectivamente realizadas según contrato; no confundir pendientes con completadas. Rest-Pause: tramos y pausas asociados a la serie. Superserie: alternar A/B, descanso según configuración de bloque; validar soporte real y semántica de volumen antes de ampliar modelo.
- Descanso: persistir instante final y pausa restante; recalcular con `Date.now()` al reabrir/volver de segundo plano. ±15 s, pausa/reanudar, omitir, configurar. No prometer ejecución de JS en segundo plano ni Live Activities PWA. Avisos del sistema son opcionales, sujetos a permisos y soporte. Mostrar siguiente serie o ejercicio correcto, no un índice inexistente cuando el ejercicio terminó.
- Finalizar: mostrar resumen de series y pendientes; si se permite incompleto, conservar lo registrado con estado explícito. Sin series, ofrecer continuar o cancelar. Cancelar elimina sesión y registros hijos, no entra en historial ni estadísticas. No confundir cancelación con finalizar incompleto.

### 6.2 Rutinas y biblioteca

Plan → Mis rutinas → crear/editar → añadir/reordenar ejercicios → objetivos → asignar días → guardar. Mantener borrador hasta confirmación de escritura. Salida con cambios: guardar/seguir/descartar. Duplicar/importar crea copia privada independiente. Cambiar rutina activa no reescribe historial ni sesión ya iniciada. Ficha con foto existente, equipo, grupo y modalidad. Añadir a rutina permite elegir día y objetivos. Ejercicio personal y compartir por enlace real son diseños adicionales sujetos a verificar el modelo actual. Compartir solo plantilla y planificación opcional, no historial, mediciones ni datos personales. Enlace revocado/inválido: no crear rutina parcial. No introducir servicio de pago.

### 6.3 Diario e historial

Calendario → día → historial → detalle. Eliminar únicamente desde historial de Diario, mediante deslizar derecha o menú equivalente → confirmar → eliminar localmente y propagar a sync → recalcular proyecciones y récords. Si offline, mostrar eliminación pendiente; no resucitar registros por una descarga remota anterior. Mantener limpieza de cancelados antiguos según decisión ya aprobada. El cálculo de récords se realiza sobre registros restantes, no decrementos arbitrarios. Los registros incompletos conservados deben identificarse; validar reglas de inclusión estadística actuales.

### 6.4 Evolución, escalada, recuperación y mediciones

Evolución: resumen, por ejercicio y récords; periodos explícitos, unidades y fuente de cálculo. No mostrar +0 % o 0 kg como sustituto de ausencia de datos. Comparar cargas equivalentes y usar cálculo estadístico existente. Gráficos con ejes, datos accesibles y filtro; no transmitir causalidad de una métrica. Escalada: fecha, modalidad, duración e intensidad registrada; recuperación: sensaciones/fatiga percibida, no puntuaciones fisiológicas inventadas. Mediciones: fecha, peso, grasa si disponible, unidades y evolución. Los módulos opcionales se ocultan sin borrar registros. Fotografías existentes se conservan; sin conexión mostrar placeholder y texto de ficha.

### 6.5 Cuenta, sincronización y actualización

Login/activación/recuperación con formularios semánticos y errores no reveladores de cuentas. Sesión caducada: conservar cola aislada por cuenta, solicitar autenticación; nunca enviar cambios a otra identidad. Acceso nuevo offline: explicar necesidad de conexión. Sesión ya autorizada offline: respetar contrato de acceso existente. Distinguir guardado local, pendiente, sincronizando, confirmado, conflicto y error de escritura. Conflicto de rutina: comparar versiones, conservar local/remota o copia solo si el modelo lo soporta; no descartar silenciosamente. Conflicto de sesiones: selección explícita y protección de ambas. No limpiar caché ni IndexedDB para «arreglar» sync. Actualización: aplazar durante sesión activa o escritura pendiente; verificar compatibilidad y guardado antes de recargar; si falla, conservar versión instalada y datos. Validar service worker, RLS y aislamiento en fase técnica. Notificaciones y permisos son simulaciones en el catálogo, no llamadas al sistema.

## 7. Responsive y accesibilidad

- ≤360 px: margen 16, título 37, índice 88, números 48, controles táctiles conservados. 402 × 874 referencia; 361–599: margen 22, nav inferior y dock. No usar altura fija para contenido; `100dvh` con fallback `100svh`, `env(safe-area-inset-*)`, scroll interno accesible. Teclado nativo con `inputmode`, tamaño de input ≥16 px, probar iOS/Android real.
- 600–1023 px (propuesto): contenido centrado máximo 820, margen 40, nav inferior, registro máximo 560. Evitar estirar tablas o controles. ≥1024 px (propuesto): contenedor máximo 1200, navegación lateral 220, lectura hasta 900; sesión/registro concentrado máximo 560 dentro de marco de 700. Dialog centrado máximo 560. Reflow al zoom, sin scroll horizontal general; tablas amplias pueden tener scroll propio con encabezados/etiquetas.
- Contraste calculado sRGB para pares: texto/fondo 11,94:1 claro y 13,96:1 oscuro; muted/fondo 5,32 y 8,06; onAccent/accent 10,02 y 8,50; danger/fondo 5,87 y 8,57. Separador/fondo 1,50 y 1,86: insuficiente como límite funcional. Nuevo controlBorder/fondo 3,46 y 5,12; controlBorder/surface 3,07 y 4,29. Validar todos los pares efectivos, foco, estados y gráficos. WCAG 2.2 AA: texto normal ≥4,5:1, grande ≥3:1, componentes visuales relevantes ≥3:1. Objetivo táctil interno 44/48 px supera el mínimo general AA de 24 CSS px sujeto a excepciones.
- Navegación por teclado, orden lógico, foco visible no oculto por dock/teclado, labels, landmarks, headings, nombres accesibles, aria-current, aria-expanded, aria-invalid y aria-describedby según patrón. Modales con foco inicial, trampa, Escape, retorno; no usar role=button en div sin comportamiento equivalente. Alternativa a arrastrar/deslizar. Estado de temporizador anunciado al iniciar/pausar/finalizar, no cada segundo. Lectores VoiceOver y TalkBack. Zoom 200%, reflow a 320 CSS px, tamaño de texto dinámico, reduced motion y alto contraste del sistema. No certificar AA solo con cálculo o axe.

## 8. Inventario visual y procedencia

Cada vista móvil tiene una captura clara y oscura a 402 × 874. Las capturas de overlays largos representan la posición inicial; el contenido completo está en el prototipo original. Las nuevas vistas son propuestas estáticas, no flujos funcionales nuevos. El catálogo tiene muestras interactivas separadas. Los datos son ficticios.

| ID visual | Vista | Procedencia |
|---|---|---|
| `home` | Hoy | Pantalla del prototipo |
| `session` | Entrenamiento activo | Pantalla del prototipo |
| `set` | Registro de serie | Pantalla del prototipo |
| `plan` | Plan | Pantalla del prototipo |
| `day` | Detalle del día | Pantalla del prototipo |
| `routines` | Mis rutinas | Pantalla del prototipo |
| `editRoutine` | Editor de rutina | Pantalla del prototipo |
| `library` | Biblioteca | Pantalla del prototipo |
| `exercise` | Ficha de ejercicio | Pantalla del prototipo |
| `sharing` | Compartir rutina | Pantalla del prototipo |
| `import` | Importar rutina | Pantalla del prototipo |
| `diary` | Diario y calendario | Pantalla del prototipo |
| `history` | Historial: detalle | Pantalla del prototipo |
| `summary` | Resumen de sesión | Pantalla del prototipo |
| `progress` | Evolución | Pantalla del prototipo |
| `climbing` | Escalada | Pantalla del prototipo |
| `recovery` | Recuperación | Pantalla del prototipo |
| `body` | Mediciones | Pantalla del prototipo |
| `profile` | Perfil | Pantalla del prototipo |
| `settings` | Ajustes | Pantalla del prototipo |
| `access` | Acceso | Pantalla del prototipo |
| `recoveryAccess` | Recuperar acceso | Pantalla del prototipo |
| `invite` | Activación | Pantalla del prototipo |
| `sessionMenu` | Menú de sesión | Modal del prototipo |
| `finishMenu` | Finalización | Modal del prototipo |
| `cancel` | Cancelar sesión | Modal del prototipo |
| `allExercises` | Recorrido de ejercicios | Modal del prototipo |
| `tableSets` | Tabla de series | Modal del prototipo |
| `tech` | Técnicas avanzadas | Modal del prototipo |
| `restSettings` | Ajuste de descanso | Modal del prototipo |
| `routineMenu` | Acciones de rutina | Modal del prototipo |
| `pickExercise` | Seleccionar ejercicio | Modal del prototipo |
| `target` | Objetivos de ejercicio | Modal del prototipo |
| `quickAdd` | Añadir a rutina | Modal del prototipo |
| `importPreview` | Previsualizar copia | Modal del prototipo |
| `historyMenu` | Opciones de historial | Modal del prototipo |
| `delete` | Confirmar eliminación | Modal del prototipo |
| `climb` | Registrar escalada | Modal del prototipo |
| `recoveryForm` | Registrar sensaciones | Modal del prototipo |
| `measure` | Registrar medición | Modal del prototipo |
| `profileForm` | Editar perfil | Modal del prototipo |
| `sync` | Sincronización | Modal del prototipo |
| `update` | Actualizaciones | Modal del prototipo |
| `recoveryCode` | Código de recuperación | Modal del prototipo |
| `offline` | Sin conexión · cambios pendientes | Estado del prototipo |
| `resume` | Continuar sesión desde Hoy | Estado del prototipo |
| `restPaused` | Descanso pausado | Estado del prototipo |
| `restEnded` | Descanso finalizado | Estado del prototipo |
| `completed` | Ejercicio completado | Estado del prototipo |
| `drops` | Serie con descargas | Estado del prototipo |
| `emptyProgress` | Progreso sin datos | Estado del prototipo |
| `emptyDiary` | Diario sin actividad | Estado del prototipo |
| `emptyLibrary` | Búsqueda sin resultados | Estado del prototipo |
| `emptyPlan` | Sin rutina | Estado del prototipo |
| `moduleOff` | Módulo escalada desactivado | Estado del prototipo |
| `incomplete` | Sesión incompleta | Estado del prototipo |
| `records` | Récords personales | Estado del prototipo |
| `exerciseProgress` | Evolución por ejercicio | Estado del prototipo |
| `emptyMeasurements` | Mediciones sin datos | Estado del prototipo |
| `storageUnavailable` | Almacenamiento no disponible | Estado del prototipo |
| `loading` | Carga inicial | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `saveError` | Error de guardado local | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `validation` | Validación de campo | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `syncConflict` | Conflicto de sincronización | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `twoSessions` | Dos sesiones activas | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `expired` | Sesión de cuenta caducada | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `updateDeferred` | Actualización aplazada | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `updateReady` | Actualización disponible | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `updateFailure` | Actualización fallida | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `shareLink` | Compartir por enlace real | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `importInvalid` | Enlace inválido o revocado | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `noPrevious` | Sin serie anterior comparable | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `notifications` | Permisos de notificación | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `syncError` | Error de sincronización | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `newExercise` | Ejercicio personal | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `unit` | Unidad y modalidad | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `authError` | Acceso inválido | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `weeklyEdit` | Editar distribución semanal | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `historyDeletePending` | Eliminación pendiente de sincronizar | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `superset` | Superserie · alternar ejercicios | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `restPause` | Rest-Pause · tramos | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `dropEditor` | Drop-Set · editor de descargas | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `keyboard` | Registro · teclado abierto (simulado) | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `permissionDenied` | Notificación denegada | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `historyEmptyDay` | Día sin actividad | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `photoUnavailable` | Fotografía no disponible offline | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `routineDirty` | Edición sin guardar | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `authOffline` | Acceso sin conexión | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `finishEmpty` | Finalización sin series | Diseño nuevo, aprobado visualmente; validación técnica pendiente |
| `compact` | Móvil compacto · 320 × 700 | Responsive propuesto |
| `tablet` | Tablet · 768 × 1024 | Responsive propuesto |
| `desktop` | Escritorio · 1440 × 900 | Responsive propuesto |
| `desktopSet` | Escritorio · registro concentrado | Responsive propuesto |

## 9. Validación y criterios de aceptación

**Verificado en Chromium con contenido cargado en el navegador de pruebas:**

- 89 vistas móviles, 4 responsive, 20 familias
- temas CSS
- búsqueda y filtros
- registro, temporizador, pausa y reset
- series, validación, descargas y orden
- diálogos y cierre
- sincronización simulada, navegación, calendario
- prototipo original incrustado
- sin desbordamiento horizontal: 320, 402, 768 y 1440 px
- atlas y tema sin JavaScript

El navegador bloqueó la navegación al origen de pruebas, por lo que se usó `set_content`. La persistencia real en Safari y el despliegue HTTPS no se verificaron. El catálogo no depende de red y ofrece atlas/tema mediante CSS y HTML nativo incluso sin JavaScript. Los controles interactivos requieren JS. El prototipo incrustado conserva su estado de demo independiente del catálogo y puede advertir si el almacenamiento no está disponible. No se certifica WCAG ni se prueban APIs de producción.

**Antes de aprobar implementación:**

| Validación | Criterio |
|---|---|
| Fidelidad visual | Comparar capturas 402 × 874 claro/oscuro con referencia; revisar diferencias intencionales |
| Uso real | Iniciar sesión en 1 toque, confirmar valores preparados en 1 toque, editar sin navegación innecesaria |
| Registro | Confirmación atómica, no duplicados, borrador conservado si falla |
| Interrupciones | Cerrar/reabrir, segundo plano, teclado, bloqueo, pérdida de conexión, recarga y cambio de tema |
| Técnicas | Descargas, superseries y Rest-Pause preservan semántica y cálculo acordados |
| Eliminación | Cancelados fuera de historial; eliminación desde Diario recalcula récords y no reaparece al sync |
| Datos | Sin pérdida en escenarios probados; cuentas aisladas; operaciones pendientes protegidas |
| Accesibilidad | axe + revisión manual WCAG 2.2 AA, teclado, VoiceOver/TalkBack, zoom/reflow, contraste |
| Responsive | 320, 402, 768, 1440 px; orientación, áreas seguras y teclado en dispositivos reales |
| Rendimiento | Medir inicio, interacción de registro, scroll y cambios de vista en dispositivo real; no asumir mejoras por retirar Ionic |
| PWA | Actualización aplazada durante sesión; recuperación y reversión compatible con datos |

## 10. Entrega y próximos pasos

El catálogo contiene 20 familias de componentes, 89 vistas móviles (23 pantallas, 21 modales, 16 estados del prototipo, 29 propuestas nuevas) y 4 composiciones responsive, todas en dos temas: 186 capturas. No todas las vistas nuevas son interactivas. Los controles de ejemplo y el prototipo original sí lo son en navegador compatible. No se han conectado servicios ni modificado repositorio, producción, Supabase o código Angular. La etapa 5 entrega la planificación. La implementación requiere autorización explícita y gates de fase.


## Adenda normativa de etapa 5

- Referencias obligatorias: [prototipo](references/prototype/GymRoutine_2_0_FORM_Atelier.html), [catálogo](references/FORM_Atelier_Design_System.html), [inventario](references/mockups/inventory.json), [tokens](design-tokens.json).
- La aprobación visual no modifica contratos funcionales. El código de demo (incluido almacenamiento local, gráficos, login, importación por código y temporizador) no es código de producción.
- En discrepancias, preservar el modelo real y documentar una excepción visual; no simular éxito ni inventar datos. Véase [UX-FLOWS](UX-FLOWS.md), [MIGRATION-PLAN](MIGRATION-PLAN.md) y [TESTING-STRATEGY](TESTING-STRATEGY.md).
- Los nombres gr-* son APIs propuestas; adaptar al repositorio tras inspección. No modificar REQUIREMENTS.md ni las referencias históricas sin permiso.
- Contraste, fuentes reales, teclado, lector de pantalla y dispositivos físicos son gates de implementación, no certificados obtenidos.
