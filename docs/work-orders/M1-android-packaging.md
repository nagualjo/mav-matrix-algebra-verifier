# M1 · Ensayo mínimo de empaquetado Android

Estado — autorizada por el Architect tras la aceptación de M0. Esta orden autoriza únicamente M1. El Builder debe verificar el resultado y dejarlo pendiente de auditoría del Architect.

## Objetivo

Generar una APK de depuración con Capacitor que incluya una página web mínima y demostrar su primera apertura sin conexión. La página comprobará que el WebView ejecuta JavaScript con `BigInt` y mostrará el resultado exacto. Este ensayo valida la distribución Android antes de construir el laboratorio.

## Punto de partida

- Trabaja únicamente en `C:\1WEBPRIMEBRASIL\01-PROJECTS\mav-matrix-algebra-verifier`.
- Lee `AGENTS.md`, `PROGRESS.md`, `ARCHITECTURE.md`, `docs/ADR-001.md` y esta orden. Comprueba la raíz, la rama, el último commit si existe y los cambios sin seguimiento. Conserva el trabajo existente.
- M0 está aceptado con observaciones. El repositorio puede seguir sin commits. Los PDF privados de `references/exams` deben permanecer intactos y excluidos de Git.

## Trabajo autorizado

1. Inspecciona Node.js, npm, Java, Android SDK, Gradle mediante el wrapper si existe, `adb` y la disponibilidad de un emulador o dispositivo de prueba autorizado. Consulta la documentación oficial de Capacitor para elegir versiones estables compatibles. Registra las versiones y las carencias sin exponer datos personales ni secretos.
2. Crea la configuración mínima de Capacitor con `webDir` apuntando a `web/`, identidad provisional `io.github.nagualjo.mav`, dependencias locales y archivo de bloqueo. Mantén alineadas las versiones de Capacitor. No configures una URL remota de inicio.
3. Crea `web/index.html` y los recursos locales mínimos. La página debe mostrar el resultado de sumar uno a `9007199254740993` mediante `BigInt` y detectar de forma visible si no está disponible. El valor esperado es `9007199254740994`. Usa scripts clásicos locales y evita peticiones externas en ejecución.
4. Genera y conserva el proyecto nativo `android/` y su wrapper de Gradle. Sincroniza los recursos web y compila una APK de depuración con el wrapper. Documenta los comandos exactos y las versiones utilizadas. Mantén fuera de Git los artefactos compilados, las rutas locales y las claves. Conserva los archivos del wrapper necesarios para reproducir la compilación.
5. En un emulador propio o dispositivo de prueba expresamente autorizado, instala la APK sin abrirla previamente. Desconecta la red y comprueba su primera apertura en frío. Verifica que la página y el resultado aparecen sin acceso a servicios externos. Registra el entorno, la forma de aislar la red y la evidencia observada. No alteres ni desinstales aplicaciones ajenas. Si no hay un dispositivo disponible, completa la compilación si es posible y deja esta prueba como PENDIENTE DE VERIFICAR con su causa.
6. Actualiza las instrucciones locales de desarrollo en `README.md` y registra en `PROGRESS.md` los archivos modificados, comandos, resultados, limitaciones, estado Git y siguiente acción. Conserva las conclusiones de M0.

## Herramientas y límites

- Se permite instalar dependencias oficiales del proyecto y preparar herramientas gratuitas de desarrollo Android necesarias en ubicaciones locales o aisladas. Antes de descargar, identifica la fuente y la compatibilidad. Documenta las versiones y ubicaciones sin incluir secretos.
- La compilación puede necesitar Internet para obtener dependencias. La prueba de ejecución debe hacerse sin conexión. Si el SDK exige aceptar términos que aún no ha aceptado el operador, comunica el requisito concreto y continúa con las tareas independientes.
- No cambies la configuración global, privilegios, virtualización ni seguridad del sistema. No uses servicios de pago ni credenciales. Si un paso exige una acción de ese tipo, registra el bloqueo y solicita la autorización concreta.
- Quedan fuera de M1 el motor matricial, la interfaz completa, Python, Electron, la PWA, la firma de lanzamiento y la publicación. La clave de depuración que genere Android debe quedar fuera de Git.

## Criterios de aceptación

- La configuración y el archivo de bloqueo permiten reinstalar las dependencias locales. La sincronización y `assembleDebug` terminan correctamente con versiones registradas.
- Existe una APK de depuración local. Registra su ruta y SHA-256, sin incorporarla a Git.
- En el entorno de prueba, una primera apertura sin conexión muestra el resultado exacto de `BigInt`. Registra versión de Android y WebView, método de prueba y resultado.
- Se comprueba que los recursos de ejecución son locales y que los archivos de firma, configuraciones locales y salidas de compilación quedan excluidos de Git.
- Si la compilación o la prueba sin conexión no se completan, clasifica cada una según su evidencia y explica el bloqueo. No declares M1 verificado sin ambas comprobaciones.

## GIT AUTHORIZATION

- Modificar archivos dentro de la raíz MAV para M1 — SÍ.
- Crear ramas, commits, remotos, pushes, merges, releases o despliegues — NO.
- Operaciones destructivas o reescritura de historial — NO.

## Informe al Architect

Entrega el resumen, las verificaciones y sus resultados reales, la ruta y huella de la APK si se generó, el estado Git y cualquier comprobación pendiente. Actualiza `PROGRESS.md` y deja M1 pendiente de auditoría. M2 requiere una orden independiente.

## Referencias oficiales

- [Configuración del entorno de Capacitor](https://capacitorjs.com/docs/getting-started/environment-setup)
- [Instalación de Capacitor](https://capacitorjs.com/docs/getting-started)
- [Android con Capacitor](https://capacitorjs.com/docs/android)
- [Emulador Android desde la línea de comandos](https://developer.android.com/studio/run/emulator-commandline)
