# Validación en dispositivos físicos

Estado BLOCKED por aplazamiento explícito. Requisito previo al lanzamiento. WebKit automatizado cubre el motor de escritorio.

1. Preparar un entorno HTTPS de QA y una cuenta sintética independiente por dispositivo. Anotar modelo, sistema, navegador, SHA y build. Instalar desde Safari en iPhone y Chrome en Android.
2. En instalaciones nuevas, registrar el primer arranque y probar una desconexión antes de preparar caché. Repetir en otra instalación con caché preparada. Registrar pantalla y si Inicio carga o devuelve 504.
3. En QA autenticado, iniciar un entrenamiento, registrar una serie y activar el descanso. Desconectar, bloquear, desbloquear, cerrar y reabrir. Anotar valores, temporizador, avisos y estado recuperado.
4. Reconectar y verificar convergencia con otra sesión de QA y ausencia de duplicados. Repetir para actualización cuando exista un build 2.0.
5. En la POC, editar peso y repeticiones con teclado decimal y numérico. Probar coma, punto, cero, vacío, fallo y reintento. Abrir diálogos con teclado visible, probar Atrás, orientar en horizontal y comprobar safe areas y el dock.
6. Con VoiceOver y TalkBack, recorrer título, menú, selector, campos, estado, diálogo y dock. Comprobar anuncio de nuevo orden, restauración de foco y alternativa a arrastrar.
7. Guardar evidencia por dispositivo y tamaño. Por caso, registrar PASS, FAIL o BLOCKED, observado y acción pendiente. Usar cuentas y datos sintéticos.
