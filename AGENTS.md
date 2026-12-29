# Instrucciones permanentes de GymRoutine

Antes de trabajar, lee [REQUIREMENTS.md](docs/REQUIREMENTS.md), [ARCHITECTURE.md](ARCHITECTURE.md) y [ROADMAP.md](ROADMAP.md). Identifica la fase, los apartados aplicables y su prueba de aceptación. Para cambios de rutina coteja la [guía original](docs/Rutina_BasicFit_Escalada_Con_Fotos.pdf), incluidos orden, variantes, técnica, fotografía y unidades.

- Conserva las fuentes. Cualquier cambio en REQUIREMENTS.md requiere autorización explícita. Registra discrepancias y decisiones importantes en [decisions](docs/decisions/0002-fuentes.md). Respeta las exclusiones del §39 y el alcance de la tarea vigente.
- Usa documentación funcional en español, TypeScript estricto y nombres técnicos consistentes. Mantén el dominio independiente, el estado de interfaz con Signals y los adaptadores de persistencia fuera de los componentes.
- Cada escritura privada debe mantener propietario, datos y operación pendiente coherentes. Valida autorización y relaciones también en PostgreSQL. Ante error, conserva el trabajo del usuario y comunica el estado real.
- Conserva el histórico y las convenciones de carga. Una referencia anterior solo se convierte en registro por acción del usuario. Usa datos de prueba únicamente en tests o desarrollo identificado.
- Para migraciones, prueba sobre datos de una versión anterior con sesión activa y cola pendiente. Para cambios de dependencia, verifica soporte oficial, pares y build limpio. Versiona el lockfile.
- Sigue [CONTRIBUTING.md](CONTRIBUTING.md). Antes de cerrar una fase ejecuta tests aplicables, lint, tipos y build, registra resultados y limitaciones, actualiza documentos y marca únicamente tareas verificadas.
- Requieren autorización los pushes, merges a main, alta de servicios, despliegues, costes, exposición de datos y operaciones destructivas. Mantén las credenciales fuera de Git y del bundle. La primera entrega es exclusivamente documental.

## Diseño de pantallas

Usa la [especificación visual](docs/design/UI-SPECIFICATION.md), los [tokens](docs/design/design-tokens.json), el [prototipo](docs/design/prototype.html) y las [capturas aprobadas](docs/design/mockups/). Aplica las reglas compartidas de `src/redesign.scss` a las vistas Angular/Ionic. Mantén las acciones de edición explícitas y las cifras vinculadas a los datos de la cuenta. Antes de cerrar un cambio visual, compara cada pantalla afectada con su referencia a 402 × 874 píxeles CSS. Revisa ambos temas, 360 y 430 px, Chromium y WebKit, el foco, los controles táctiles y la navegación inferior. Regenera la [galería de verificación](docs/design/final/README.md) con cuentas temporales.

## Continuidad del rediseño 2.0

En la rama de recuperación leer antes de cualquier cambio [PROJECT_CONTEXT.md](docs/PROJECT_CONTEXT.md) y [revisión E5](docs/recovery/E5/Revision-E5.md). La recuperación no equivale a aprobación del candidato. Parada obligatoria E5; no avanzar, fusionar ni desplegar sin autorización explícita.
