# GymRoutine 2.0 · Revisión conjunta F07 y F08
22 de diciembre de 2026 · Etapa 2 · Candidato visual D5.2 con correcciones técnicas

**Recomendación de bloqueo del cierre.** La aprobación visual se conserva. El LCP de Inicio offline supera en 9,6 ms el presupuesto y WebKit no reconoce el manifiesto original al recorrer C9 → D → C9. La reversión directa y el ensayo de un manifiesto de vuelta con timestamp nuevo funcionan. No se ha aplicado una excepción. Quedan comprobaciones físicas pendientes.

| Resultado | Evidencia |
|---|---|
| 19 PASS, 2 FAIL y 4 BLOCKED | Matriz.md, con límites de cada control |
| 81 unitarias de 15 archivos | Evidencias/unitFinal.log |
| 38 casos con último resultado PASS por motor | Evidencias/ultimo-por-caso.tsv. Se combinan pruebas aplicables y repeticiones dirigidas. Los cruces independientes y T25 se contabilizan aparte. |
| 59 PASS y una omisión en laboratorio | Evidencias/lab.log |
| Siete pruebas de backend local | Evidencias/accounts.log y routines.log |
| Instalación estricta, 430 paquetes, árbol de dependencias, 218 controles protegidos, lint, TypeScript, ngc, catálogo y builds | Evidencias/status.txt y registros técnicos. Los procesos sin salida pueden producir ficheros vacíos. |
| Bundle main-JOP775UI.js | T25/definitivo.json y Evidencias/ready3.log |

## Lectura recomendada
Abrir Galeria.html directamente desde la carpeta extraída. Incluye FORM Atelier, C9 y la composición aprobada de D5.2. Se han recorrido 112 combinaciones. C9 carece de comparativa para Importar en los dos temas y motores. Galeria.tsv identifica procedencias. D6 designa capturas de verificación técnica del mismo diseño. Iteraciones conserva D5, D5.1 y D5.2 y sus galerías originales. Sus horarios y accesos de QA son históricos.

F07.md y F08.md detallan la cobertura. ADR.md explica las decisiones. Incidencias.md y Validacion-y-reversion.md presentan las condiciones previas al cierre. T25/Informe.md contiene las mediciones y la optimización descartada. Reproduccion.md identifica herramientas, datos necesarios y cambios de los ensayos.

## Identidad y recuperación
Rama redesign/2.0-f07-f08-plan-diario. HEAD eed5b4ea674ab42b20536da018927e1b3c35a764. Árbol aprobado 89187964fdea38a138aa644177a0790ad13e7a4e. Árbol final c9268a4873e253af1661d0fd56f26128b12b3755. Es una identidad de contenido sin commit. Los dos recorridos de los parches producen el mismo árbol y los 45 ficheros de Codigo coinciden con sus objetos. El índice normal se mantuvo sin cambios. No hubo publicación, operaciones de producción, acceso a Supabase remoto, migraciones ni inicio de F09.

La instalación de iPhone aprobada corresponde a la revisión visual anterior. La etapa 2 se ejecutó en una copia de ensayo aislada y las correcciones verificadas se trasladaron a la copia de trabajo. No se actualizó el servicio de iPhone.
