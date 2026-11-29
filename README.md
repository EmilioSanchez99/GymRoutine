# GymRoutine

PWA privada en español para cuatro personas que combinan gimnasio y escalada. El objetivo principal es poder registrar una serie en el gimnasio, cerrar el móvil y recuperar el entrenamiento incluso sin cobertura.

El shell de F1.1 permite navegar entre cinco secciones y abrir la información de GymRoutine en Perfil. La autenticación y los datos de entrenamiento corresponden a los siguientes incrementos.

## Desarrollo local

Con Node 24.22.3 y npm 12.2.3, ejecuta `npm ci --strict-peer-deps` en la raíz y después `npm start`. Abre [localhost:4200](http://localhost:4200). Para probar el service worker, ejecuta `npm run build` y `npm run preview`, abre [localhost:4173](http://127.0.0.1:4173) con conexión y recarga después en modo offline.

Usa `npm run lint`, `npm run typecheck` y `npm test` para las comprobaciones locales. Para la prueba de navegador instala Chromium con `npx playwright install chromium`, compila producción y ejecuta `npm run test:e2e` con el puerto 4173 libre. El test inicia su propio servidor.

| Para consultar | Documento |
|---|---|
| Alcance y rutina original | [Especificación maestra](docs/REQUIREMENTS.md) · [Guía de 12 páginas](docs/Rutina_BasicFit_Escalada_Con_Fotos.pdf) |
| Estructura, versiones y herramientas Windows | [Arquitectura](ARCHITECTURE.md) |
| Fases y criterios de salida | [Hoja de ruta](ROADMAP.md) |
| Trabajo en el repositorio | [Instrucciones para agentes](AGENTS.md) · [Contribuciones](CONTRIBUTING.md) |
| Datos e integridad | [Modelo relacional](docs/database.md) · [Offline First](docs/offline-first.md) · [Sincronización](docs/synchronization.md) |
| Interfaz y validación | [Sistema de diseño](docs/design-system.md) · [Pruebas](docs/testing.md) |
| Operación privada | [Seguridad](docs/security.md) · [Despliegue](docs/deployment.md) |
| Justificación y discrepancias | [Decisiones](docs/decisions/0001-base.md) · [Revisión de fuentes](docs/decisions/0002-fuentes.md) |

El siguiente incremento, F1.2, incorpora el backend local y las pruebas de aislamiento entre cuentas.
