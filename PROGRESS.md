# Estado y continuidad de MAV

## MAV 1.0.0

El operador delegó el diseño, la construcción y la auditoría en el asistente. También autorizó expresamente publicar la web en GitHub Pages y una release pública con la APK firmada, el EXE sin firma Authenticode y sus sumas SHA-256.

| Hito | Resultado |
| --- | --- |
| M8 | Exploración interactiva de cofactores y transposición mediante ratón, tacto y teclado |
| M9 | Sarrus y Laplace guiados con comprobación de resultados |
| M10 | Generador reproducible de ejercicios con validación matemática |
| M11 | Práctica tipo test y modo examen con respuestas exactas |
| M12 | Simulacro de ocho preguntas, revisión y puntuación |
| M13 | Historial local, estadísticas y borrado confirmado |
| M14 | PWA instalable, caché por versión y actualización sin conexión |
| M15 | EXE portátil Windows probado con acceso externo bloqueado |
| M16 | APK firmada, verificación de recursos y arranque en frío sin red |
| M17 | Documentación, evidencias, verificación automatizada y preparación de publicación |
| M18 | Web y paquetes publicados, huellas y funcionamiento público verificados |

Las comprobaciones finales superaron 59 casos pytest, mypy estricto, 28 pruebas Node y 42 pruebas de navegador. La auditoría visual y de accesibilidad cubrió escritorio y móvil emulado. Los detalles y límites constan en el [informe de calidad](docs/QUALITY-REPORT.md).

Los paquetes se verificaron en Windows y en un emulador Android 16. El EXE carece de firma Authenticode. La clave privada Android se conserva localmente y requiere una copia de seguridad privada.

M18 publicó y verificó [GitHub Pages](https://nagualjo.github.io/mav-matrix-algebra-verifier/) y la [release 1.0.0](https://github.com/nagualjo/mav-matrix-algebra-verifier/releases/tag/v1.0.0). La web respondió con HTTP 200, resultó instalable en Chromium y funcionó sin conexión. Las huellas públicas de los paquetes coinciden con las locales. GitHub Actions completó la verificación y el despliegue.

## Evidencia de M0

- `git rev-parse --show-toplevel` confirmó la raíz `C:/1WEBPRIMEBRASIL/01-PROJECTS/mav-matrix-algebra-verifier`.
- `git status --short --branch --untracked-files=all` mostró `main` sin commits y ocho archivos sin seguimiento. `git rev-parse --verify --quiet HEAD` no encontró un commit. `git remote` no mostró remotos.
- Se revisaron `AGENTS.md`, `PROGRESS.md`, `README.md`, `ARCHITECTURE.md`, `docs/ADR-001.md` y `docs/work-orders/M0-continuity.md`. La arquitectura, el ADR y la orden coinciden en la distribución prevista y el cálculo exacto. Las entregas se describen como futuras.
- Se comprobaron 10 enlaces locales de los seis Markdown antes de actualizar el progreso y 9 después. Todos sus destinos existían en disco. No se comprobaron anclas ni enlaces externos.
- `git check-ignore -v` confirmó la exclusión de los dos PDF de `references/exams` mediante su `.gitignore` local. También confirmó `.env`, `config/.env.local`, ejemplos `.jks`, `.keystore`, `.p12`, `.pfx`, `.pem` y `.key`, además de rutas de ejemplo en `.venv` y `node_modules`. No se crearon archivos sensibles. `.env.example` queda permitido por diseño.
- `git ls-files` no mostró archivos rastreados para las rutas sensibles consultadas. La comparación SHA-256 antes y después confirmó que los otros nueve archivos examinados, incluidos los dos PDF, permanecieron intactos.

## Auditoría del Architect

- Se confirmó la raíz Git, la rama `main`, la ausencia de commits y remotos, y los archivos iniciales sin seguimiento.
- Se comprobaron los nueve enlaces locales de la documentación inicial. Todos tenían destino en disco. Las anclas y los enlaces externos no se auditaron.
- `git check-ignore -v` confirmó las exclusiones de ambos PDF y de ejemplos de entorno, firma y dependencias. Las huellas SHA-256 de ambos PDF coinciden con las registradas antes de M0.
- La documentación distingue las entregas previstas del trabajo realizado. No hay pruebas funcionales que ejecutar en M0.
- La ausencia de un commit base limita la comparación histórica de archivos. La orden M0 prohíbe crear commits, por lo que esta observación no bloquea la aceptación.

## Evidencia de M1

### Implementación y herramientas

- Se añadieron `package.json`, `package-lock.json`, `capacitor.config.json`, `web/`, `tests/`, `android/` y `docs/evidence/`. Se actualizaron `.gitignore`, `README.md` y este registro.
- Capacitor 9.2.0 en `core`, `cli` y `android`. Node.js 26.14.0, npm 11.21.3, JDK 23.0.1, Gradle 9.8.2 y Android Gradle Plugin 9.4.1.
- SDK local en `.m1-tools/sdk` con Command-line Tools 24.0.0, plataforma 37.0 revisión 2, Build Tools 36.0.0 y 37.0.0, Platform Tools 37.0.3 y emulador 37.3.10. La compilación usó Build Tools 36.0.0.
- El operador aceptó expresamente la [licencia del SDK Android](https://developer.android.com/studio/terms) para M1. Se registró `android-sdk-license` para los paquetes necesarios. No se instalaron paquetes con licencia de vista previa. Las instalaciones, cachés, AVD y clave de depuración se mantuvieron bajo `.m1-tools/`.
- La configuración usa `webDir: web`, identidad provisional `io.github.nagualjo.mav` y ninguna URL remota. El manifiesto no solicita `INTERNET`. El wrapper de Gradle conserva su JAR y verifica la distribución binaria mediante SHA-256.

### Verificaciones

- `npm.cmd ci --ignore-scripts --no-audit --no-fund` reinstaló 93 paquetes en una copia aislada del manifiesto y el bloqueo. `npm.cmd ls --depth=0` confirmó las tres versiones de Capacitor.
- `npm.cmd run test:m1` superó 3 pruebas. Cubren el resultado exacto, la ausencia de BigInt y las referencias locales.
- `npm.cmd run android:sync` terminó correctamente. `android/gradlew.bat --no-daemon assembleDebug --console=plain -Pandroid.builder.sdkDownload=false` terminó con `BUILD SUCCESSFUL`.
- El primer intento falló porque faltaba Build Tools 36.0.0. Tras instalar esa versión bajo la licencia aceptada, la compilación terminó correctamente. Gradle advirtió sobre funciones obsoletas para Gradle 10.
- `aapt dump permissions` confirmó que la APK no solicita `INTERNET`. La comparación SHA-256 de `index.html`, `trial.js` y `trial.css` dentro de la APK coincidió con `web/`. `apksigner verify --verbose` validó la firma de depuración.
- APK local `android/app/build/outputs/apk/debug/app-debug.apk`. SHA-256 `21CC2743D22A4026A39DC9FB06347F809C9B478463BA49E3AD61204E94608B5F`.
- En el AVD propio `MAV_M1_API36`, imagen AOSP x86_64 revisión 2, Android 16/API 36, WebView 133.0.6943.137, se activó modo avión y se deshabilitaron Wi-Fi y datos antes de instalar. `airplane_mode_on=1`, `wifi_on=0` e `ip route` no mostró rutas. `adb install` y `adb shell am start -W` devolvieron éxito y `LaunchState: COLD`.
- La [captura del primer arranque](docs/evidence/M1-android-offline.png) muestra `9007199254740994`. UI Automator no expuso el texto en su jerarquía. En una segunda sesión sin red, `tests/probe-webview.cjs` confirmó el texto del DOM y que los recursos observados pertenecían a `https://localhost`. Véase [evidencia del WebView](docs/evidence/M1-webview.json).
- `git check-ignore -v` confirmó las exclusiones del SDK local, la clave de depuración, la APK, salidas Gradle, `local.properties`, ejemplos de firma y entorno y los dos PDF privados. El JAR del wrapper no está excluido.

### Estado y límites

- Git sigue en `main`, sin commits ni remotos. Los archivos permanecen sin seguimiento. No se crearon ramas, commits, pushes, merges ni publicaciones.
- Durante M1 se detectaron cambios concurrentes en `AGENTS.md` y en las referencias de publicación de `README.md`. Se conservaron las instrucciones y el enlace existentes. La orden M2 apareció en el árbol y no se ejecutó.
- El ensayo se verificó en un emulador AOSP. No se probó un dispositivo físico ni una versión de Android distinta. El emulador y el servidor ADB de prueba se cerraron al terminar.
- Al entregar M1, el Builder dejó su auditoría al Architect. M2 aún no se había ejecutado.

## Auditoría de M1 y navegador

- El Architect repitió `npm.cmd run test:m1` y obtuvo 3 pruebas correctas. La huella de la APK coincide con la registrada en M1.
- `aapt dump permissions` confirmó que la APK no solicita `INTERNET`. `apksigner verify` validó su firma de depuración.
- Se inspeccionaron la captura de arranque sin red y el registro del WebView. La prueba corresponde a un emulador Android 16. Queda pendiente un dispositivo físico.
- Se instaló Playwright en `tools/browser-audit/` y Chromium en `.browser-tools/`. `npm.cmd test` en ese directorio superó 6 pruebas de escritorio y móvil emulado, incluida la apertura local sin conexión.
- La herramienta interactiva del navegador de la sesión no pudo iniciarse por un error del entorno. Las pruebas de Chromium se ejecutaron localmente con Playwright.

## M2 · Windows portátil

- El Architect implementó M2 directamente tras varios bloqueos de coordinación con Builder. La autorización del operador quedó registrada en [la documentación de continuidad](docs/OPERATOR-AUTHORIZATION.md).
- Electron 45.8.2 y electron-builder 26.18.0 generan `dist/windows/MAV-0.1.0-x64.exe`. El paquete contiene los recursos web y el proceso principal sin dependencias Node externas. El EXE de prueba no está firmado.
- `npm.cmd ci`, `npm.cmd run desktop:build`, `npm.cmd run android:sync` y `assembleDebug` terminaron correctamente. Pasaron 3 pruebas M1, 2 de seguridad de rutas M2 y 6 pruebas Playwright.
- `npm.cmd run desktop:smoke` abrió el EXE portátil real con DNS y solicitudes externas bloqueados. Recargó con el navegador sin conexión y verificó el resultado exacto, el aislamiento de Node y el bloqueo de navegación y ventanas externas. [Evidencia](docs/evidence/M2-windows-offline.json).
- No se desconectó toda la máquina Windows. La prueba de aislamiento se realizó por proceso y en el navegador. Queda pendiente una prueba en un Windows limpio físicamente desconectado para la distribución final.
- `npm audit` detectó un aviso alto en `tar`. Tras fijar la versión 8.1.9 y repetir las compilaciones, quedaron 12 avisos moderados de herramientas de desarrollo y ninguno alto o crítico. Véase [la auditoría](docs/DEPENDENCY-AUDIT.md).

## M3 · Determinantes Python

- Se implementaron Sarrus y Laplace para matrices 3×3 con `fractions.Fraction`. Los índices de fila empiezan en cero y se rechazan entradas no exactas y formas inválidas.
- Python 3.14.5, pytest 9.2.0 y mypy 2.5.0 se verificaron en `.venv`. Las dependencias están fijadas en `requirements-dev.txt`.
- `pip check`, `python -m pytest -q` y `python -m mypy --strict src` terminaron correctamente. Pasaron 36 casos pytest, incluidos 150 casos racionales generados con semilla fija y contrastados mediante la fórmula de Leibniz.
- También pasaron las 3 pruebas de Android, 2 de seguridad Windows y 6 de Chromium. M4 queda autorizado para menores, cofactores, adjunta e inversa.

## M4 · Cofactores e inversa Python

- Se añadieron la matriz menor, su determinante, el cofactor, la adjunta transpuesta y la inversa exacta. `SingularMatrixError` identifica la inversión de matrices singulares.
- `pytest -q` superó 52 casos, incluidos 150 casos racionales con identidades de adjunta e inversa, índices inválidos y un ejemplo no simétrico con `(A⁻¹)[0][1] = -2/5`.
- `mypy --strict src` y las 11 pruebas de regresión JavaScript y Chromium terminaron correctamente.

## M5 · Fracciones JavaScript

- `web/js/fraction.js` ofrece fracciones inmutables con `BigInt`, reducción, operaciones exactas, análisis de cadenas y serialización canónica.
- Pasaron 4 pruebas de fracciones, 52 casos pytest, mypy estricto, las 5 pruebas anteriores de Node y 8 pruebas Chromium de escritorio y móvil.
- Se recompilaron Android y Windows. El EXE portátil abrió la clase `Fraction` durante la prueba de aislamiento. Android se compiló correctamente y la carga del script se verificó en Chromium.
- La compilación Android regeneró la configuración local de Capacitor. No se repitió la instalación en un dispositivo físico.

## M6 · Motor matricial JavaScript

**ACEPTADO por el Architect tras auditoría independiente.**

- Se repitieron 59 casos pytest, mypy estricto, 18 pruebas Node y 12 pruebas Chromium. Todas terminaron correctamente.
- Un contraste adicional de 300 matrices racionales coincidió entre Python y JavaScript en determinantes, cofactores, adjunta e inversa, incluidos casos singulares y enteros grandes.
- Se repitió la prueba del EXE portátil y se comprobaron las huellas del EXE y de la APK frente a las evidencias. La prueba Android de Builder utilizó un emulador en modo avión. Las limitaciones de los entornos se detallan a continuación.

### Entrega

- `web/js/matrix.js` expone Sarrus, Laplace por fila, matriz menor, determinante del menor, cofactor, adjunta transpuesta e inversa en Node y en `MAV.matrix`.
- Los coeficientes admiten `Fraction`, cadenas racionales y `BigInt`. Se rechazan coeficientes `Number`, dimensiones e índices inválidos. La inversión singular lanza `SingularMatrixError` con código `SINGULAR_MATRIX` y conserva la adjunta.
- La página carga el script clásico local después de `fraction.js`. Se añadieron el comando `test:m6`, las pruebas Node y Playwright, y un oráculo independiente de permutaciones en `tools/generate_matrix_cases.py` con [seis casos comunes](tests/fixtures/matrix-cases.json).
- Los casos incluyen una matriz no simétrica, cambio de signo, fracciones, singularidad de rango dos, matriz nula y enteros superiores a 2⁵³. Ambos motores contrastan determinantes, los nueve menores y cofactores, adjunta e inversa con el oráculo. Node verifica también identidades y 150 matrices racionales reproducibles.
- Se actualizaron `README.md`, la prueba de recursos Android y la comprobación del EXE para incluir el motor. Se añadió `tests/probe-m6-webview.cjs` para verificar el paquete Android real.

### Verificación real

- `npm.cmd run test:m1`, `test:m2`, `test:m5` y `test:m6` superaron respectivamente 3, 2, 4 y 9 pruebas. `python -m pytest -q` superó 59 casos. `python -m mypy --strict src` no encontró problemas en 2 archivos.
- `npm.cmd --prefix tools/browser-audit test` superó 12 pruebas Chromium en escritorio y móvil, con `file://` sin conexión y HTTP local. Los casos comunes coincidieron en el navegador.
- `npm.cmd run desktop:build -- --config.directories.output=out/m6-windows` generó el EXE portátil sin firma. La prueba `desktop:smoke` abrió el EXE real con DNS y solicitudes externas bloqueados, recargó sin conexión y verificó determinantes, inversa y error singular. También comprobó el aislamiento de Node y el bloqueo de navegación y ventanas. [Evidencia Windows](docs/evidence/M6-windows-offline.json).
- En `out/m6-android/` se reinstalaron las dependencias desde el bloqueo con `npm.cmd ci --ignore-scripts --no-audit --no-fund`, se ejecutó `npm.cmd run android:sync` y el wrapper terminó con `assembleDebug --no-daemon --console=plain '-Pandroid.builder.sdkDownload=false'`. El primer intento sin agrupar el parámetro de PowerShell falló y se corrigió en el segundo.
- `aapt dump permissions` no mostró `INTERNET`, `apksigner verify --verbose` validó la firma de depuración y las huellas de `index.html`, `fraction.js` y `matrix.js` coincidieron con los recursos originales.
- El APK real arrancó en frío en el AVD propio `MAV_M6_API36`, Android 16/API 36, con modo avión activo, Wi-Fi desactivado y sin rutas IP. El WebView confirmó Sarrus y las tres filas de Laplace con resultado 5, una celda de la inversa -2/5 y `SINGULAR_MATRIX`. [Evidencia Android](docs/evidence/M6-android-offline.json). Se cerraron el emulador y el servidor ADB de la prueba.

### Límites y estado Git

- Android se verificó en un emulador AOSP, sin dispositivo físico. Windows se aisló por proceso y navegador, sin desconectar físicamente el equipo. El EXE no está firmado y el APK usa firma de depuración. Los paquetes de prueba quedan en salidas locales excluidas de Git.
- Gradle avisó de funciones obsoletas para Gradle 10. Las dependencias de desarrollo conservaron avisos de paquetes obsoletos durante la instalación aislada.
- Se conservaron los cambios concurrentes de instrucciones y las órdenes futuras. No se ejecutó M7 ni se realizaron commits, pushes, publicaciones o cambios de historial.

## M7 · Editor y laboratorio visual

**IMPLEMENTADO y VERIFICADO por Builder · PENDIENTE DE AUDITORÍA del Architect.**

### Entrega

- Se sustituyó el ensayo por un laboratorio en español con editor 3×3, ejemplos no simétrico y singular, limpieza y restauración del último ejemplo.
- `web/js/lab.js` utiliza `Fraction.parse` y el motor M6. Al editar se ocultan los resultados anteriores hasta calcular de nuevo. Los errores aparecen junto al campo y el foco vuelve al primer campo inválido.
- El determinante, la adjunta y la inversa se presentan con delimitadores y fracciones apiladas. Una matriz singular conserva la adjunta y explica la ausencia de inversa.
- `web/lab.css` adapta las tarjetas al ancho disponible. Los controles tienen etiquetas, foco visible y estados de error. Se respeta la preferencia de movimiento reducido. Los recursos son locales y funcionan mediante `file://`.
- Se actualizaron las pruebas de recursos, los sondeos WebView y la prueba del EXE. Se añadieron pruebas Playwright del laboratorio y capturas reproducibles.

### Pruebas y accesibilidad

- `npm.cmd run test:m1`, `test:m2`, `test:m5` y `test:m6` superaron 2, 2, 4 y 9 pruebas. La cobertura anterior del ensayo se adaptó al laboratorio. `python -m pytest -q` superó 59 casos y `python -m mypy --strict src` terminó sin errores.
- `npm.cmd --prefix tools/browser-audit test` superó 24 pruebas Chromium de escritorio y móvil. Incluyen edición racional, singularidad, errores, restauración, teclado, foco, anchura de 320 px, texto al 200 %, movimiento reducido y apertura local sin red.
- `@axe-core/playwright` y `axe-core` 4.14.1 se instalaron como herramientas de desarrollo locales bajo MPL-2.0. Se verificó la reinstalación con `npm.cmd ci` desde el bloqueo. Las seis comprobaciones axe de resultados, singularidad y error no detectaron infracciones en las etiquetas WCAG A y AA configuradas.
- Se inspeccionaron visualmente las capturas de [escritorio](docs/evidence/M7-desktop.png), [móvil](docs/evidence/M7-mobile.png), [singularidad](docs/evidence/M7-singular.png) y [error](docs/evidence/M7-error.png). Se comprobó el foco y la secuencia Tab/Enter mediante Playwright. Chromium de capturas fue 161.0.8219.4.
- El contraste calculado para pares sólidos seleccionados fue 17,76:1 en texto principal, 7,87:1 en texto secundario de tarjeta, 8,97:1 en errores, 6,78:1 en el extremo oscuro del botón principal y 10,12:1 en el aviso singular. La revisión visual y axe complementan estas mediciones.

### Paquetes reales

- `npm.cmd run desktop:build -- '--config.directories.output=out/m7-windows'` generó el EXE portátil. `desktop:smoke` abrió el paquete real, comprobó los ejemplos y el motor, recargó sin conexión y verificó el aislamiento y el bloqueo de solicitudes y navegación externas. [Evidencia Windows](docs/evidence/M7-windows-offline.json). SHA-256 `394DCC0E1EAC56A23A48B74A83DE28B6C8209E1A7220D13B10D11B40EC0EC913`.
- En `out/m7-android/` se reinstalaron dependencias bloqueadas, se sincronizaron los recursos y `assembleDebug` terminó correctamente. `aapt` confirmó la ausencia de `INTERNET`, `apksigner` validó la firma de depuración y todos los recursos web coincidieron con el APK.
- El AVD propio `MAV_M7_API36` arrancó en frío con Android 16/API 36, WebView 133.0.6943.137, modo avión activo, Wi-Fi desactivado y sin rutas IP. El WebView verificó edición fraccionaria, singularidad, error y restauración. [Evidencia Android](docs/evidence/M7-android-offline.json). SHA-256 `2A5BF3408578CD3140A6C8DFC64BCBCFCC93EB419E3769AC0A4FD5B47DE25D56`. Se cerraron el AVD y el servidor ADB de prueba.

### Límites y estado Git

- Las comprobaciones visuales se hicieron sobre capturas Chromium y la navegación mediante teclado automatizado. Quedan pendientes lectores de pantalla, dispositivos físicos y otros motores de navegador. axe no acredita por sí solo conformidad completa con WCAG.
- Windows se probó con aislamiento de red por proceso y navegador. El EXE no está firmado y la APK usa firma de depuración. No se realizó una prueba en un Windows físicamente desconectado.
- Node.js 26.14.0 y npm 11.21.3 se usaron localmente. `npm audit` informó cero avisos en las herramientas de navegador y 12 moderados en herramientas de empaquetado de desarrollo, sin avisos altos o críticos. Gradle avisó de funciones obsoletas para Gradle 10.
- Git permanece en `main`. No se realizaron commits, pushes, publicaciones ni cambios de historial. M8 sigue pendiente de su orden específica.

## M7 · Corrección de auditoría para valores extensos

**ACEPTADO por el Architect tras la auditoría independiente.**

- Se repitieron 59 pruebas pytest, mypy estricto, 17 pruebas Node y 28 pruebas Chromium. Todas terminaron correctamente.
- Se inspeccionaron las capturas de escritorio y móvil, incluido el caso de 100 cifras. Se verificaron el desplazamiento mediante teclado y toque emulado, las indicaciones visibles y la conservación del valor exacto.
- Se repitió la prueba del EXE corregido y se contrastaron las huellas de EXE y APK con sus evidencias. La prueba Android se realizó en un emulador en modo avión. Quedan pendientes lectores de pantalla y dispositivos físicos.

- El determinante conserva cada numerador y denominador en una sola línea. Cuando el valor no cabe, ocupa una fila completa y se desplaza horizontalmente. La adjunta y la inversa también muestran un aviso de desplazamiento solo cuando desbordan.
- Las regiones desbordadas reciben foco mediante Tab y admiten las flechas. En móvil admiten deslizamiento. Los campos de entrada largos muestran una marca y un aviso asociado. No se recortan ni transforman los valores matemáticos.
- La regresión usa 100 nueves, una barra y el denominador formado por 1, 99 ceros y 3. Comprueba el resultado exacto, los extremos alcanzables, las indicaciones, el teclado, el toque y la actualización al cambiar el ancho.
- `npm.cmd --prefix tools/browser-audit test` superó 28 pruebas, incluidas las comprobaciones axe del estado largo. Pasaron también 59 casos pytest, mypy estricto y 17 pruebas Node.
- Se inspeccionaron las capturas de [escritorio](docs/evidence/M7-long-desktop.png) y [móvil a 320 px](docs/evidence/M7-long-mobile.png). Se regeneraron las capturas habituales del laboratorio.
- El EXE recompilado pasó la edición exacta, las indicaciones y el desplazamiento por teclado sin conexión. [Evidencia Windows corregida](docs/evidence/M7-correction-windows-offline.json). SHA-256 `32AC16789D6DAA353664A65999EAB19C37A3F8336EA61CE88F5CC11271B6CE7B`.
- El APK recompilado arrancó en frío en Android 16/API 36, en modo avión y sin rutas IP. El WebView confirmó la fracción exacta y las regiones desplazables. `aapt` no mostró permiso `INTERNET`, la firma de depuración fue válida y los recursos coincidieron byte a byte. [Evidencia Android corregida](docs/evidence/M7-correction-android-offline.json). SHA-256 `8A1D86C63164EDE8F6826235B39A8A9F1C04D659FC6C570E6A4C5A4C2E01041C`.
- La prueba táctil se realizó con Chromium móvil emulado. La prueba Android utilizó un AVD propio. El EXE sigue sin firma y Windows se aisló por proceso. No se ejecutó M8 ni se hicieron commits o pushes.

## Continuidad y límites de M0

El registro previo indicaba que se conservaron cuatro archivos mediante SHA-256 durante el cambio de nombre de la carpeta y que se habían identificado Python, Node.js y Git. No se dispuso de las huellas anteriores ni se repitió esa comprobación histórica. La disponibilidad de herramientas de empaquetado queda para sus hitos. M0 no incluye compilación ni pruebas funcionales.

En M0 no se realizaron instalaciones, cambios funcionales, commits, pushes ni publicaciones. El repositorio no tiene un commit base para comparar los archivos sin seguimiento.

## Estado actual

MAV 1.0.0 está publicado en el [repositorio de GitHub](https://github.com/nagualjo/mav-matrix-algebra-verifier), con la web y los paquetes verificados en M18. Las limitaciones y comprobaciones pendientes figuran en el [informe de calidad](docs/QUALITY-REPORT.md). Consulta [el flujo de publicación](docs/GITHUB-WORKFLOW.md) para futuras versiones.
