# M14 · PWA y rutas de GitHub Pages

Estado — borrador del Architect. Se activará tras aceptar M13.

## Objetivo

Hacer instalable y utilizable sin conexión la versión web después de una primera carga completa. Debe funcionar bajo la ruta del repositorio.

## Trabajo autorizado al activarse

1. Completa el manifiesto, los iconos locales y el Service Worker. Usa rutas relativas y un alcance limitado al proyecto. Documenta los requisitos de HTTPS o localhost para instalar la PWA.
2. Define una estrategia de caché versionada para los recursos necesarios. Una actualización incompleta no debe sustituir una versión válida. Retira solo cachés propias obsoletas y explica el comportamiento de actualización.
3. Mantén la apertura por `file://` y los paquetes Electron y Capacitor sin registro de Service Worker. No solicites recursos externos en ejecución.
4. Prueba en Chromium la instalación y recarga sin red, las rutas bajo un prefijo de repositorio, actualizaciones y fallos de descarga. Comprueba que otras cachés se conservan.
5. Mantén las regresiones y los paquetes. Registra evidencia y límites en `PROGRESS.md`. Prepara la configuración de publicación sin activar despliegues públicos.

## Límites

- La publicación del sitio se coordinará con el Architect según la autorización disponible. No actives Pages ni hagas commits o publicaciones.
