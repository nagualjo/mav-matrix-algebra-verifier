# Auditoría de dependencias

## M2 · 18 de diciembre de 2026

`npm audit` detectó inicialmente un aviso alto en `tar`, utilizado por herramientas de empaquetado. Se fijó `tar` en 8.1.9 mediante `overrides` y se repitieron `npm ci`, las compilaciones Windows y Android y las pruebas de ejecución.

Tras la actualización, la auditoría completa informó de 12 avisos moderados y ninguno alto o crítico. Los avisos restantes pertenecen al árbol de herramientas de desarrollo, principalmente Electron Builder y sus dependencias. `npm audit --omit=dev` y la auditoría del paquete de Playwright informaron de cero avisos. El análisis de npm no cubre por sí solo Chromium ni el binario de Electron.

Seguimos las versiones del empaquetador y revisaremos los avisos en cada actualización. Los paquetes descargados para compilar proceden de las fuentes oficiales. El cambio de versión mayor de `tar` se verificó con las compilaciones y pruebas de este hito. Revisaremos el override cuando el empaquetador actualice su dependencia.
