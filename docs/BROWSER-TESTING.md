# Pruebas de navegador

Usamos Playwright con Chromium para comprobar la web de MAV en escritorio y con un perfil móvil emulado. Las pruebas viven en `tools/browser-audit/` y no forman parte de los recursos distribuidos de la aplicación.

## Preparación

Desde la raíz del proyecto, en PowerShell

```powershell
Set-Location tools/browser-audit
npm.cmd ci
npm.cmd run browser:install
npm.cmd test
```

La instalación descarga Chromium y herramientas auxiliares en `.browser-tools/` bajo la raíz. Esa carpeta, las dependencias instaladas y los resultados de prueba quedan fuera de Git. La primera instalación requiere conexión.

## Cobertura actual

- Apertura de `web/index.html` mediante `file://` con el navegador sin conexión y comprobación del resultado exacto.
- Carga desde un servidor de prueba limitado a `127.0.0.1`, ausencia de solicitudes externas y comprobación de desbordamiento horizontal.
- Mensaje visible cuando `BigInt` no está disponible.
- Repetición con tamaños y entrada de escritorio y móvil emulado.

Estas pruebas no sustituyen la instalación de la APK en Android ni la apertura del EXE de Windows. El modo sin conexión de la PWA se comprobará cuando exista el Service Worker. Al ampliar la interfaz, actualizamos las pruebas para cubrir sus interacciones y accesibilidad.

Para comprobar el EXE portátil ya compilado, ejecuta `npm.cmd run desktop:smoke` en `tools/browser-audit`. La prueba inicia una ventana oculta, bloquea el tráfico externo de la aplicación, activa el modo sin conexión del navegador y comprueba el resultado, la navegación y el aislamiento. Puedes pasar la ruta del EXE después de `--`.

La configuración y el archivo de bloqueo fijan la versión de Playwright. Consulta la [documentación oficial](https://playwright.dev/docs/intro) para instalar los navegadores compatibles con esa versión.
