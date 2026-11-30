# Diseño para registrar entre series

Cinco pestañas persistentes: Inicio, Entrenamientos, Calendario, Progreso y Perfil. Inicio ofrece continuar la sesión activa como acción principal. En su ausencia, recomienda el día del plan personal y permite elegir manualmente o continuar la secuencia. Muestra saludo, fecha, semana, siguiente y último entrenamiento, acceso a los tres días y resumen de gimnasio, escalada y descanso.

## Tokens iniciales

| Rol CSS | Oscuro | Claro propuesto |
|---|---|---|
| --background / --surface / --surface-elevated | #101215 / #191C21 / #252A30 | #F6F8F4 / #FFFFFF / #E9EEE6 |
| --primary / --on-primary | #B9F65D / #101215 | #355D0B / #FFFFFF |
| --text / --text-secondary / --border | #F5F5F5 / #A1A1AA / #373D45 | #172014 / #46523F / #A5B09F |
| --success / --warning / --error / --info | #22C55E / #F59E0B / #EF4444 / #3B82F6 | #166534 / #794400 / #A61D24 / #174998 |

Mapear roles a variables Ionic y probar cada combinación usada. Borde decorativo y contorno interactivo necesitan tokens distintos si el contraste lo exige. Tema de sistema inicial y elección explícita persistida. Fuente de sistema local, cifras tabulares para carga y reloj. Escala tipográfica 14/16/20/28 px relativa a la configuración del usuario. Espaciado 4/8/12/16/24/32, radios 12/16, sombra suave solo en superficies elevadas. Controles táctiles de al menos 44 × 44 CSS px. Safe areas y contenido desplazable con teclado abierto.

## Componentes y estados

- **Registro de serie.** Foto y técnica accesibles, rango y descanso junto al nombre. Últimos pesos como referencia con acción «Usar valor». Entrada decimal con coma, reps/segundos y lado claramente etiquetados. Confirmar o desmarcar, añadir o quitar serie. En un Drop-Set, tramos ordenados bajo la principal con acción explícita para terminar el conjunto.
- **Sesión activa.** Cabecera con tiempo y progreso, foco en ejercicio actual, acceso a historial y técnica sin perder borradores. Finalizar requiere distinguir completada e incompleta. Volver atrás conserva estado.
- **Calendario.** Alternar semana/mes. Cada fecha abre plan y actividades realizadas. Icono, texto y estado distinguen gimnasio, escalada, descanso y pendientes, incluidas dos actividades el lunes.
- **Progreso.** Filtros semana, mes, tres/seis meses, año y todo el historial. Gráficas diferidas con unidades, leyenda, resumen textual y valores accesibles. Estado vacío con explicación hasta registrar datos reales.
- **Perfil y biblioteca.** Ajustes agrupados por cuenta, unidades/tema, descanso, planificación y sincronización. Ficha con foto orientativa, músculos principales y secundarios en diagrama y texto, técnica, errores, objetivos, alternativas documentadas, historial y estadísticas.
- **Feedback.** Confirmación local discreta y estado de envío separado. Error de guardado persistente con reintento. Skeleton solo mientras se leen datos. Vista de conflicto identifica ambos valores y la serie afectada. Temporizador visible aunque no haya sonido o vibración.

## Verificación visual

Probar móvil de 320 CSS px, móvil habitual, tableta y escritorio a 200 % de zoom. En pantallas anchas, centrar el formulario y colocar contexto al lado. Contraste de texto normal ≥4,5:1, texto grande y componentes activos ≥3:1. Tabulación, foco visible tras navegación y diálogo, lector de pantalla, nombres accesibles y avisos de estado sin anunciar cada segundo. Respetar movimiento reducido, orientación y tamaño de letra. Comprobar con teclado real que la acción de guardar sigue alcanzable.

En F2 la preferencia de apariencia se aplica también al acceso y se conserva en el navegador. El tema Sistema sigue los cambios de la preferencia del sistema operativo. El calendario mensual incluye abreviaturas con leyenda y el día seleccionado expone aria-pressed. El temporizador expone la cuenta con role=timer y anuncia el cambio de estado por separado para evitar leer cada segundo.

## Referencia F3.5

El [prototipo](design/prototype.html) fija proporciones y jerarquía. Los [tokens](design/design-tokens.json) se aplican desde `src/redesign.scss`, cargado después de la base Ionic. La hoja compartida agrupa navegación, tarjetas, métricas, ajustes y registro de series. Consulta el [índice de capturas](design/final/README.md) para revisar las ocho pantallas con datos de QA.

## Escalada y recuperación

El ámbar identifica escalada en tarjetas, series temporales y acción de registro. En el tema claro se utiliza una variante oscura para texto. El calendario muestra puntos de color con leyenda y anuncia las actividades por su nombre a los lectores de pantalla. La valoración subjetiva es optativa y admite retirar un valor. Los gráficos incluyen una alternativa textual. El prototipo de F4 y la galería de comparación están en `docs/design/`.
