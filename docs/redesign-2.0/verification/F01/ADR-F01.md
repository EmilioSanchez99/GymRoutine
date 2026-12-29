# ADR F01 · Primitivas de FORM Atelier

**Propuesta para revisión del propietario.** Usar Angular standalone, TypeScript estricto, Signals, Angular Forms y componentes propios. Conservar Zone.js y coalescencia de eventos como en 1.4.0. El laboratorio tiene arranque, HTML, estilos y salida propios. Solo el target explícito gymroutine:atelier construye la muestra.

| Necesidad | Elección | Motivo y límite |
| --- | --- | --- |
| Controles numéricos, estado, fila y dock | HTML semántico, Forms y SCSS local | Permite editar coma y punto, separar borrador y confirmación y dar prioridad a las cifras. Las reglas son del fixture. |
| Diálogo de técnica | CDK Dialog | Encapsula trampa y devolución de foco. WebKit necesitó el disparador explícito. Usar historial local para Atrás. |
| Panel inferior | dialog.showModal() | El navegador aporta modalidad. Añadir control de scroll, destino de foco y política de cierre exterior. Probar teclado y áreas seguras en dispositivos antes de sustituir IonModal. |
| Menú compuesto | Angular Aria Menu y CDK Overlay | La salida itemSelected unifica activación por teclado y puntero. Verificar el coste al integrarlo con carga diferida. |
| Selector simple | select nativo | Las tres opciones de incremento no requieren un patrón compuesto. |
| Orden | CDK Drag & Drop con asa y botones | El orden vive en una lista local. Se conserva el foco del botón y se anuncia la posición. |
| Compatibilidad | Ionic localizado | Mantener shell, iconos y modal existentes hasta acreditar equivalencia de cada consumidor. |

El contenedor coordina el estado de prueba. Quantity, SetRow, ExerciseOrder y SessionDock reciben inputs. Los componentes interactivos emiten intenciones. El menú y los diálogos permanecen junto al controlador de historial para coordinar foco, cierre y Atrás. La demostración no dispone de backend, credenciales, SW ni persistencia. El target público carece de ruta al laboratorio.

Web Push queda aplazado indefinidamente hasta decisión del propietario. La PR #33 ya constaba cerrada sin merge al consultar GitHub. F01 excluye su código. Las propuestas de validación por modalidad y el cambio del doble Auth requieren trabajo independiente. Véase [incidencias](INCIDENCIAS.md).
