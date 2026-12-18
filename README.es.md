# MAV · Matrix Algebra Verifier

[English](README.md) · **Español**

🌐 **[Pulsa aquí para probar la versión web de MAV](https://nagualjo.github.io/mav-matrix-algebra-verifier/)**

**Álgebra matricial exacta y visual.**

[![Verificar MAV](https://github.com/nagualjo/mav-matrix-algebra-verifier/actions/workflows/verify.yml/badge.svg)](https://github.com/nagualjo/mav-matrix-algebra-verifier/actions/workflows/verify.yml) · [Versión 1.0.0](https://github.com/nagualjo/mav-matrix-algebra-verifier/releases/tag/v1.0.0)

MAV es un laboratorio de aprendizaje de matrices racionales 3×3 que prioriza el uso sin conexión. Lo construimos para preparar Matemáticas Avanzadas de la prueba de acceso UNED +25 y demostrar un proceso de ingeniería multiplataforma verificable.

![Laboratorio MAV](docs/evidence/MAV-laboratory-desktop.png)

## Explorar

- Edita una matriz y calcula su determinante, adjunta e inversa con fracciones exactas.
- Selecciona cualquier celda de la adjunta o de la inversa para seguir el menor complementario, el signo del tablero de ajedrez y la transposición de índices hasta la matriz de entrada.
- Sigue Sarrus y Laplace paso a paso, incluidas las tres filas posibles del desarrollo de Laplace.
- Genera ejercicios reproducibles en tres niveles, con preguntas de tres opciones y un modo examen de respuesta única que oculta los pasos hasta la verificación.
- Realiza un simulacro de ocho preguntas, revisa las respuestas antes de enviarlas y consulta después las explicaciones y el progreso local.

![Explorador de cofactores](docs/evidence/MAV-cofactor-explorer.png)

[Laplace guiado](docs/evidence/MAV-guided-laplace.png) · [Simulacro](docs/evidence/MAV-simulation-desktop.png) · [Práctica móvil](docs/evidence/MAV-practice-mobile.png) · [Progreso móvil](docs/evidence/MAV-progress-mobile.png)

## Usar MAV

| Plataforma | Cómo usarla | Funcionamiento sin conexión |
| --- | --- | --- |
| Windows x64 | [Descargar el EXE portátil](https://github.com/nagualjo/mav-matrix-algebra-verifier/releases/download/v1.0.0/MAV-1.0.0-x64.exe) | Funciona desde el primer arranque sin un entorno de ejecución adicional |
| Android 8.0+ | [Descargar la APK firmada](https://github.com/nagualjo/mav-matrix-algebra-verifier/releases/download/v1.0.0/MAV-1.0.0.apk) | Incluye todos los recursos de la aplicación |
| Web | Abre [la página local](web/index.html) o visita la [demo en GitHub Pages](https://nagualjo.github.io/mav-matrix-algebra-verifier/) | La apertura local funciona de inmediato. La PWA alojada requiere una primera visita completa con conexión |

La interfaz está en español. Se puede instalar desde navegadores compatibles en orígenes seguros. El progreso se guarda en el perfil local del navegador o de la aplicación y no se sincroniza entre dispositivos. No se requiere una cuenta ni un servicio externo.

## Ingeniería

Compartimos una interfaz web sin dependencias y un motor racional basado en BigInt entre las tres plataformas. Electron envuelve la aplicación de Windows y Capacitor la de Android. Un motor independiente en Python, con tipado estricto, usa `fractions.Fraction` para la verificación.

Mantenemos el motor matemático separado de la interfaz, contrastamos los ejercicios deterministas con una expansión independiente del determinante y verificamos los paquetes distribuibles reales. También comprobamos las interacciones con teclado y tacto, las pantallas estrechas, la accesibilidad y las actualizaciones del service worker.

| Verificación | Alcance |
| --- | --- |
| Python | pytest y mypy en modo estricto |
| JavaScript | Pruebas unitarias con Node y casos matemáticos compartidos |
| Navegador | Playwright y axe en Chromium de escritorio y móvil |
| Windows | Prueba del EXE portátil con el acceso externo bloqueado |
| Android | APK de lanzamiento firmada, revisión de permisos y arranque en frío sin red en un emulador Android |

## Desarrollo local

Para desarrollar se necesitan Node.js 24+, Python 3.14, un JDK y el SDK de Android para compilar la versión Android. La aplicación no requiere estas herramientas para su uso.

```powershell
npm.cmd ci
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m mypy --strict src
npm.cmd test
python tools/build_pwa.py --check
npm.cmd --prefix tools/browser-audit ci
npm.cmd --prefix tools/browser-audit run browser:install
npm.cmd --prefix tools/browser-audit test
```

Después de cambiar recursos web, ejecuta `python tools/build_pwa.py` y guarda en Git el service worker regenerado. La versión se deriva de los recursos incluidos. Generamos los iconos de plataforma con `python tools/generate_icons.py`.

Para empaquetar, firmar y verificar, consulta la [guía de publicación](docs/RELEASE.md). La versión de Windows no está firmada salvo que se configure un certificado Authenticode. Windows puede mostrar una advertencia.

La [página de la versión](https://github.com/nagualjo/mav-matrix-algebra-verifier/releases/tag/v1.0.0) incluye las sumas SHA-256 de ambos paquetes.

## Documentación del proyecto

- [Arquitectura y hoja de ruta](ARCHITECTURE.md)
- [Registro de decisiones de arquitectura](docs/ADR-001.md)
- [Criterios de calidad](docs/QUALITY-GATES.md)
- [Guía de publicación y firma](docs/RELEASE.md)
- [Evidencias de verificación](docs/QUALITY-REPORT.md)
- [Registro de progreso](PROGRESS.md)

MAV es un proyecto educativo independiente inspirado en el [temario de matemáticas de la UNED](https://www.uned.es/universidad/inicio/estudios/acceso/cursos/asignatura.html?codAsignatura=00002335). No es un producto oficial de la UNED. Los exámenes privados de referencia quedan excluidos del repositorio.
