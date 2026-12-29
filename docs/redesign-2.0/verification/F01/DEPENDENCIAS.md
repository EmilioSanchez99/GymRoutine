# Dependencias · F01

| Paquete | Versión evaluada | Pares | Dependencias directas | Licencia | Bytes publicados sin comprimir |
| --- | --- | --- | --- | --- | --- |
| @angular/cdk | 22.3.0 | core, forms, common y platform-browser ^22.0.0 o ^23.0.0. RxJS ^6.5.3 o ^7.4.0. | tslib ^2.3.0, parse5 ^8.0.0 | MIT | 3 580 175 |
| @angular/aria | 22.3.0 | CDK 22.3.0 exacto y core ^22.0.0 o ^23.0.0. | tslib ^2.3.0 | MIT | 1 155 992 |

Base 1.4.0 con Angular y CLI 22.3.0, Angular Build 22.2.4, TypeScript 6.0.3, RxJS 7.8.2, Zone.js 0.16.3, Ionic 9.0.14, Ionicons 8.1.1, Vitest 5.1.2 y Playwright 1.65.1. Node 24.22.3 y npm 12.2.3 recuperados del entorno de F00.

Versiones publicadas sin sufijo de preversión. La API de Menu está documentada en Angular. La ficha consultada no identifica un nivel de estabilidad para esta versión concreta. Se fija la versión y se limita el acoplamiento al target de ensayo. CDK Dialog y Drag & Drop se consumen desde las entradas públicas. La licencia MIT exige conservar el aviso de copyright y permiso en las copias incluidas. El coste compilado se detalla en [rendimiento](RENDIMIENTO.md).

Fuentes: [metadatos CDK](https://registry.npmjs.org/@angular%2Fcdk/22.3.0), [metadatos Aria](https://registry.npmjs.org/@angular%2Faria/22.3.0), [Angular Aria Menu](https://angular.dev/guide/aria/menu) y [CDK Drag & Drop](https://angular.dev/guide/drag-drop).

Transitiva efectiva de CDK: parse5 8.1.1 con entities 9.0.0, ambas ya presentes en el lockfile base. Se añadió axe-core 4.14.1 como dependencia de desarrollo para las comprobaciones automatizadas. La POC importa DialogModule, OverlayModule, CdkDrag, CdkDragHandle, CdkDropList y las directivas Menu, MenuTrigger, MenuContent y MenuItem. FormsModule cubre el enlace de inputs y select. El arranque del laboratorio utiliza zone.js y bootstrapApplication.


El laboratorio utiliza provideZoneChangeDetection con eventCoalescing, igual que la entrada principal. DialogModule proporciona el servicio de diálogo y OverlayModule las directivas de posicionamiento. Se incluye el CSS estructural de CDK Overlay en los estilos del laboratorio. El árbol de producción no importa estas primitivas.

Se fijó axe-core como dependencia de desarrollo bajo MPL-2.0 para cargar su script desde Playwright en páginas locales. Los tests excluyen de la distribución pública este script. La instalación estricta del lockfile final resolvió 431 paquetes desde caché.

## Tipografías de ensayo

Se extrajeron los archivos WOFF2 latinos variables sin modificar de @fontsource-variable/fraunces 5.3.2 y @fontsource-variable/manrope 5.3.2, respectivamente 36.444 y 24.532 bytes. Cada familia conserva su licencia SIL OFL 1.1 en el directorio de ensayo. Mantener el aviso y la licencia con cualquier redistribución, respetar los nombres reservados y evitar la venta aislada de las fuentes. Se valida su carga en ambos motores. La incorporación global queda fuera de esta fase.

[Licencia de Fraunces](../../../../src/app/ui/atelier/fraunces-LICENSE.txt) · [Licencia de Manrope](../../../../src/app/ui/atelier/manrope-LICENSE.txt) · [API de menú](https://angular.dev/api/aria/menu/Menu) · [Diálogos CDK](https://material.angular.dev/cdk/dialog/overview)
