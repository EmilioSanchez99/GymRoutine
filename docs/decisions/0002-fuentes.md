# Registro de fuentes, discrepancias y riesgos

Revisión del 29-11-2026. REQUIREMENTS.md (§§1–41 y objetivo final) define el producto. La guía de noviembre de 2026 determina el contenido de la rutina. Se revisaron texto, tablas e imágenes de las 12 páginas. Las dos fuentes permanecen en docs.

| Páginas | Resultado de la revisión | Comprobación futura |
|---|---|---|
| 1–2 | Tres sesiones de 60–75 min que complementan 4–5 días de escalada. Lunes doble, martes y jueves intensos, miércoles y viernes gimnasio, sábado moderado, domingo descanso. Calentamiento 5–10 min, dos semanas iniciales a 2 series y 3–4 RIR, después 1–3 RIR. | Importar como planificación editable. Presentar la adaptación como indicación de la guía. |
| 3–5 | 7 entradas de empuje/cuádriceps, 7 de pierna/core y 9 de torso/compensatorios. Los rangos y descansos de §9 coinciden al convertir minutos a segundos. | Verificar por posición. Especial atención a búlgara por pierna, plancha 30–45 s por lado, curl 1–2 series y rotación por brazo. |
| 6–7 | Fichas del día 1 agrupadas 4+3. Cada bloque incorpora imagen, músculos, técnica y errores. | Asociar por día y ordinal. El press admite máquina o barra. |
| 8–9 | Fichas del día 2 agrupadas 4+3, incluida la plancha isométrica lateral. | Preservar segundos frente a repeticiones y el equipo utilizado. |
| 10–11 | Fichas del día 3 agrupadas 5+4. Remo con apoyo, laterales en polea y press ligero necesitan identidad comparable. | Conservar distinción entre foto orientativa y variante realmente ejecutada. |
| 12 | Progresión doble del 2–5 %, adaptación del primer mes, volumen de escalada, fatiga y recuperación. Incluye orientación nutricional contextual. | Emplear progresión determinista y observaciones opcionales. La orientación contextual no crea funciones de dieta o diagnóstico. |

## Interpretaciones para implementar

- **Nombre y archivos.** La especificación usa ClimbStrength provisional, menciona un PDF con «(1)» y grafía en minúsculas para requirements. Adoptar GymRoutine y las dos rutas reales con sus mayúsculas. El README inicial estaba vacío.
- **Orden de trabajo.** §41 pide implementar después de documentar. El encargo actual establece una entrega previa exclusivamente documental. F1 queda pendiente.
- **Entradas frente a variantes.** La cardinalidad 23 corresponde a posiciones del plan. Reutilizar catálogo solo si coinciden equipo y convención. Conservar la doble opción del press y de rodillas/crunch. Si la guía deja ambiguo el equipo, solicitar la variante en el registro antes de comparar cargas.
- **Contenido y publicación.** Las fotos incrustadas se repiten en resumen y ficha. Extraer el recurso de cada ficha, optimizar y revisar visualmente su asociación. La guía las identifica como generadas. Falta confirmar permiso para servirlas desde una URL pública. Si deben permanecer privadas, descargarlas autenticadas tras login a almacenamiento por cuenta.
- **Rangos frente al reloj.** Mostrar ambos límites. Propuesta inicial: usar el mínimo del intervalo salvo ajuste explícito del usuario. Conservar el rango original en el snapshot.
- **Bootstrap frente a uso offline.** La primera autenticación y la recuperación en otro móvil necesitan red. Un dispositivo desalojado no puede restaurar escrituras que nunca salieron de él. Una sesión offline tampoco conoce revocaciones recientes.
- **Técnicas y concurrencia.** El campo único intensityTechnique de §30 requiere ampliación para combinaciones de §14. La pertenencia a superserie, los segmentos y el fallo tienen representación independiente. Dos sesiones de dispositivos sin conexión pueden coincidir y requieren elección posterior.
- **Estadísticas y medidas.** Separar convenciones y magnitudes. Los datos personales del PDF no son valores iniciales para los cuatro perfiles. El histórico usa solo trabajo registrado.
- **Privacidad y coste.** RLS protege datos remotos, el aislamiento local depende también del perfil del dispositivo. El correo integrado y la pausa del plan gratuito pueden afectar recuperación de cuenta y sincronización. Verificar entrega y restauración antes de abrir producción.
- **Compatibilidad móvil y dependencias.** Notificaciones puntuales con pantalla bloqueada, persistencia y háptica requieren pruebas físicas. La matriz publicada limita TypeScript a 6.0.x. Instalar y ejecutar el conjunto entero será la primera prueba técnica.

### Fotografías usadas en F2

La ampliación posterior usa Free Exercise DB para los datos y conserva las imágenes de F2. La licencia declarada del conjunto y la procedencia de las fotografías externas se revisaron por separado. Estas últimas siguen pendientes de acreditación. Se mantienen los UUID de las variantes históricas agrupadas. [Revisión de fuentes y variantes](../exercise-catalog.md)

Se extrajeron las imágenes incrustadas de las fichas en orden vertical. Los ejercicios 1–4 y 5–7 del primer día provienen de las páginas 6 y 7. La misma distribución corresponde a las páginas 8 y 9 para el segundo día. Para el tercero, las páginas 10 y 11 contienen los ejercicios 1–5 y 6–9. Cada ficha conserva página y ordinal de la guía. Son ilustraciones orientativas del documento original. La interfaz sirve las copias optimizadas tras autenticación y muestra un estado de descarga pendiente en un dispositivo sin caché.

### Láminas de la biblioteca ampliada

Se escogió GymBells por su ilustración de ambas posiciones y los músculos resaltados. Su licencia CC BY-NC 4.0 limita el uso a fines no comerciales. Para seis variantes se acordó usar otras bibliotecas gratuitas. Los 23 originales de F2 siguen accesibles en sus fichas. [Inventario, procedencia y licencias](../exercise-catalog.md)

### Ampliación explícita de alcance para 1.1.0

El encargo de rutinas personalizadas incorpora la creación de programas y las notas de una prescripción privada a la entrega posterior a 1.0. La especificación original conserva su alcance histórico. Se cotejaron las distribuciones 7 + 7 + 9 y las páginas de técnica y fotografía de la guía. Cada sesión sigue conservando su prescripción de inicio. [Decisión técnica y migración](../personal-programs.md)

El encargo de la futura 1.2.0 autoriza compartir copias de rutinas personalizadas solo mediante enlace. Se conserva el acceso por invitación al producto. Se usan snapshots inmutables y una semana opcional en una copia inactiva. El recibo vincula copia y revisión para una eventual actualización consentida. Una biblioteca comunitaria, permisos entre amigos y colaboración requerirían decisiones nuevas sobre visibilidad, consentimiento y concurrencia. [Diseño y alcance](../routine-sharing.md).
