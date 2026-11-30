# GymRoutine · F3.5 referencia de rediseño

Fuente visual: `prototype.html` y `mockups/`. El prototipo es una referencia HTML/CSS estática con navegación y algunos controles de muestra, NO una aplicación funcional ni código de producción. Las cifras, fechas, nombres y estados son ficticios. El prototipo presenta el modo oscuro; adaptar modo claro con tokens y validar contraste. Los iconos de ejercicios son sustitutos de fotografías: utilizar los assets ya existentes del catálogo cuando estén disponibles. No inventar fotografías ni estados.

## Reglas
- Mantener Angular/Ionic, rutas, autenticación, permisos, datos históricos, Dexie, sincronización, PWA y lógica de negocio. No sustituir la aplicación por el prototipo ni copiar su JavaScript de demostración.
- Centralizar tokens. Tipografía del sistema, títulos 30px, títulos de sección 17px, tarjetas 15px, cuerpo 14–16px, secundarios 12px. Márgenes horizontales 20px, separación de secciones 22–24px, tarjetas 16px de padding. Objetivos táctiles >=44px. No copiar el indicador de prototipo ni la barra de estado del sistema.
- Fondo oscuro, superficies con contraste discreto, bordes suaves, sin sombras pesadas. Verde lima solo para CTA principal, selección, avance y éxito; acciones secundarias neutras. Estados de error y advertencia diferenciados con texto además de color.
- Barra inferior persistente con safe area real, iconos 22px, etiquetas legibles (12px recomendado si caben). No ocultar contenido detrás de ella. Evitar desbordamientos y probar teclado iOS. Respetar reduced motion, foco y contraste WCAG AA.
- No usar desplegables HTML por defecto como navegación principal. Usar filas de navegación, páginas de detalle y acordeones con estilos cuando realmente ayuden. Mantener todos los controles de edición existentes en un modo edición o panel accesible, incluidos guardar series y reordenar.

## Pantallas
- Inicio: fecha, título, semana visual, progreso semanal, siguiente sesión, tarjetas de los tres días. La métrica debe contar sesiones completas de gimnasio frente al objetivo real, no sesiones canceladas. Conservar selección manual, última sesión y continuar sesión activa cuando corresponda.
- Entrenamientos: tarjetas numeradas con metadatos y acceso a detalle; biblioteca accesible mediante una tarjeta y buscador. Detalle con iniciar sesión y editar; fichas y edición de series no mezcladas con la vista de consulta. Mantener las tres rutinas reales y sus 23 entradas.
- Calendario: mes visual, puntos por actividad, semana planificada editable, historial con fecha, estado y acceso al detalle. Soportar varias actividades por día, fechas locales y estados reales; no mostrar datos ficticios.
- Progreso: filtros temporales, métricas en cuadrícula, gráficas compactas y escalas legibles; mantener todos los indicadores F3 existentes, incluyendo 1RM cuando aplicable, PR, progresión, distribución muscular y detalle de ejercicio. Mostrar estados vacíos honestos. No cambiar fórmulas ni inventar resultados.
- Perfil: sincronización real, ajustes agrupados, controles de tema/unidades/avisos, edición de perfil, cuenta y cierre de sesión. Preservar todos los ajustes existentes y las restricciones de la PWA.
- Entrenamiento activo: referencia conceptual (no apareció en la grabación). Priorizar tabla de series, pesos/reps, tipos avanzados, Drop-Sets, timer y finalizar. Adaptar al comportamiento real y a ejercicios por tiempo o por lado.

## Verificación
Usar capturas Playwright de Chromium y WebKit a 402×874 CSS px, con otros anchos de 360 y 430. Comparar jerarquía, tamaños, alineación, espaciado, estados y desplazamiento. Revisar iPhone real; no afirmar paridad física a partir de emulación. Usar datos de prueba aislados y no sobrescribir datos personales. No confundir los controles de ejemplo del HTML con comportamiento definitivo. Mantener todos los tests existentes y añadir regresiones. No avanzar F4 ni desplegar sin autorización.
