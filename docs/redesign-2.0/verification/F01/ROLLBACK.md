# Reversión local de F01

La POC se desactiva usando el build habitual. Solo el target explícito gymroutine:atelier construye el laboratorio en .local/atelier. La aplicación estable utiliza src/main.ts y dist/gymroutine. No hay migraciones ni estado de usuario que deshacer.

1. Revisar git status --short --branch, git diff y los archivos sin seguimiento. Conservar fuera del árbol una copia de la POC y de los cambios locales mezclados antes de actuar. El directorio docs/redesign-2.0 incluye fuentes originales y evidencias F00 sin seguimiento.
2. En la rama de fase, revertir conjuntamente los cambios exclusivos de angular.json, package.json y package-lock.json. Revisar los hunks de CDK, Aria, axe-core, parse5, entities y el target atelier. Si ya existe un commit de POC independiente, su reversión requiere autorización de commit.
3. Tras verificar que solo contienen el experimento, trasladar a la copia de respaldo src/app/ui/atelier, e2e/atelier y playwright.atelier.config.ts. El directorio de interfaz incluye las dos fuentes y licencias. Mantener el informe y la evidencia por separado.
4. Ejecutar npm ci --strict-peer-deps, npm run lint, npm run typecheck, npm test y npm run build con las versiones fijadas. Verificar el manifiesto visual, ausencia del target QA y rutas estables. El estado esperado de la base son 55 pruebas y 741,23 kB iniciales.
5. Revisar git diff y git status. Los ficheros temporales de laboratorio en .local están excluidos de Git. Conservar los volúmenes del ensayo. Los datos del navegador de usuario y los servicios remotos quedan fuera de la operación.

Procedimiento documentado, sin aplicarlo sobre la rama de trabajo.
