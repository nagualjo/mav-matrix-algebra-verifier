# Auditoría de dependencias

## MAV 1.0.0 · 18 de diciembre de 2026

La auditoría npm informó de 12 avisos moderados y ninguno alto o crítico en las herramientas de empaquetado. Las dependencias de producción de npm y las herramientas de navegador no presentaron avisos. El alcance incluye las dependencias declaradas, sin cubrir por sí solo los binarios de Electron ni Android.

Se conservaron las versiones fijadas y se repitieron la compilación Windows, la compilación Android y las pruebas de ejecución. Seguiremos revisando los avisos al actualizar las herramientas.

## M2 · 18 de diciembre de 2026

`npm audit` detectó inicialmente un aviso alto en `tar`, utilizado por herramientas de empaquetado. Se fijó `tar` en 8.1.9 mediante `overrides` y se repitieron `npm ci`, las compilaciones Windows y Android y las pruebas de ejecución.

Tras la actualización, la auditoría completa informó de 12 avisos moderados y ninguno alto o crítico. Los avisos restantes pertenecen al árbol de herramientas de desarrollo, principalmente Electron Builder y sus dependencias. `npm audit --omit=dev` y la auditoría del paquete de Playwright informaron de cero avisos. El análisis de npm no cubre por sí solo Chromium ni el binario de Electron.

Seguimos las versiones del empaquetador y revisaremos los avisos en cada actualización. Los paquetes descargados para compilar proceden de las fuentes oficiales. El cambio de versión mayor de `tar` se verificó con las compilaciones y pruebas de este hito. Revisaremos el override cuando el empaquetador actualice su dependencia.

## M7 · Herramientas de accesibilidad

Se añadieron `@axe-core/playwright` y `axe-core` 4.14.1 bajo MPL-2.0 en `tools/browser-audit/`. Son dependencias de desarrollo y no se incluyen en los recursos de la aplicación. Se verificó `npm ci` en una copia aislada.

`npm audit` informó cero avisos para las herramientas de navegador. La auditoría raíz informó 12 avisos moderados en el árbol de empaquetado de desarrollo y ninguno alto o crítico. La revisión no cubre por sí sola los binarios de Chromium o Electron.
