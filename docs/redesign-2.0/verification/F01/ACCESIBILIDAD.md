# Accesibilidad · Objetivo WCAG 2.2 AA

| ID | Procedimiento y entorno | Resultado | Estado | Evidencia y seguimiento |
| --- | --- | --- | --- | --- |
| AX1 | axe-core 4.14.1 con Playwright a 402 × 874 | Vista inicial, diálogo CDK, menú, panel inferior y error en dos temas y dos motores. Las 20 ejecuciones cumplen el umbral de cero incidencias critical o serious. | PASS | [Salida](qa.txt). El filtro deja fuera niveles inferiores. |
| AX2 | Teclado, Chromium y WebKit | Foco inicial, Tab dentro de CDK, Escape, Atrás, restauración, Home, End, Enter, espacio y movimiento con botones. | PASS | [Casos automatizados](../../../../e2e/atelier/lab.qa.ts). |
| AX3 | Texto al 200 % y movimiento reducido | El contenido a 402 px admite el doble de tamaño sin exceso horizontal. La matriz responsive ejecuta prefers-reduced-motion. | PASS | La POC no define animaciones propias. |
| AX4 | Diseño táctil y contraste | Botones de ajuste de 48 × 48 CSS px, mínimos generales de 44 px para acciones. El checkbox tiene etiqueta pulsable de altura mínima 48 px. | PASS | Revisión de SCSS y cálculo de contraste más abajo. |
| AX5 | Voz y uso con una mano | Sin pruebas en dispositivos físicos. | BLOCKED | [VoiceOver, TalkBack y alcance](VALIDACION-DISPOSITIVOS.md). |

Contraste WCAG calculado sobre los valores sRGB de los tokens. Linealizar cada canal, calcular luminancia con pesos 0,2126, 0,7152 y 0,0722 y dividir las luminancias ordenadas con 0,05 añadido a ambas.

| Par | Claro | Oscuro |
| --- | ---: | ---: |
| Texto principal sobre fondo | 11,94 | 13,96 |
| Texto secundario sobre fondo | 5,32 | 8,06 |
| Borde de control sobre fondo | 3,46 | 5,12 |
| Foco sobre fondo | 8,19 | 9,36 |
| Texto de la acción principal sobre acento | 10,02 | 8,50 |

Se corrigieron la devolución de foco al disparador en WebKit, la activación del menú por teclado, la pérdida de foco al mover elementos, el desbordamiento de 28 px con texto al 200 % y el recorte de un campo activo con viewport reducido. El texto y el estado accesible complementan el color. Queda pendiente la validación asistida manual. Esta evaluación parcial no constituye una certificación WCAG.
