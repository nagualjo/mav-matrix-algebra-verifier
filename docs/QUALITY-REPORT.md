# Informe de calidad · MAV 1.0.0

## Resultado

La aplicación y los tres destinos de distribución están implementados. La web es instalable en navegadores compatibles y prepara el acceso sin conexión tras una primera visita completa.

## Verificación ejecutada

| Área | Resultado |
| --- | --- |
| Python | 59 casos pytest correctos y mypy estricto sin errores |
| JavaScript | 28 pruebas correctas, incluidas 1.200 preguntas generadas y contrastadas |
| Navegador | 42 pruebas correctas en Chromium de escritorio y móvil emulado |
| Accesibilidad | axe sin infracciones en los estados comprobados, navegación por teclado y toque |
| PWA | Instalabilidad en Chromium, carga sin red, actualización y recuperación ante una descarga fallida |
| Windows | EXE portátil real, navegación y conexiones externas bloqueadas, laboratorio y práctica verificados |
| Android | APK de lanzamiento firmada, recursos idénticos a la web, sin permiso Internet y arranque en frío sin red en Android 16 emulado |

## Evidencias

- [Laboratorio](evidence/MAV-laboratory-desktop.png) y [exploración de cofactores](evidence/MAV-cofactor-explorer.png)
- [Laplace guiado](evidence/MAV-guided-laplace.png) y [simulacro](evidence/MAV-simulation-desktop.png)
- [Práctica móvil](evidence/MAV-practice-mobile.png) y [progreso móvil](evidence/MAV-progress-mobile.png)
- [Prueba del EXE](evidence/M15-windows-offline.json)
- [Prueba Android](evidence/M16-android-offline.json) y [captura Android](evidence/M16-android-offline.png)
- [Auditoría de dependencias](DEPENDENCY-AUDIT.md)
- [Comprobación de la web pública](evidence/M18-pages-online.json)
- [Verificación de GitHub Actions](https://github.com/nagualjo/mav-matrix-algebra-verifier/actions/runs/50374142768) y [despliegue de Pages](https://github.com/nagualjo/mav-matrix-algebra-verifier/actions/runs/50374253883)
- [Release 1.0.0](https://github.com/nagualjo/mav-matrix-algebra-verifier/releases/tag/v1.0.0) con las huellas públicas coincidentes
- [Metadatos y huellas de la release](evidence/M18-release-public.json)

## Límites

Windows se verificó con acceso externo bloqueado para el proceso, sin desconectar físicamente el equipo. El ejecutable no tiene firma Authenticode y Windows puede advertir del editor desconocido. Android se verificó en un emulador AOSP API 36. Quedan pendientes pruebas en dispositivos físicos y con lectores de pantalla reales.

La auditoría npm cubre dependencias declaradas y no sustituye la revisión de los binarios de Electron o del sistema Android. La web pública se comprobó con Chromium en línea y sin conexión después de la primera visita.
