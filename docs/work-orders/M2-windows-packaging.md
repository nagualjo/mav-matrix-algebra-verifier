# M2 · Ensayo mínimo de empaquetado Windows

Estado — autorizada por el Architect tras la auditoría de M1. Esta orden autoriza únicamente M2.

## Objetivo

Generar un EXE portátil con Electron y comprobar que abre la página local compartida de MAV en Windows sin conexión. El ensayo validará la distribución antes de implementar el laboratorio matricial.

## Punto de partida

- Trabaja únicamente en `C:\1WEBPRIMEBRASIL\01-PROJECTS\mav-matrix-algebra-verifier`.
- Lee `AGENTS.md`, `PROGRESS.md`, `ARCHITECTURE.md`, `docs/ADR-001.md` y esta orden. Comprueba raíz, rama, último commit si existe y cambios sin seguimiento.
- Conserva la configuración Android y los recursos `web/` de M1. Reutiliza el archivo de bloqueo de npm y mantén sus dependencias compatibles.

## Trabajo autorizado

1. Comprueba Node.js, npm, arquitectura de Windows y herramientas existentes. Consulta la documentación oficial para elegir versiones estables compatibles de Electron y electron-builder. Instala las dependencias gratuitas localmente y fija las versiones en el archivo de bloqueo.
2. Crea el proceso principal de Electron y configura electron-builder para el destino Windows portátil. Usa los recursos compartidos de `web/`, sin duplicarlos ni requerir un servidor externo. Mantén separada la configuración Android existente.
3. Sirve los recursos empaquetados mediante el protocolo propio previsto en la arquitectura. Restringe las rutas al directorio web, incluidas rutas codificadas y traversal. Configura `contextIsolation`, `sandbox` y `nodeIntegration` de forma segura. Restringe navegación, ventanas nuevas, permisos y solicitudes de red externas. Desactiva el Service Worker en este destino.
4. Compila un EXE portátil local sin firma de lanzamiento ni publicación automática. Documenta los comandos exactos y las versiones. Verifica que el paquete contiene los recursos web necesarios.
5. Abre el EXE generado en Windows sin red en un entorno de prueba autorizado. Comprueba que aparece el resultado exacto de `BigInt` de M1. Registra la forma de aislar la red, el resultado y la huella SHA-256 del EXE. Si no puedes aislar la red sin modificar la configuración global, documenta la prueba pendiente y ejecuta las verificaciones independientes.
6. Actualiza las instrucciones locales de `README.md` y `PROGRESS.md` con comandos, pruebas, limitaciones, estado Git y siguiente acción. Deja M2 pendiente de auditoría del Architect.

## Límites

- Se permiten herramientas gratuitas y licencias necesarias para desarrollar MAV dentro del consentimiento del operador. Registra las licencias aceptadas y sus fuentes.
- No cambies privilegios ni seguridad global, no accedas a datos ajenos y no compres certificados. La compilación puede descargar dependencias oficiales. El EXE debe funcionar sin red.
- Quedan fuera de M2 el motor matemático, la interfaz completa, la firma de lanzamiento, las actualizaciones automáticas y la publicación.
- Mantén salidas, claves, archivos locales y dependencias instaladas fuera de Git. Conserva los archivos de configuración necesarios para reproducir el empaquetado.

## Criterios de aceptación

- La instalación reproducible y la compilación portátil terminan correctamente. Existe el EXE local y se registra su ruta y SHA-256.
- El EXE abre los recursos empaquetados sin red y muestra el resultado exacto. No requiere instalar Node.js, Python ni un navegador por separado para su uso.
- La configuración de seguridad limita navegación, permisos y acceso a archivos. Se comprueban rutas inválidas y solicitudes externas.
- Las pruebas pendientes se identifican con su causa. No declares M2 verificado si falta la apertura offline.

## GIT AUTHORIZATION

- Modificar archivos dentro de MAV para M2 — SÍ.
- Crear ramas, commits, remotos, pushes, merges, releases o despliegues — NO.
- Operaciones destructivas o reescritura de historial — NO.

## Referencias oficiales

- [Seguridad de Electron](https://www.electronjs.org/docs/latest/tutorial/security)
- [Protocolo de Electron](https://www.electronjs.org/docs/latest/api/protocol)
- [Destinos de electron-builder](https://www.electron.build/docs/targets/)
