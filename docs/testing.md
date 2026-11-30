# Estrategia de pruebas

Las pruebas automatizadas y los dispositivos físicos aportan evidencias distintas. Usar una base Supabase local desechable, usuarios sintéticos A y B e instancias de navegador aisladas. Las cuentas reales no intervienen en CI. Vincular cada prueba a fase, requisito y resultado observable.

| Nivel | Casos y oráculos |
|---|---|
| Dominio · Vitest | Parsear 12,5 y 52,5, convertir kg/lb sin alterar histórico. Dos mancuernas de 12,5 kg × 10 = 250 kg. Contar izquierda/derecha una sola vez. Dos lados × 30 s = 60 s sin tonelaje. |
| Técnicas y progreso | §13: 60×10 + 45×9 + 30×8 + 15×7 = 1.350 kg, 34 reps y 3 descargas. Excluir segmentos incompletos. Cubrir calentamiento, aproximación, AMRAP, fallo, superserie y Rest-Pause. Tres series a 50×12 en rango 8–12 permiten sugerir 52,5 si RIR e incremento lo admiten. Con una a 11 mantener. |
| Seed y calendario | Comparar las 23 posiciones y rangos con tablas pp. 3–5 y fotos/técnica pp. 6–11. Repetir seed dos veces. Conservar cambios privados. Aceptar lunes doble, descanso registrado y fecha local en medianoche/cambio horario. |
| Persistencia · navegador real | Inyectar fallo entre escrituras y exigir rollback completo. Recargar, cerrar y abrir sesión activa en modo avión. Simular cuota agotada. Confirmación visual solo tras commit. Nueva versión Dexie conserva borradores y outbox anterior. |
| Contrato SQL y Auth | Crear desde cero y migrar desde esquema previo. Comparar API directa y RPC como anónimo, A y B para cada verbo y cada relación. Verificar recuperación, caducidad, login, logout y limpieza entre pestañas. |
| Protocolo · dos clientes | Repetir UUID tras pérdida del acuse, conflicto en igual campo, ediciones disjuntas, dos series añadidas a misma posición, borrado frente a edición. Interrumpir pull a media página, simular 401/403/429/5xx, bloqueo temporal y reconexión. Ambas réplicas convergen tras resolver y conservan todas las series aceptadas. |
| E2E · Playwright Chromium/WebKit | Login → selección manual → guardar serie y descargas → cerrar → restaurar offline → acabar → sincronizar → ver detalle en otro dispositivo. Comprobar guardas, teclado, rutas profundas, actualización aplazada y cuenta B tras A. |
| Accesibilidad y rendimiento | Verificar tabulación, contraste, estados vacíos/errores, ampliación y lectura de gráficas. Medir en dispositivo representativo el tiempo acción→commit visible y registrar percentil 95, versión y tamaño de historial. Verificar cero esperas HTTP en ese flujo. |

## Ejecución y evidencias

En F1 crear scripts npm para lint, typecheck, test unitario sin watch, build de producción y E2E. En cada PR ejecutar instalación reproducible, comprobaciones estáticas, unitarias y build. Ejecutar integraciones con backend local para cambios de datos, Auth o sync. Ejecutar E2E críticos antes de integrar e incluir Chromium y WebKit antes de cerrar fase. Probar SW sobre artefacto compilado servido en localhost o HTTPS. Adjuntar resultados y trazas sanitizadas de fallos.

En iPhone físico probar «Añadir a pantalla de inicio», standalone, safe areas, teclado decimal, bloqueo con temporizador, vuelta desde segundo plano, cierre y arranque offline. En Android físico verificar instalación Chrome, icono maskable, atrás, teclado, vibración si disponible y reconexión. Registrar modelo, SO, navegador, build, pasos, esperado y observado. La emulación WebKit en Windows no certifica Safari en un iPhone.

La salida de cada fase exige además los escenarios de [ROADMAP](../ROADMAP.md), revisión de regresiones y evidencia del resultado. En fase documental validar archivos, enlaces y fuentes. Las pruebas de aplicación empiezan al existir código.

Las pruebas de F2 en e2e/phase-two.spec.ts recorren los tres días y sus 23 fichas desde sesiones activas, decodifican las imágenes, editan el plan offline, cambian el tema y completan una serie por teclado con zoom del 200 %. También cubren la persistencia del descanso, el aviso visual y la consulta del histórico después de reasignar un día. La prueba de PostgreSQL comprueba propietario, reenvío de recibos y rechazo de una versión antigua. La audición con un lector real y las señales con el dispositivo bloqueado requieren comprobación manual en la plataforma de destino.

F3 amplía la prueba de registro por teclado de e2e/phase-two.spec.ts. Desde el histórico abre el ejercicio, consulta una serie sin red y recarga la ruta. Una instalación nueva recibe la sesión a través de Supabase y presenta una serie efectiva y 90 kg. Al entrar con una cuenta vacía se verifica el estado vacío y cero series. statistics.spec.ts y set-record.spec.ts contienen los oráculos deterministas de progreso.

## Regresión visual F3.5

El recorrido `e2e/design.spec.ts` crea una sesión mediante los controles de la aplicación, confirma una serie, cierra la sesión y abre las ocho pantallas. Se comprueban el color del tema y el ancho del contenido tras cada cambio de viewport. La prueba de pérdida del acuse envía la petición real y simula el fallo al devolver la respuesta al cliente. Los recorridos de arranque, recarga y sincronización offline utilizan el service worker de producción. La prueba de recuperación de contraseña usa una cuenta efímera exclusiva. Los comandos para regenerar los PNG y las referencias de comparación están en la [galería](design/final/README.md).

## F4

La suite de dominio comprueba duración, límites de escalas, cero y ausencia de datos, fechas válidas, cambio de semana, IMC y agregación de actividad con una fecha compartida. Las pruebas SQL crean usuarios efímeros y verifican propietario, recibos, conflicto, borrado y validación del servidor. El recorrido de migración abre bases Dexie v1 y v2 con sesión activa y operación pendiente, comprueba la identidad de la operación y fuerza un error de cuota para comprobar la atomicidad.

El recorrido `e2e/training.spec.ts` registra y corrige desde la interfaz en la PWA de producción. Comprueba borrador tras recarga, modo avión, otra instalación, unidades, activación reversible, avisos y eliminación confirmada. Para reproducir con el backend local preparado:

```powershell
npm run typecheck
npm run lint
npm test
npm run test:accounts
npm run test:routines
npm run build
$env:GYMROUTINE_F4_REVIEW='docs/design/reviews/f4'
npm run test:e2e -- --workers=1 --timeout=90000
npm run test:e2e -- training.spec --browser=webkit --workers=1
```

Las dos invocaciones crean sus propios usuarios. La captura se realiza a 402 × 874 y la prueba comprueba el ancho de contenido a 360, 375, 390, 402, 430 y 1024 px. WebKit de escritorio cubre el motor de renderizado. La instalación física en iOS requiere el dispositivo. [Comparación visual](design/reviews/f4/README.md).

**Verificación local del 30 de noviembre de 2026.** Lint, tipado y build de producción correctos. Pasaron 31 pruebas unitarias, 4 pruebas de integración de cuentas y base de datos, 15 recorridos Chromium y el recorrido F4 en WebKit. Se repitieron las 5 pruebas de registro tras añadir comprobaciones de RIR cero y RPE tras recarga. La galería contiene 64 capturas de la aplicación y 14 del prototipo. Firefox no estaba instalado en este entorno.
