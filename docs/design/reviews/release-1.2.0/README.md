# Ensayo de lanzamiento 1.2.0

El build 1.2.0 se probó con Supabase local y cuentas temporales. En Chromium y WebKit se sirvieron sucesivamente dos builds en el mismo origen HTTPS. Se verificaron la actualización desde un build local 1.0.0, el aplazamiento con una sesión activa, la conservación de cambios pendientes y la vuelta a la versión anterior.

| Vista | Chromium | WebKit |
|---|---|---|
| Novedades en Perfil | [Claro](chromium/perfil-light.png) · [Oscuro](chromium/perfil-dark.png) | [Claro](webkit/perfil-light.png) · [Oscuro](webkit/perfil-dark.png) |

Pasaron lint, tipos, 42 pruebas unitarias, siete de integración y el ensayo de migración sobre una sesión con cola pendiente. Se ejecutaron cuatro recorridos de actualización y compartición por motor. Las pruebas físicas en iPhone y Android y la comprobación en producción quedan pendientes.

El artefacto local de Pages se generó por separado con la configuración pública del sitio. El manifiesto de esa compilación tiene SHA-256 `f2b8e89d52b9fcae44370966c19375344b0d68e620f5f4dc7759f7cbecc7595d`. Un build posterior tendrá su propio digest.
