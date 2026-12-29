# T25 · Rendimiento de la PWA
Métrica de decisión por mediana. Se conservan las muestras extremas. Equipo local, Chromium 159.0.8154.6, mismo banco, mismas referencias y fixtures por comparación. MAD es la mediana de las desviaciones absolutas respecto a la mediana.

| Serie | n | Acceso ms | Inicio offline ms | Confirmación ms | JS inicial Brotli B |
|---|---:|---:|---:|---:|---:|
| Límite histórico | | 338,8 | 92,4 | 100 | 215.167 |
| D5.2 aprobado D1+D2 | 10 | 116 | 112 | 33,1 | 197.464 |
| C9 C1+C2 | 10 | 138 | 128 | 34,05 | 199.319 |
| Tras retorno a Plan F1+F2 | 10 | 140 | 132 | 34,05 | 197.464 |
| Precarga descartada O1+O2 | 10 | 138 | 136 | 34,75 | 201.904 |
| Primer ajuste accesible A1 | 5 | 116 | 104 | 33 | 197.467 |
| C9 contemporáneo C4 | 5 | 112 | 108 | 32,6 | 199.319 |
| **Candidato B1+B2** | **10** | **112** | **102** | **32,3** | **197.462** |
| MAD candidato | | 4 | 2 | 0,8 | |
| Veredicto | | PASS | **FAIL** | PASS | PASS |

El candidato main-JOP775UI.js supera el límite de Inicio en 9,6 ms (10,4 %). Diez de diez mediciones superan 92,4 ms. Las muestras fueron 120, 112, 104, 100, 104, 96, 100, 100, 100 y 108 ms. Acceso varió de 108 a 472 ms, con una primera muestra superior al presupuesto. Confirmación varió de 30,6 a 34,6 ms. CLS de Inicio 0. En las diez repeticiones se comprobó la preparación de 41 recursos y la persistencia tras recarga con cola. El total Brotli comprime por separado el JavaScript inicial incluido theme.js. La lista y hashes de recursos están en definitivo.json.

La serie inicial intercaló D1, C1, C2 y D2. order.txt conserva también el inicio de la preparación previa. La última comparación usa B1, C4 y B2 en el mismo entorno. C4 midió Inicio en 108, 100, 104, 116 y 112 ms (MAD 4 ms). No se mezclan las corridas ni se rebaja el límite por variación del control. El candidato queda 6 ms por debajo del control en esa ventana. Esto no demuestra una mejora general entre versiones.

El LCP offline llega con el encabezado H2. También C9 incumple en el banco contemporáneo. Se ensayó la precarga del fragmento de Inicio para reducir la espera del código diferido. Añadió 4.440 B y elevó la mediana de 132 a 136 ms en la ventana de diagnóstico. Se descartó. La variación entre ventanas y el comportamiento del control impiden atribuir todo el coste al bloque D. Se cerró el ciclo acotado sin cambios de arquitectura. No se aplica la excepción de F06.

Archivos de referencia: D52.json, C9.json, final.json para F1/F2, preload.json, candidato.json para A1 y definitivo.json para B1/B2. Los .log incluyen las muestras originales y las comprobaciones del banco.
