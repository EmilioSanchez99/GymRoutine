# Registro de operaciones · F01

Entorno de las comprobaciones del 16/12/2026. Windows, Node 24.22.3 y npm 12.2.3 reutilizados desde el área temporal de F00. Los comandos se expresan desde la raíz con node y npm representando esos ejecutables. En la sesión se invocó npm-cli.js explícitamente. Las rutas de temporales y los parámetros locales de credenciales se omiten.

## Base e instalación

- git status --short --branch, git branch -avv, git rev-list --left-right --count main...develop, git merge-base --is-ancestor bd806b0 main, git rev-parse main develop redesign/2.0 redesign/2.0-f01-poc, git diff --check. El conector de GitHub verificó main y develop contra el SHA de 1.4.0, las PR abiertas, el estado concreto de la PR 33 y los workflows de push. gh no estaba instalado y git ls-remote no resolvía github.com en el entorno inicial.
- git branch redesign/2.0 712fb2adcb097e6ca08e82c565c968b3d296f247 y git switch -c redesign/2.0-f01-poc redesign/2.0. Sin commits.
- Get-FileHash -Algorithm SHA256 en las rutas de MANIFEST.sha256, antes y después de la POC. Se excluyen del manifiesto los resultados de verificación.
- npm view para @angular/cdk@22.3.0 y @angular/aria@22.3.0 con peerDependencies, dependencies, license y dist.unpackedSize. Los intentos iniciales devolvieron ENOTFOUND y ENOTCACHED. La consulta autorizada al registro funcionó.
- npm ci --strict-peer-deps --no-audit --no-fund. npm install --save-exact --strict-peer-deps --no-audit --no-fund @angular/cdk@22.3.0 @angular/aria@22.3.0. npm install --save-dev --save-exact --strict-peer-deps --no-audit --no-fund axe-core@4.14.1. Repeticiones de npm ci --strict-peer-deps --offline --no-audit --no-fund sobre lockfile intermedio y final, este último en copia limpia. Se conservaron los avisos de allowScripts para @parcel/watcher, esbuild, lmdb y msgpackr-extract.
- npm pack @fontsource-variable/fraunces y npm pack @fontsource-variable/manrope con --ignore-scripts. Extracción en .local/f01-fonts y copia de WOFF2 latino y licencia por familia.

## Build y pruebas

```powershell
npm run lint
npm run typecheck
npm test
npm run build
python -B -m unittest discover -s scripts/catalog -p 'test_*.py'
node node_modules/@angular/cli/bin/ng.js run gymroutine:atelier --stats-json
node node_modules/typescript/bin/tsc --ignoreConfig --noEmit --target es2022 --module preserve --skipLibCheck --strict e2e/atelier/lab.qa.ts playwright.atelier.config.ts
node node_modules/@playwright/test/cli.js test -c playwright.atelier.config.ts
```

La primera compilación del componente numérico requirió attr.inputmode. Lint señaló el nombre toggle coincidente con un evento DOM y se sustituyó por minimizeChange. El control de tipos adicional de Playwright requirió --ignoreConfig al pasar archivos explícitos y se eliminaron imports de Node innecesarios. El intérprete Python del alias de Windows no estaba accesible. Se usó directamente Python 3.14. Las iteraciones del laboratorio registraron incidencias de foco, activación por teclado, nombre accesible de la acción, desbordamiento y viewport reducido, ya corregidas. Las pruebas conservan los criterios de aceptación.

## Regresión de 1.4.0 y offline

La copia temporal .local/f01-regression utiliza el árbol de producción del checkout, el lockfile instalado y las suites originales. El target público carece de import del laboratorio. Se reutilizaron el adaptador de estado de F00 con comprobación de URL y la variante de pwa-update.spec.ts de F00 para localizar Chromium y generar el certificado con OpenSSL del gateway. Se conservan las aserciones. La configuración de QA local es exclusiva de la copia y se comprobó su URL antes de ejecutar.

1. docker ps -a y docker inspect con formato limitado a nombre, imagen y puertos. docker start para PostgreSQL y buzón, después Auth, REST y gateway. Get-NetTCPConnection en 54321 y 54324 confirma 127.0.0.1. PostgreSQL, Auth y PostgREST carecen de puertos publicados. Se reutilizó el volumen de ensayo migrado en F00.
2. node scripts/build.mjs en la copia de QA. node scripts/with-qa-accounts.mjs accounts y routines, en invocaciones independientes. node scripts/test-schema-upgrade.mjs en PostgreSQL aislado sin red.
3. node scripts/with-qa-accounts.mjs browser -c qa.cjs --project=chromium --output=results-chromium y después la misma invocación con webkit. Un worker, 22 cuentas nuevas por motor y limpieza del lanzador. Vista de QA sobre 127.0.0.1:4173. Las pruebas del laboratorio usan 127.0.0.1:4175.
4. docker stop para gateway, REST, Auth, buzón y PostgreSQL al terminar. Mantener volúmenes.
5. node .local/controlled-cache.cjs offline-f01 y node .local/lab2.cjs perf-f01. Scripts originales de F00 con rutas de salida, referencias y ejecutable adaptadas al checkout. Usan puertos efímeros en loopback y perfiles temporales. Los scripts auxiliares permanecen fuera del historial. Los resultados se conservan en la carpeta de evidencias.
6. Playwright abrió comparacion.html por ruta local en ambos motores y decodificó las 56 imágenes enlazadas, incluidas las diez referencias.
