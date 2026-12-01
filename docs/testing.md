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

## Ensayo físico de aceptación (pendiente)

Usar dos cuentas de QA sin datos personales y un origen HTTPS de ensayo con certificado confiado. Mantener el mismo origen entre las dos versiones. Registrar modelo, sistema operativo, navegador, versión de partida, versión de llegada y resultado de cada paso.

1. En iPhone, abrir el sitio en Safari, iniciar sesión y usar Compartir → Añadir a la pantalla de inicio. En Android, abrirlo en Chrome y seleccionar Instalar aplicación. Abrir el icono y comprobar navegación standalone, áreas seguras superior e inferior y orientación horizontal.
2. Abrir una rutina, esperar a que sus fotos estén disponibles y empezar una sesión. Introducir un peso decimal, repeticiones y una descarga. Cerrar el teclado. Comprobar que el valor persiste y que siguen visibles el control de confirmación y la navegación inferior.
3. Activar modo avión, bloquear el teléfono con un descanso activo y volver tras vencerlo. Contrastar la hora y el estado del descanso. Registrar por separado sonido, vibración y notificación observados con permisos concedidos y denegados. El sistema puede suspender JavaScript al bloquearse.
4. Cerrar y abrir desde el icono aún sin conexión. Verificar sesión, series y descargas por contenido. Recuperar red y comprobar cero pendientes. Verificar en una segunda instalación del mismo usuario. Entrar con la segunda cuenta y comprobar aislamiento.
5. Con una sesión y ediciones pendientes en el teléfono, servir el build N+1 aprobado en el origen de ensayo. Recuperar foco. Comprobar el aviso aplazado y que guardar otra serie conserva el cronómetro. Finalizar como incompleta, posponer la actualización y comprobar su disponibilidad en Perfil. Actualizar mediante acción explícita. Verificar versión realmente arrancada, aviso único de éxito y valores de las series y preferencias. Repetir con otra ventana abierta y documentar su versión antes y después.
6. Activar VoiceOver o TalkBack. Recorrer aviso, novedades, botones, selector de unidad y diálogo de conflictos. Comprobar orden, nombre, estado anunciado y retorno del foco. Repetir con texto ampliado y con ambos temas.

Una prueba física solo pasa cuando se documenta el resultado observado en el dispositivo. Una incidencia se registra con estado de conexión y pasos, excluyendo tokens, correos y datos personales.

## Matriz de aceptación de F5 frente al §40

| Nº | Comprobación | Evidencia y condición de cierre |
| --- | --- | --- |
| 1 | Instalación Android/iPhone | Manifest, iconos y SW en builds HTTPS. Completar la lista física anterior en los dos sistemas. |
| 2 | Distribución sin tienda | Instalación desde el origen HTTPS y lanzamiento standalone previstos por el manifest. |
| 3 | Cuatro cuentas | test:accounts usa cuatro identidades efímeras independientes de Auth. Las cuatro altas productivas quedan para la promoción autorizada. |
| 4 | Privacidad | Tests de cuentas, rutinas y training validan RLS y propietario. accounts.spec verifica cierre entre pestañas. |
| 5 | Tres rutinas | routines.test compara días, orden y copia privada. |
| 6 | 23 entradas | routines.test compara cada prescripción con el oráculo del PDF. phase-two.spec abre las fichas. |
| 7 | Pesos y repeticiones | register.spec comprueba entradas y restaura 42,5 kg × 7 desde el servidor. |
| 8 | Isométricos | register.spec registra segundos y comprueba la recuperación. |
| 9 | Unilaterales | register.spec verifica cantidades por lado. |
| 10 | Drop-Sets | register.spec comprueba segmentos y lectura del histórico. convergence.spec prueba eliminación del padre frente a alta de descarga. |
| 11 | Guardado automático | offline-routine y register comprueban persistencia y rollback de escritura fallida. |
| 12 | Recuperación de sesión | offline-routine, register y convergence cubren recarga, migración y dos sesiones activas. |
| 13 | Gimnasio sin conexión | shell y phase-two cubren shell, rutina, fotos y edición offline. |
| 14 | Sincronización | register y convergence cubren acuse perdido, identidad, conflicto y reconciliación por contenido. |
| 15 | Historial | register y training recuperan sesiones cerradas en una instalación limpia. |
| 16 | Estadísticas | Pruebas de dominio y progress-review contrastan métricas con el histórico de QA. |
| 17 | Temporizador | phase-two verifica recuperación tras reabrir. Comprobar bloqueo, sonido y vibración en hardware. |
| 18 | Calendario | phase-two y training comprueban planificación y actividad por fecha. |
| 19 | Escalada | training y convergence verifican alta, edición incompatible, resolución y baja. |
| 20 | Fatiga y medidas | training y sus pruebas de dominio cubren recuperación, unidades e IMC. |
| 21 | Interfaz accesible | design, progress-review y pwa-update cubren tamaños, temas y navegación. VoiceOver/TalkBack y áreas seguras físicas pendientes. |
| 22 | Regresión crítica | CI y suites locales de dominio, PostgreSQL, Chromium y WebKit. |
| 23 | Secretos | verify-release comprueba el contenido distribuido y los hashes del SW. Revisar además el entorno efectivo antes de publicar. |
| 24 | Documentación | Arquitectura, sincronización, seguridad, instalación, operación, recuperación y rollback en el repositorio. |
| 25 | Sin IA de pago | El flujo de QA utiliza el backend local y los recursos estáticos, incluidos arranque y registro en modo avión. |

### Reproducir la batería local

Con Docker y el backend local preparados, ejecutar desde la raíz:

```powershell
npm run lint
npm run typecheck
npm test
npm run test:accounts
npm run test:routines
node scripts/test-schema-upgrade.mjs
npm run build
npm run test:e2e -- --workers=1 --timeout=90000
npm run test:e2e -- --browser=webkit --workers=1 --timeout=90000
npm audit --omit=dev
```

El ensayo PostgreSQL crea un clúster efímero aislado sin red. Usa una identidad sintética y aplica las migraciones anteriores, abre un entrenamiento, prepara la siguiente operación y aplica la última migración. Compara el historial original y reenvía dos veces la operación. Las comprobaciones de Auth y RLS usan por separado Supabase local con cuentas efímeras. El ensayo HTTPS crea un certificado de un día para loopback. Las pruebas conservan la configuración Wi-Fi existente.

### Resultados locales de cierre de F5

| Verificación | Resultado |
| --- | --- |
| Lint, tipado estricto y compilación Angular de producción | Correctos. Carga inicial 816,39 kB, transferencia estimada por Angular 203,87 kB. |
| Unitarias | 31 de 31 superadas. |
| Supabase local | 1 prueba de cuentas y 4 de rutinas, recibos, autorización y datos de F4 superadas. |
| Migración PostgreSQL aislada | Historial de la sesión activa intacto. La operación anterior a la migración se aplicó una sola vez tras reenviarla. |
| E2E Chromium | 23 de 23 superadas en 1,8 minutos. |
| E2E WebKit | 23 de 23 superadas en 7,1 minutos. |
| Dependencias y salida pública | npm audit devolvió cero avisos para el lockfile. Verificación de hashes y patrones de secretos superada. El control rechazó un archivo de cuentas introducido en una carpeta de ensayo. |
| Preparación de Pages | Build aislado con un dominio de ensayo reservado. Se verificaron configuración pública, origen CSP y metadatos de actualización. |
| Auditoría visual | Cinco estados a 402 × 874 en ambos temas y motores. El ensayo comprueba ancho de la tarjeta y altura táctil de sus controles. [Galería](design/reviews/f5/README.md) |

Las baterías de navegador incluyen la regresión de F1 a F4. El ensayo HTTPS mantiene una segunda ventana abierta, interrumpe el envío de operaciones y compara el contenido local después de actualizar y volver atrás. El fallo deliberado del manifiesto se presenta al usuario y permite reintentar. Las pruebas físicas y la validación del correo externo figuran por separado en esta guía y en despliegue.

El 1 de diciembre de 2026 el propietario confirmó que probó F5.2 en iPhone y Android y que funciona correctamente. La confirmación no desglosa pruebas individuales de VoiceOver, TalkBack, teclado o áreas seguras.
