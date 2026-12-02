# Ensayo de GymRoutine 1.0.0

| Vista a 402 × 874 | Chromium | WebKit |
|---|---|---|
| Aviso mostrado por la instalación 0.1.0 | [Oscuro](chromium/disponible-dark.png) · [Claro](chromium/disponible-light.png) | [Oscuro](webkit/disponible-dark.png) · [Claro](webkit/disponible-light.png) |
| Actualización aplazada | [Oscuro](chromium/aplazada-dark.png) | [Oscuro](webkit/aplazada-dark.png) |
| Novedades en Perfil de 1.0.0 | [Oscuro](chromium/perfil-dark.png) · [Claro](chromium/perfil-light.png) | [Oscuro](webkit/perfil-dark.png) · [Claro](webkit/perfil-light.png) |
| Fallo de comprobación | [Oscuro](chromium/error-dark.png) | [Oscuro](webkit/error-dark.png) |

La instalación 0.1.0 fue compilada desde el commit de producción 3b4c8d9. Su aviso usa la presentación disponible en esa versión. La lista compacta y «Ver todas las novedades» aparecen al arrancar 1.0.0. El ensayo usa dos builds Angular con Service Worker y una cuenta efímera en Supabase local. Los dos artefactos se sirven sucesivamente desde el mismo origen HTTPS. El banco de pruebas interrumpe temporalmente las operaciones de gimnasio para comprobar su conservación. El estado de sincronización de algunas capturas refleja esa interrupción.

Para repetirlo, extraer el commit 3b4c8d9 en una carpeta aislada, preparar su configuración de Supabase local, instalar sus dependencias y compilar. Desde release/1.0.0 compilar de nuevo, fijar GYMROUTINE_RELEASE_BASELINE a la carpeta browser de 0.1.0 y ejecutar npm run test:e2e -- pwa-update.spec.ts --workers=1. Repetir con --browser=webkit. La prueba conserva la cuenta autenticada y compara preferencias, historial, instantáneas de ejercicios, series, descargas y cola de escritura después de actualizar y volver al build anterior.

Las capturas de navegador no sustituyen la comprobación en iPhone y Android instalados. En producción queda comprobar el entrenamiento del 30/11/2026, la actualización al reabrir la PWA y la sincronización entre dispositivos.
