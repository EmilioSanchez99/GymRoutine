# Incidencias y condiciones de aceptación

## Hallazgos de la campaña
- **T19 · WebKit, abierto.** La secuencia C9 → D → C9 con el manifiesto original no emite el segundo VERSION_READY en 40 segundos. crossFinal y crossDef muestran el mismo resultado. diagnose.log confirma que se sirvió C9 y que el service worker informó NO_NEW_VERSION_DETECTED. En Chromium pasó el recorrido exacto. En ambos motores pasaron D → C9 directo y D → C9 → D de ensayo con diez operaciones sincronizadas. No se observó pérdida en las transiciones completadas. El fallo afecta al reconocimiento de la vuelta a una versión ya conocida.
- **Mitigación verificada, pendiente de decisión.** En WebKit, restamp.cjs cambia en memoria solo timestamp del ngsw.json de vuelta. Conserva el bundle main-3K64E3MP.js y los hashes de sus recursos. Con un manifiesto de identidad nueva se obtuvieron ambos eventos y dos escrituras por transición. Se verificaron propietario, sesión, snapshots, series, descanso, borrador, marcador de borrado y cola. No se modificó C9. Antes de aceptar una reversión operativa hay que autorizar y ensayar el manifiesto de vuelta independiente o resolver el reconocimiento del manifiesto previo.
- **T25 · abierto.** Inicio offline 102 ms. Se pidió autorización para una excepción específica. No se da por concedida. Sin revisión del propietario el presupuesto sigue en 92,4 ms.
- **Validación física pendiente.** Controles T06, T22, T23 y T24. Ver Validacion-y-reversion.md.

## Heredadas
- INC-01 sigue abierta para el arranque offline temprano en WebKit. El resultado con caché preparada no cubre el corte antes de que el service worker tome el control.
- INC-02 conserva la compatibilidad consolidada en F06. Las pruebas de migración local y persistencia se mantienen.
- INC-03 sigue abierta para el doble de autenticación. La prueba T17 simula caducidad y rechazo de renovación en el banco. Las operaciones de acceso ordinarias usan cuentas reales de prueba locales. El doblaje no sustituye una expiración real prolongada.
- INC-04 sigue pendiente de arrastre físico. El laboratorio registró 59 pruebas superadas y una omitida en WebKit para arrastre táctil emulado.
- INC-05 sigue abierta para el laboratorio parametrizado sin red. Se verificó la PWA preparada con recursos visitados. No se generaliza ese resultado al laboratorio.
- **F09, resolución obligatoria.** Revisar récords de duración con convención desconocida. Mantener la separación entre variantes y evitar comparaciones inferidas. No se ha iniciado F09.
