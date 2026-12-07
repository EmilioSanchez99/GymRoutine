# Avisos de descanso en pantalla de bloqueo (primera fase PWA)

Al confirmar una serie se usa el temporizador absoluto persistido y el snapshot de la sesión activa. La sugerencia conserva el ejercicio mientras queden series objetivo y avanza al siguiente pendiente según la rutina. La preferencia es voluntaria y por dispositivo; se activa desde Perfil. No se envían datos a servicios externos.

El aviso local muestra la hora de finalización, no una cuenta atrás en directo. Se reemplaza con la pausa, reanudación, ajuste o finalización cuando el navegador ejecuta el código; se elimina al cancelar, cerrar la sesión, desactivar los avisos o perder el contexto de la cuenta cuando la app puede ejecutarse. Las restricciones del SO, permisos, modos de concentración y suspensión pueden impedir o retrasar avisos. No se garantiza el aviso exacto con la app bloqueada. Para ello se debe evaluar Web Push con backend y secretos VAPID o integración nativa. Web Push tampoco garantiza precisión. No se modifican el esquema ni la sincronización. No se añade Capacitor.

## Comprobaciones pendientes antes de promoción

- Ejecutar lint, typecheck, test, build y regresión Chromium/WebKit del proyecto.
- Instalar el build HTTPS en iPhone y Android, activar desde Perfil, registrar una serie y bloquear. Confirmar si el aviso local aparece, si se reemplaza al modificar el descanso y si abre Entrenamientos. Si iOS no permite el aviso local, tratarlo como capacidad no verificada y evaluar Web Push.
- Repetir con permiso denegado, sin red, pausa, cancelación, cambio de sesión/cuenta, cierre y última serie. Confirmar que no se genera un aviso de otra cuenta, ni queda una notificación obsoleta al volver a abrir.
- Probar la preferencia en dos dispositivos y con temas claro/oscuro. No promover sin validación física.
- Si se autoriza backend, diseñar suscripciones por cuenta/dispositivo, expiración, cancelación, deduplicación, autorización y eliminación al cerrar sesión. Una Live Activity o widget nativo requiere un puente específico.
