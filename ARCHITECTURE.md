# Arquitectura de GymRoutine

## Flujo de una serie

Al confirmar una serie, el caso de uso valida carga, unidad y modalidad. El repositorio persiste la serie y su operación pendiente en una transacción Dexie. La pantalla refleja el resultado del commit local. Un coordinador independiente envía la mutación cuando puede autenticarse y recupera los cambios de otros dispositivos. Así se puede completar todo un entrenamiento con el teléfono en modo avión.

| Límite | Responsabilidad y dependencias |
|---|---|
| features | Rutas lazy de inicio, entrenamiento, rutinas, ejercicios, historial/calendario, progreso, escalada, recuperación, medidas, perfil, ajustes y acceso. Páginas standalone y fachadas Signals por flujo. |
| domain | Entidades, contratos de repositorio y casos de uso. Funciones puras para volumen, progresión, calendario y récords. Recibe reloj e identidad por contrato. |
| data/local y data/remote | Tablas Dexie, mapeadores de unidades, DTO, cliente Supabase Auth y llamadas al protocolo SQL. Un repositorio por capacidad cohesiva. |
| core | Composición por inyección, guardas, ciclo de cuenta, sincronización, actualizaciones, capacidades y errores. RxJS para eventos cancelables, suscripciones Dexie y conectividad. |
| shared y assets | Componentes accesibles, tokens SCSS/CSS, diccionario español, iconos y fotos optimizadas versionadas. Chart.js se carga al entrar en Progreso. |

El dominio desconoce Angular, Dexie y Supabase. Las páginas invocan casos de uso y observan proyecciones locales indexadas. El backend se ocupa de identidad, autorización, concurrencia y recuperación entre dispositivos. Un único frontend estático en Pages y PostgreSQL bastan para cuatro personas. Storage y Edge Functions quedan disponibles para contenido privado o lógica con secretos cuando exista una necesidad concreta. IA, puentes nativos, Capacitor y wearables quedan en la fase opcional.

## Matriz seleccionada el 29-11-2026

Versiones contrastadas con las matrices oficiales. El lockfile fija las herramientas del shell. Las dependencias previstas para persistencia, gráficas y backend se incorporarán al implementar su funcionalidad.

| Componente | Selección | Criterio |
|---|---|---|
| Node.js / npm | 24.22.3 LTS / 12.2.3 | Angular admite Node 24 desde 24.15.0. npm admite esta revisión. Un solo gestor en local y CI. |
| Angular, CLI, compiler-cli, router, forms y SW | 22.3.0 | Compilación estricta con el builder oficial 22.2.4. Manifest y configuración del SW propios. |
| TypeScript / RxJS / Zone.js / tslib | 6.0.3 / 7.8.2 / 0.16.3 / 2.9.1 | Builder requiere TS ≥6.0 y <6.1. RxJS satisface Angular e Ionic. Usar detección con Zone explícita inicialmente y comprobar overlays y navegación. |
| Ionic Angular / Ionicons | 9.0.14 / 8.1.1 | Ionic 9 soporta Angular 18–22 y declara Ionicons ^8.1.1. Usar componentes standalone. |
| IndexedDB / gráficas | Dexie 4.4.7 / Chart.js 4.6.2 | API web local e importación diferida. El metadato de Chart.js declara pnpm ≥12 para su propio entorno de desarrollo. |
| Backend | supabase-js 2.119.2 / CLI 3.4.0 | SDK requiere Node ≥22. Auth y SQL en backend local. Registrar el major PostgreSQL de la imagen de la CLI y exigir coincidencia con el proyecto gestionado antes de migrar. |
| Tests | Vitest 5.1.2, jsdom 31.0.1, Playwright 1.65.1 | Builder acepta Vitest ^5. Vite se fija en 8.3.8. Usar binarios de navegador de la versión fijada. |
| Análisis | angular-eslint 22.8.0, ESLint 10.16.0, typescript-eslint 8.74.0 | Alinear lint con CLI 22 y comprobar reglas para plantillas y TS. |

En F1.1, npm rechazó los pares incompatibles del binding WASM opcional de oxc-parser en el builder 22.3.0. El builder 22.2.4 admite Angular 22 y Vitest 5. Se fija Vite 8.3.8 también dentro del builder para evitar la revisión 8.3.2 afectada por avisos de seguridad. Revisar esta excepción al actualizar el builder. Las versiones de PostgreSQL gestionado y del navegador físico dependen del entorno que se use. [Angular](https://angular.dev/reference/versions) · [Ionic](https://ionicframework.com/docs/reference/support) · [Builder seleccionado](https://registry.npmjs.org/@angular/build/22.2.4)

## Inventario Windows y Git

Windows NT 10.0.26300, PowerShell 7.6.9. En el PATH de Codex responden Node 24.22.3, Git 2.56.0.windows.4, pnpm 11.25.0 y Poppler. Son herramientas del runtime de Codex. También se localizaron Git for Windows en Program Files, VS Code, winget y Python Launcher. Chrome 158.0.8127.37 y Edge 158.0.4370.45 figuran en el registro.

npm/npx, ng, ionic, tsc, Docker, supabase y wrangler no se resolvieron en ese PATH. Para trabajar fuera de Codex, instalar Node 24 LTS con npm o comprobar una instalación existente con `where.exe node`, `node -v` y `npm -v`. Para backend local se necesitará un motor de contenedores Linux compatible con Docker, normalmente sobre WSL2 en Windows. Instalar CLI de proyecto y navegadores Playwright en su fase. Git y VS Code ya están presentes. Usar herramientas locales al proyecto para Angular, TypeScript y Supabase.

Al inicio, árbol limpio en develop, commit e954050 compartido por main, develop y sus referencias origin locales. Origin apunta a EmilioSanchez99/GymRoutine en GitHub. El inventario contenía dos fuentes y un readme.md vacío. La visibilidad del remoto y su estado en vivo quedan por validar en el control previo al despliegue.

## Contratos de diseño

Tras la preparación del equipo se verificaron Node 24.22.3 y npm/npx 12.2.3 en el PATH de usuario, WSL 3.0.5, motor Docker Linux 29.9.3 y Compose 5.7.1. Para ejecutar el shell basta Node con npm.

[Datos e índices](docs/database.md) · [Ciclo offline](docs/offline-first.md) · [Protocolo de sincronización](docs/synchronization.md) · [Seguridad](docs/security.md) · [Interfaz](docs/design-system.md) · [Decisiones](docs/decisions/0001-base.md)

## Módulo opcional de escalada y recuperación

`src/app/training` agrupa el modelo discriminado, las validaciones, el índice reactivo y las vistas de escalada, recuperación y composición corporal. La integración usa el almacén por cuenta y el coordinador de sincronización de entrenamientos. Un diario diferenciado conserva la compatibilidad con clientes anteriores que solo entienden operaciones del gimnasio. Las pantallas secundarias se abren mediante parámetros de las rutas existentes, compatibles con el servidor HTTPS local. La semana de F4 empieza el lunes. Las estadísticas de gimnasio conservan su cálculo de F3.5.

## Actualizaciones y versiones

El build toma la versión de package.json y las novedades de CHANGELOG.md. El bundle lleva la versión instalada y ngsw.json identifica el bundle y las notas de la versión preparada. El componente de Perfil observa el servicio Updates. El usuario elige cuándo recargar. Antes de hacerlo se espera una transacción en todas las tablas de la cuenta y se consulta de nuevo la existencia de sesiones activas. La confirmación de arranque comprueba el nombre del bundle ejecutado en la misma pestaña. Una instalación nueva recupera las operaciones confirmadas mediante los diarios de la cuenta. [Políticas de concurrencia](docs/synchronization.md)

## Plantillas personales de entrenamiento

El dominio, repositorio de revisiones y asistente viven en `src/app/programs`. Las pantallas existentes consumen la rutina activa a través de `RoutineStore`. Calendario e historial conservan las fechas y los snapshots del registro real. [Modelo, sincronización y migración](docs/personal-programs.md)

## Compartición por enlace

Las pantallas de gestión y previsualización utilizan el adaptador de Supabase de programas. PostgreSQL construye snapshots versionados y escribe los ejercicios y la rutina importada en el diario privado del receptor. El cliente observa la copia mediante el mismo repositorio que usa Mis rutinas. [Contrato y recorrido entre dispositivos](docs/routine-sharing.md).
