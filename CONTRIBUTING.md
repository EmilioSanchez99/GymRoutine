# Cómo contribuir

Partimos de `develop` para integrar trabajo y reservamos `main` para versiones aceptadas. Abre una rama corta por tarea desde la base actualizada, por ejemplo `codex/f1-registro-series`. Revisa antes `git status --short --branch` y conserva los cambios ajenos. Trabaja y valida localmente. Solicita autorización antes de publicar cualquier rama o integrar en main.

Usa commits atómicos con el formato `tipo(ámbito): intención`, por ejemplo `docs(sync): define la recuperación de un envío interrumpido`. Tipos previstos: feat, fix, test, docs, refactor, build y ci. Agrupa una migración con su compatibilidad de cliente y sus pruebas cuando dependan entre sí.

La PR a develop debe identificar tarea y requisito, describir el comportamiento observable, las pruebas ejecutadas, las migraciones y el riesgo de retroceso. Añade capturas si cambia una pantalla. Revisa el diff, ejecuta las comprobaciones de [testing](docs/testing.md) y actualiza el roadmap. Una entrega a main requiere revisión de extremo a extremo y autorización del propietario. Mantén los trabajos de CI separados del despliegue.

Para reproducir cuando exista el proyecto: usar Node y npm de [la matriz](ARCHITECTURE.md), `npm ci` y scripts locales. Documentar cualquier nuevo script al incorporarlo. Para cambios puramente documentales, verificar enlaces, rutas con mayúsculas exactas, diff y coherencia con las dos fuentes.
