# Decisiones complementarias del bloque D

## T19 · Identidad del artefacto de reversión

Se conserva el FAIL histórico de WebKit al reutilizar literalmente el manifiesto C9. El registro diagnose.log del paquete base muestra NO_NEW_VERSION_DETECTED tras servir de nuevo C9. El código instalado de Angular Service Worker 22.3.0 coincide en ambos productos. En ngsw-worker.js, hashManifest calcula SHA-1 sobre JSON.stringify(manifest) y checkForUpdate consulta versions.has(hash). Si lo conoce, notifica la ausencia de novedad y retorna false antes de setupUpdate. La pertenencia al conjunto de versiones conocidas puede persistir aunque otra versión esté activa. El fallo observado es de reconocimiento. No llegó a la instalación de una nueva versión ni a su activación. La espera del banco expiró como consecuencia. La prueba directa con C9 y la de Chromium pueden pasar cuando ese identificador no está retenido.

Se adopta un artefacto R independiente. Se copia el directorio completo de C9 una sola vez. Solo cambia timestamp de ngsw.json. El valor se fija antes de servirlo y se mantiene en todas las peticiones, instalaciones y repeticiones. Se conserva appData, versión 1.4.0, bundle y hashTable. Se verifica por separado el hash SHA-256 de los ficheros y la identidad que reconoce el worker instalado. Su función byteAt usa el byte bajo de cada unidad de texto. En estos manifiestos se reproduce con latin1. El hash del fichero en disco tiene una finalidad diferente y se calcula sobre los bytes originales.

El artefacto U simula una actualización posterior válida con los recursos de D y una nueva identidad de manifiesto para evitar que también se considere conocida. No introduce código de una fase posterior. La aplicación debe seguir usando el bundle anterior mientras se prepara la transición. Una reapertura sin red desde el service worker debe mostrar la sesión con el bundle esperado. Se exige validar el estado y la sincronización. No se toca el almacenamiento interno del worker.

## T25 · FAIL con excepción aceptada por el propietario

Presupuesto histórico permanente de Inicio offline 92,4 ms. Mediana del candidato 102 ms, +9,6 ms. C9 contemporáneo 108 ms. Acceso 112 ms, confirmación 32,3 ms y JS inicial Brotli 197.462 B. Se conservan las muestras y el ciclo acotado de optimización del informe original. La excepción se limita al árbol c9268a4873e253af1661d0fd56f26128b12b3755 y los recursos evaluados de D. Los auxiliares y las copias de reversión no alteran ese producto. No se ha repetido T25 ni se ha optimizado la aplicación.

No se hereda en F09 ni en fases posteriores. En F12 es obligatorio volver a comprobar el rendimiento frente al presupuesto original, documentar la evolución y resolver cualquier incumplimiento o elevar una nueva decisión explícita. Un cambio del producto obliga a revisar la aplicabilidad de la excepción.
