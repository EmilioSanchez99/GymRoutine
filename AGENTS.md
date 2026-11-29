# Instrucciones permanentes de GymRoutine

Antes de trabajar, lee [REQUIREMENTS.md](docs/REQUIREMENTS.md), [ARCHITECTURE.md](ARCHITECTURE.md) y [ROADMAP.md](ROADMAP.md). Identifica la fase, los apartados aplicables y su prueba de aceptación. Para cambios de rutina coteja la [guía original](docs/Rutina_BasicFit_Escalada_Con_Fotos.pdf), incluidos orden, variantes, técnica, fotografía y unidades.

- Conserva las fuentes. Cualquier cambio en REQUIREMENTS.md requiere autorización explícita. Registra discrepancias y decisiones importantes en [decisions](docs/decisions/0002-fuentes.md). Respeta las exclusiones del §39 y el alcance de la tarea vigente.
- Usa documentación funcional en español, TypeScript estricto y nombres técnicos consistentes. Mantén el dominio independiente, el estado de interfaz con Signals y los adaptadores de persistencia fuera de los componentes.
- Cada escritura privada debe mantener propietario, datos y operación pendiente coherentes. Valida autorización y relaciones también en PostgreSQL. Ante error, conserva el trabajo del usuario y comunica el estado real.
- Conserva el histórico y las convenciones de carga. Una referencia anterior solo se convierte en registro por acción del usuario. Usa datos de prueba únicamente en tests o desarrollo identificado.
- Para migraciones, prueba sobre datos de una versión anterior con sesión activa y cola pendiente. Para cambios de dependencia, verifica soporte oficial, pares y build limpio. Versiona el lockfile.
- Sigue [CONTRIBUTING.md](CONTRIBUTING.md). Antes de cerrar una fase ejecuta tests aplicables, lint, tipos y build, registra resultados y limitaciones, actualiza documentos y marca únicamente tareas verificadas.
- Requieren autorización los pushes, merges a main, alta de servicios, despliegues, costes, exposición de datos y operaciones destructivas. Mantén las credenciales fuera de Git y del bundle. La primera entrega es exclusivamente documental.
