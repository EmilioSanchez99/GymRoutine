# Actualizaciones de GymRoutine

Capturas de la aplicación a 402 × 874 CSS px. Los cambios proceden de dos builds de producción servidos bajo el mismo origen HTTPS de ensayo. El envío del entrenamiento al servidor se interrumpe deliberadamente para comprobar que las operaciones siguen en el dispositivo.

| Estado | Chromium | WebKit |
| --- | --- | --- |
| Disponible en Perfil | [Claro](chromium/disponible-light.png) · [Oscuro](chromium/disponible-dark.png) | [Claro](webkit/disponible-light.png) · [Oscuro](webkit/disponible-dark.png) |
| Aplazada durante el entrenamiento | [Claro](chromium/aplazada-light.png) · [Oscuro](chromium/aplazada-dark.png) | [Claro](webkit/aplazada-light.png) · [Oscuro](webkit/aplazada-dark.png) |
| Confirmación del nuevo arranque | [Claro](chromium/completada-light.png) · [Oscuro](chromium/completada-dark.png) | [Claro](webkit/completada-light.png) · [Oscuro](webkit/completada-dark.png) |
| Comprobación sin conexión | [Claro](chromium/sin-conexion-light.png) · [Oscuro](chromium/sin-conexion-dark.png) | [Claro](webkit/sin-conexion-light.png) · [Oscuro](webkit/sin-conexion-dark.png) |
| Servidor de versiones temporalmente indisponible | [Claro](chromium/error-light.png) · [Oscuro](chromium/error-dark.png) | [Claro](webkit/error-light.png) · [Oscuro](webkit/error-dark.png) |

La verificación de anchura incluye 360 y 430 px. Para reproducir las capturas, preparar Supabase local, ejecutar el build y pasar pwa-update.spec a la suite E2E en cada motor.
