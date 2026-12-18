# Pruebas de navegador

Usamos Playwright con Chromium en escritorio y con un perfil móvil emulado. Las pruebas viven en `tools/browser-audit/` y quedan fuera de los recursos distribuidos.

## Preparación

Desde la raíz del proyecto en PowerShell

```powershell
npm.cmd --prefix tools/browser-audit ci
npm.cmd --prefix tools/browser-audit run browser:install
npm.cmd --prefix tools/browser-audit test
```

La instalación descarga Chromium y herramientas auxiliares en `.browser-tools/` bajo la raíz. Esa carpeta, las dependencias instaladas y los resultados de prueba quedan fuera de Git. La primera instalación requiere conexión.

## Cobertura

- Apertura de `web/index.html` mediante `file://` sin conexión y carga mediante HTTP local sin solicitudes externas.
- Edición de enteros y fracciones, cálculo, ejemplos, limpieza, restauración, errores y matrices singulares.
- Navegación por teclado, foco visible, anchura de 320 px, texto ampliado al 200 % y movimiento reducido. La regresión de fracciones extensas comprueba el desplazamiento con teclado y toque, además de los avisos al redimensionar.
- Análisis axe de los estados calculado, singular e inválido con etiquetas WCAG A y AA. Las pruebas automáticas se complementan con inspección visual.
- Mensaje visible cuando `BigInt` no está disponible.

Para regenerar las capturas de escritorio, móvil, singularidad y error

```powershell
npm.cmd --prefix tools/browser-audit run capture:m7
```

Las capturas se guardan en `docs/evidence/` y usan los ejemplos incluidos. No sustituyen las pruebas con lectores de pantalla, dispositivos físicos u otros motores de navegador.

## Paquete Windows

Para comprobar el EXE portátil ya compilado, ejecuta `npm.cmd run desktop:smoke` en `tools/browser-audit`. La prueba inicia una ventana oculta, bloquea el tráfico externo de la aplicación, activa el modo sin conexión del navegador y comprueba el laboratorio, la navegación y el aislamiento. Puedes pasar la ruta del EXE después de `--`.

El modo sin conexión de la PWA se comprobará cuando exista el Service Worker. Android requiere además la prueba del APK en un dispositivo o emulador.
