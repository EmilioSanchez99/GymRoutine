# GymRoutine 2.0 · F01 · FORM Atelier

**Recomendación al propietario — ACEPTAR F01 CON CONDICIONES.** La arquitectura es viable para las primitivas probadas. La decisión formal queda pendiente del propietario. El presupuesto histórico de LCP requiere revisión expresa. El aplazamiento de la validación física ya fue autorizado y se mantiene como requisito previo al lanzamiento.

[Abrir galería comparativa](comparacion.html) · [Resultados de las seis POC](POC-RESULTADOS.md) · [Regresión](REGRESION.md) · [Mediciones](RENDIMIENTO.md) · [Accesibilidad](ACCESIBILIDAD.md)

## Qué se ha probado

El laboratorio independiente gymroutine:atelier combina Angular 22, Signals, Forms, componentes standalone, CDK y Angular Aria. Sus datos son sintéticos. Se ejercita una serie de Jalón al pecho y tres ejercicios, con 57,5 kg anteriores, 60 kg preparados y diez repeticiones. La aplicación pública conserva su entrada y sus rutas. La copia de control de 1.4.0 y el build público actual generan los mismos hashes para los 298 recursos del manifiesto.

| Muestra | Resultado en QA |
| --- | --- |
| A · Diálogos | CDK Dialog y panel modal nativo con foco, Escape y Atrás. |
| B · Menú | Angular Aria, CDK Overlay y selector nativo. Activación por puntero y teclado. |
| C · Cantidades | Edición decimal, incremento configurable y diferenciación de ausencia, cero e inválido. |
| D · Serie | Fila activa y confirmación desde menú o dock. Error simulado, borrador y reintento. |
| E · Dock | Estado minimizado, recuperación, objetivo, descanso de muestra y ajuste del campo activo al viewport. |
| F · Orden | Arrastre con ratón, gesto emulado en Chromium y alternativa con foco y anuncio. |

Los 55 casos de Vitest, 3 de Python, 7 de backend, actualización de esquema y 33 casos de producto por motor pasaron. En el laboratorio pasaron 15 pruebas y se omitió un gesto CDP exclusivo de Chromium en WebKit. En el ensayo separado de corte temprano se reprodujeron seis fallos de instalación incompleta de WebKit. Con la caché preparada pasaron 3/3 por motor. Las tres incidencias heredadas tienen seguimiento independiente. [Detalles y propuesta de validación por modalidad](INCIDENCIAS.md)

La interfaz utiliza las fuentes reales, con licencia OFL, en el laboratorio. El catálogo muestra referencias anteriores distintas del fixture solicitado. Las capturas documentan las diferencias de geometría, número de controles y contenido. [Chromium claro](atelier-chromium-light-402.png) · [Chromium oscuro](atelier-chromium-dark-402.png) · [WebKit claro](atelier-webkit-light-402.png) · [WebKit oscuro](atelier-webkit-dark-402.png)

## Base, alcance y reversión

- Base estable 1.4.0 en 712fb2adcb097e6ca08e82c565c968b3d296f247. main y develop ya coincidían localmente y en GitHub en la comprobación inicial. El commit bd806b0 es ancestro. Se verificaron protocolo 2 y marcadores erase:. CI 103 superada.
- Inicio en main con docs/redesign-2.0 sin seguimiento. Se crearon localmente redesign/2.0 y redesign/2.0-f01-poc, ambas sobre la base indicada. El checkout permanece en la rama de fase con cambios sin commit. La planificación y las evidencias F00 siguen sin seguimiento. Se propone incorporarlas por separado con un commit documental si se autoriza.
- Cambios en package.json y package-lock.json para CDK y Aria 22.3.0 y axe-core 4.14.1 de desarrollo. angular.json añade un target de QA con tsconfig, entrada y estilos propios. src/app/ui/atelier contiene el laboratorio, controles, fuentes y licencias. e2e/atelier y playwright.atelier.config.ts aíslan los casos del servidor de producto. Las evidencias de la fase están en esta carpeta.
- El alcance conserva Ionic, las 15 tablas, Dexie, identidad y datos por cuenta, borradores, sesiones, snapshots, temporizador, colas, sincronización, recibos, resolución de conflictos, protocolo 2, RLS y Service Worker. La PR #33 ya estaba cerrada sin merge. Web Push sigue aplazado indefinidamente. El trabajo quedó local, sin publicación, integración ni despliegue.

[Decisión técnica](ADR-F01.md) · [Dependencias y licencias](DEPENDENCIAS.md) · [Inventario Ionic](INVENTARIO-IONIC.md) · [Comandos](COMANDOS.md) · [Reversión](ROLLBACK.md)

## Revisión local desde el PC

Con las dependencias instaladas, desde la raíz del repositorio ejecutar en terminales separadas el build y la vista previa. Abrir http://127.0.0.1:4175 y detener la vista previa con Ctrl+C al terminar. La galería HTML se puede abrir directamente.

```powershell
node node_modules/@angular/cli/bin/ng.js run gymroutine:atelier
node node_modules/vite/bin/vite.js preview --outDir .local/atelier/browser --host 127.0.0.1 --port 4175 --strictPort
```

## Decisiones pendientes

1. Revisar la desviación del LCP respecto de F00 y aprobar expresamente la excepción si se acepta el control contemporáneo. Mantener el presupuesto para una futura integración con carga diferida.
2. Mantener el aplazamiento físico autorizado y completar la [matriz de iPhone y Android](VALIDACION-DISPOSITIVOS.md) antes de lanzar. Validar lectores, teclado, arrastre WebKit y áreas seguras antes de sustituir cada equivalente Ionic.
3. Revisar los fallos preexistentes y asignar INC-01, INC-02 e INC-03 por separado. La actualización real 1.4.0 → 2.0 y las métricas de campo requieren una versión futura.
4. La aceptación de F01, cualquier commit o integración y el inicio de F02 requieren autorización independiente. El sistema visual definitivo queda pendiente.

## Propuestas para Git

**Commit** — `feat(atelier): evalúa el registro de series y los controles móviles en una vista aislada`

**PR hacia redesign/2.0** — «Añade un laboratorio local de FORM Atelier con controles propios, CDK Dialog, Overlay, Drag & Drop, Angular Aria Menu y HTML nativo. Incluye pruebas de foco, Atrás, accesibilidad, registro sintético y reordenación, junto con 46 capturas y regresión de 1.4.0 en Chromium y WebKit. El manifiesto de recursos de producción coincide con la base limpia. Revisar la diferencia de LCP frente a F00, el fallo previo de preparación offline y la validación pendiente en dispositivos. La guía de reversión cubre código, configuración y dependencias».
