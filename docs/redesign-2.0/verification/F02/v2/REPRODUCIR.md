# Segunda verificación · Reproducción

Trabajar desde la raíz de la copia de revisión, con Node 24.22.3, npm 12.2.3 y Playwright 1.65.1. Se usaron Windows, Chrome para las pruebas visuales, WebKit de Playwright y Chromium headless shell 1255 para el banco de medición histórico. La primera verificación y su ZIP se preservan por separado. El ZIP v2 incluye las fuentes, scripts, diez referencias de comparación dentro del atlas completo, lockfile y control compilado en .local/f01-control/dist/gymroutine/browser. Los datos de acceso y la configuración privada de QA deben proceder del entorno local.

## Calidad y builds

En una copia limpia con las dependencias del lockfile, ejecutar desde la raíz. Dejar las variables de backend de producción sin definir. El build público debe quedar sin local-config.json. Los scripts de capturas escriben en la carpeta v2 de esa copia.

~~~powershell
node scripts/atelier-tokens.mjs
npm run lint
npm run typecheck
npm test
npm run build
node node_modules/@angular/cli/bin/ng.js run gymroutine:atelier
node node_modules/typescript/bin/tsc --ignoreConfig --noEmit --target es2022 --module preserve --skipLibCheck --strict e2e/atelier/lab.qa.ts playwright.atelier.config.ts
node node_modules/playwright/cli.js test -c playwright.atelier.config.ts --reporter=list
node e2e/atelier/deep-theme.mjs
node e2e/atelier/theme.mjs
~~~

El diagnóstico adicional de foco se ejecuta con el mismo comando Playwright añadiendo --grep "arrastre con ratón" --repeat-each=5. En la repetición se utilizó una vista previa administrada por Vite en el mismo puerto 4175. La comparación histórica sirvió el build de cierre de F01 con las mismas acciones y aserciones.

## Worker y galería

Usar una carpeta de ensayo vacía. La configuración de e2e/atelier se limita a este build de laboratorio.

~~~powershell
New-Item .local/f02-sw/browser -ItemType Directory -Force
Copy-Item .local/atelier/browser/* .local/f02-sw/browser -Recurse -Force
Copy-Item node_modules/@angular/service-worker/ngsw-worker.js .local/f02-sw/browser
node node_modules/@angular/service-worker/ngsw-config.js .local/f02-sw/browser e2e/atelier/ngsw.json /
node e2e/atelier/foundations.mjs
node e2e/atelier/gallery.cjs
~~~

El verificador abre la copia autónoma en .local/v2-portable.html sin red. Recorre 84 combinaciones de muestra, motor, tema y ancho en cada navegador. Compara los píxeles de la referencia y el PNG normalizando el DPR. Las imágenes de registro WebKit se capturan con DPR 2, las de Chromium con DPR 1. Los escenarios de Inicio utilizan DPR 1 para los dos motores.

## Producto con backend sintético

Se reutilizó el entorno local ya inicializado de F00 descrito en verification/F01/COMANDOS.md, con Auth, correo, PostgreSQL, REST y gateway en loopback. Comprobar la URL de prueba http://127.0.0.1:54321 y servir la copia QA en http://127.0.0.1:4173. La copia contiene el código corregido con su propia configuración sintética. Se mantuvieron los adaptadores de F01 para estado local, resolución de Chromium y certificado TLS. El lanzador crea 22 cuentas distintas por invocación y las limpia al terminar. No ejecutar contra un backend remoto.

~~~powershell
node scripts/build.mjs
node scripts/with-qa-accounts.mjs browser -c qa.cjs --project=chromium --output=results-v2-chromium
node scripts/with-qa-accounts.mjs browser -c qa.cjs --project=webkit --output=results-v2-webkit
~~~

Para la comprobación adicional de las cuatro preferencias, en la copia de QA colocar scripts/preferencias.spec.ts.txt de este informe en preferences/pwa-update.spec.ts y qa-prefs.cjs en la raíz. El certificado temporal usa el gateway local gymroutine-f00-gateway. Definir F00_CHROMIUM con la ruta del ejecutable de Chrome. Ejecutar por motor el lanzador anterior con -c qa-prefs.cjs y --grep "dos builds HTTPS". Se comprueba el estado persistido justo antes y después de aplicar una actualización de ensayo. El ejercicio de actualización se limita al entorno local.

## Medición sin concurrencia

Con las suites terminadas, ejecutar de forma secuencial. ATELIER_CHROMIUM admite la ruta local a chrome-headless-shell.exe. Si se omite se usa el ejecutable instalado de Playwright. El worker de cada prueba se limita a un puerto local temporal y a un contexto nuevo. Los auxiliares no requieren credenciales. El control es el mismo build de 1.4.0 de la primera verificación.

~~~powershell
$dir='docs/redesign-2.0/verification/F02/v2/scripts'
node "$dir/metrics.cjs"
node "$dir/f02-offline.cjs"
node "$dir/lab2.cjs"
node "$dir/lab2.cjs" --control
~~~

metrics.cjs lee la tabla de chunks iniciales conservada en resultados/build-public.txt y suma theme.js. Al recompilar con otro entorno se debe actualizar esa tabla en la copia. La distribución original de Fontsource en .local/f01-fonts permite además cotejar los WOFF2 y las licencias. Sin esa caché se imprimen tamaño y hash del archivo incluido. Verificar cinco líneas rep y cinco confirmaciones reload+outbox OK por build. El diagnóstico offline registra FAIL por escenario incluso con salida de proceso 0.
