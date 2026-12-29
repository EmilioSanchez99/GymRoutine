# TECHNOLOGY-DECISION — ADR 2.0

**Decisión:** Angular + UI propia + CDK/Aria selectivos, aprobada como dirección; implementación condicionada a POC. Baseline `712fb2adcb097e6ca08e82c565c968b3d296f247`.

## Stack y contratos

| Capa | Verificado en package.json | Decisión |
|---|---|---|
| Angular core/router/forms/SW | 22.3.0 | conservar; no actualización mayor simultánea |
| Ionic | 9.0.14 | conservar compatibilidad en transición; retirar componente por componente |
| Ionicons | 8.1.1 | reutilizar o sustituir con SVG consistente, validar licencia |
| TypeScript / RxJS / Zone | 6.0.3 / 7.8.2 / 0.16.3 | no migrar a zoneless en el mismo cambio |
| Dexie / Supabase JS | 4.4.7 / 2.119.2 | preservar API, owner, esquema y protocolos |
| Chart.js | 4.6.2 | conservar cálculos y lazy load; adaptar gráfica y tabla accesible |
| Angular build / Vite | 22.2.4 / 8.3.8 | mantener excepción de lockfile hasta decisión separada |
| Vitest / Playwright | 5.1.2 / 1.65.1 | reutilizar CI y ampliar |
| Node / npm | 24.22.x / 12.2.x; CI 24.22.3/12.2.3 | reproducir CI, no actualizar sin motivo |
| CDK / Angular Aria | no presentes en package.json | verificar versión exacta 22 compatible y licencia antes de instalar |

## Alternativas y motivo

Angular con SCSS propio minimiza reescritura; CDK/Aria aportan gestión de foco, diálogos, teclado y drag/drop sin imponer aspecto. Angular con Tailwind añadiría una segunda convención de estilos; no es necesario. Ionic profundamente personalizado es plan B si overlay o scroll no se reproducen con fiabilidad. React/Radix, Vue, SvelteKit no aportan libertad visual adicional suficiente para reescribir fachadas, rutas y SW; React Native/Expo y Flutter cambiarían la persistencia nativa, distribución y pruebas. Capacitor queda en decisión futura: mismo frontend posible, pero origen y storage nativos distintos; no prometer acceso a IndexedDB de la PWA ni Live Activities sin extensión nativa. No añadir servicios de pago ni Web Push de PR #33 sin autorización.

## Arquitectura objetivo (propuesta, no árbol existente)

- `src/app/ui/atelier/`: presentacionales standalone, tokens, SVG, primitives, sin acceso directo a Dexie/Supabase. Inputs explícitos, outputs de intención; semántica nativa.
- `src/app/shell/`: navegación, safe areas, dock sesión, gestión de foco, adaptador de rutas. Mantener URLs públicas y guardas.
- Features actuales `workouts`, `programs`, `progress`, `training`, `auth`: páginas/fachadas Signals; separar templates extensas sin reescribir casos de uso.
- `RoutineStore`, `AccountDatabase`, `workout-sync`, `program-repository`, `RoutineSharing`, `Auth`, `Updates`, `statistics`, `rest-clock`: contratos de negocio preservados. La separación ideal documentada no equivale a módulos de dominio físicamente existentes; inventariar imports.
- `src/styles/atelier/`: capas tokens/reset/base/componentes/utilidades limitadas; no cascadas globales que rompan pantallas antiguas. Mantener `styles.scss` y `redesign.scss` como puente hasta migrar todos los flujos. No borrar CSS antiguo mientras exista consumidor.

## POC F01: gate obligatorio

1. Inventariar imports `@ionic/angular`, `ion-*`, providers, router, overlays, CSS imports, iconos y pruebas; identificar quién depende de scroll/foco/safe-area.
2. Consultar documentación oficial, metadatos npm y peers de versiones propuestas. Comprobar licencia de paquetes y fuentes; fijar versiones exactas, lockfile, `npm ci --strict-peer-deps`. Si falla, no usar force/legacy-peer-deps.
3. Probar diálogo CDK o nativo con teclado iOS, foco inicial/restaurado, scroll interno, Escape, click exterior y safe area; menú y selección con Aria; drag/drop con alternativa teclado.
4. Probar una fila de serie y dock con input decimal, commit simulado/fallido, teclado y viewport. La POC no modifica persistencia ni datos reales.
5. Medir bundle inicial, rutas lazy, LCP/INP/CLS y tarea de registro contra baseline en mismo dispositivo/fixture. Documentar diferencias, no declarar más rendimiento sin medir.
6. Si una primitiva falla, conservar Ionic de forma localizada o HTML nativo accesible, registrar ADR y pedir aprobación de desviación. Retirada total solo tras cero consumidores y todos los gates.

## PWA y dependencias

Conservar scope/origen, manifest, GYM_RELEASE, ngsw y `Updates`; verificar recursos WOFF2 y SVG versionados en estrategia cache y navegación lazy offline. No activar versión en una pestaña sin comprobar compatibilidad de chunks y recarga segura. Mantener fotos lazy, indicar disponibilidad real. No cachear respuestas privadas por SW compartido. Fuentes Fraunces y Manrope autoalojadas con licencia, comprobar métricas contra referencia; iconos propios sin descargar durante entrenamiento. Preferencia de tema por dispositivo, sistema/manual según contrato existente.

## Fuentes

[package.json](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/package.json), [arquitectura](https://github.com/EmilioSanchez99/GymRoutine/blob/712fb2adcb097e6ca08e82c565c968b3d296f247/ARCHITECTURE.md), [Angular Aria](https://angular.dev/guide/aria/overview), [CDK](https://material.angular.dev/cdk/categories), [Angular versions](https://angular.dev/reference/versions), [SW](https://angular.dev/ecosystem/service-workers/communications), [Ionic Shadow Parts](https://ionicframework.com/docs/theming/css-shadow-parts), [Capacitor](https://capacitorjs.com/docs), [WCAG 2.2](https://www.w3.org/TR/WCAG22/). Los enlaces son fuentes de validación; no se ha instalado CDK/Aria ni ejecutado POC en esta etapa.
