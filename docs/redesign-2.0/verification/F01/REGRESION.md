# Regresión · 16/12/2026

Windows, Node 24.22.3 y npm 12.2.3. Laboratorio en 127.0.0.1:4175, producto de ensayo en 127.0.0.1:4173 y backend aislado. [Comandos y adaptaciones del entorno](COMANDOS.md). Cada salida de Playwright enumera los casos por motor, archivo y línea con duración. La regresión de producto se ejecutó sobre el build con configuración de loopback, independiente del target de la POC.

| ID | Requisito y procedimiento | Resultado observado | Estado | Evidencia y seguimiento |
| --- | --- | --- | --- | --- |
| G01 | git rev-parse y git merge-base | Ambas bases estables en 712fb2a, contiene bd806b0 y protocolo 2 | PASS | [Informe](README.md) |
| G02 | Manifiesto de planificación y referencias, SHA-256 | 218 entradas coincidentes | PASS | [Manifiesto](../../MANIFEST.sha256) |
| I01 | npm ci --strict-peer-deps | 428 paquetes base, 430 con CDK y Aria, 431 con axe en instalación limpia final | PASS | [Comandos y advertencias](COMANDOS.md) |
| Q01 | npm run lint y npm run typecheck | Salida 0. Se verificaron también los tipos de la suite Playwright aislada y las plantillas en el build de QA. | PASS | [Calidad](calidad.txt) |
| Q02 | npm test | 55/55 en 11 archivos | PASS | [Calidad](calidad.txt). INC-03 permanece abierta. |
| Q03 | Python 3.14 unittest discover en scripts/catalog | 3/3 | PASS | [Calidad](calidad.txt) |
| Q04 | npm run build | Build 1.4.0 de 741,23 kB, sin ruta a la POC | PASS | [Calidad](calidad.txt) |
| DB1 | with-qa-accounts accounts y routines | 1 + 6 casos, aislamiento, recibos, autorización, conflictos, borrado y RLS | PASS | [Backend](backend.txt) |
| DB2 | node scripts/test-schema-upgrade.mjs | PostgreSQL sin red, rutina y sesión preservadas, operación aplicada una vez | PASS | [Backend](backend.txt) |
| E01 | Playwright producto Chromium | 33/33 con 22 cuentas nuevas | PASS | [Todos los casos](chromium.txt) |
| E02 | Playwright producto WebKit | 33/33 con otras 22 cuentas | PASS | [Todos los casos](webkit.txt) |
| T21 | Pruebas de shell, enlaces e historial de la aplicación y navegación Atrás de QA | Temas, modales, menú, panel y recuperación de sesión minimizada | PASS | [QA](qa.txt), E01 y E02 |
| T23 | Matriz responsive, inputmode, rotación y ampliación | 28 vistas más 18 capturas de estados. Viewport reducido y texto al 200 % | PASS | [Galería](comparacion.html) |
| T24 | axe y teclado en la POC | 20 análisis sin incidencias graves, devolución de foco y botones de reordenación | PASS | [Accesibilidad](ACCESIBILIDAD.md) |
| T25a | Corte temprano WebKit, por controlador o solo índice | HTTP 504 con caché incompleta, 6/6 fallos, INC-01 previa | FAIL | [Registro](offline.txt). Resolver en tarea independiente. |
| T25b | Preparación completa, los 35 recursos presentes | 3/3 en cada motor. Chromium completó también los otros seis escenarios | PASS | [Registro](offline.txt) |
| T25c | Medición de laboratorio | Costes, tiempos y dispersión por escenario | PASS | [Rendimiento](RENDIMIENTO.md). Los presupuestos se califican por separado. |
| FIS | Voz, uso con pulgar, bloqueo, teclado físico y PWA instalada | Aplazamiento autorizado. La suite de QA omite en WebKit el gesto CDP exclusivo de Chromium | BLOCKED | [Procedimiento](VALIDACION-DISPOSITIVOS.md). Antes de lanzamiento. |
| CAMPO | INP representativo y CLS de visita completa | Sin muestra válida de sesiones de campo | BLOCKED | Medir en entorno y dispositivos de referencia. |

Las dos suites de producto incluyen catálogo, cuentas, invitaciones, planificación, resolución de conflictos, sesiones y descargas, historial, operaciones pendientes, migraciones de Dexie y actualización HTTPS con reversión entre builds de ensayo. La actualización real 1.4.0 → 2.0 requiere un build futuro. F01 usó el esquema de ensayo existente de F00 y el script original de actualización en un contenedor separado. No aplicó migraciones remotas.
