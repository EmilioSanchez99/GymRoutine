# Actualización de la PWA a 1.1.0

El ensayo sirvió el build local anterior, identificado como 1.0.0, y el nuevo manifiesto 1.1.0 en el mismo origen HTTPS. Se utilizó una cuenta temporal. La prueba comprueba la versión efectivamente arrancada, las novedades visibles en Perfil, el aplazamiento mientras hay una sesión activa y la conservación de sus datos al actualizar y volver al build anterior.

| Pantalla a 402 × 874 | Chromium | WebKit |
|---|---|---|
| Actualización disponible | [Claro](chromium/disponible-light.png) · [Oscuro](chromium/disponible-dark.png) | [Claro](webkit/disponible-light.png) · [Oscuro](webkit/disponible-dark.png) |
| Perfil con las novedades de 1.1.0 | [Claro](chromium/perfil-light.png) · [Oscuro](chromium/perfil-dark.png) | [Claro](webkit/perfil-light.png) · [Oscuro](webkit/perfil-dark.png) |

La prueba bloquea temporalmente la sincronización del gimnasio para comprobar que una actualización conserva la cola pendiente. El indicador de Perfil refleja esa condición de ensayo. Las demás capturas reproducen el aplazamiento, el arranque confirmado, la falta de conexión y un error de consulta.
