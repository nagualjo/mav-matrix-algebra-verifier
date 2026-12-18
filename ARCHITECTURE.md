# MAV · Matrix Algebra Verifier

Estado: referencia arquitectónica del proyecto. M0 está aceptado y M1 está autorizado mediante su orden de trabajo. Los hitos posteriores requieren órdenes específicas. La implementación funcional todavía no se ha iniciado.

## Objetivo y alcance

Crear un laboratorio educativo de matrices racionales 3×3 para la preparación de Matemáticas Avanzadas de acceso UNED +25. La aplicación permitirá practicar Sarrus, Laplace, cofactores, adjunta e inversa con resultados exactos.

La entrega prevista incluye una APK Android instalable, un ejecutable Windows portátil y una web estática para GitHub Pages. Compartirán la interfaz y el motor JavaScript. Los ejecutables funcionarán sin conexión desde su primer inicio. Una biblioteca Python independiente servirá para estudiar y verificar el cálculo.

## Distribución

### Android

Capacitor empaquetará los recursos web dentro de una aplicación Android. La APK funcionará sin red desde su primera apertura una vez instalada. No requerirá Python, un servidor ni una instalación previa de la PWA en el dispositivo.

El proyecto Android se mantendrá en el repositorio junto a la configuración de Capacitor. Se fijarán versiones compatibles de sus paquetes y herramientas después de verificar la compilación. La versión mínima de Android se decidirá con la versión elegida de Capacitor y la compatibilidad de WebView con BigInt.

El primer ensayo generará una APK de depuración y comprobará su instalación y apertura sin red en un dispositivo o emulador. La entrega distribuible requerirá una firma de lanzamiento. Las claves y contraseñas permanecerán fuera del repositorio, con copia de seguridad privada. Una actualización deberá conservar la identidad y la clave de firma de la aplicación.

### Windows

Electron empaquetará los archivos web y su entorno de ejecución. La primera entrega propuesta será un único archivo EXE portátil generado con electron-builder en el destino portable. El usuario podrá ejecutarlo sin instalar Python, Node.js ni un navegador adicional. El empaquetado portátil puede extraer archivos temporales al arrancar y las estadísticas se guardarán en el perfil local del usuario.

El proceso principal registrará un protocolo propio para servir únicamente los recursos empaquetados. La ventana usará aislamiento de contexto, sandbox y Node.js deshabilitado en el contenido web. Se restringirán las rutas, la navegación y la creación de ventanas. El Service Worker permanecerá desactivado en este destino.

Electron incluye Chromium y Node.js y produce un paquete mayor que una solución basada en WebView2. Se actualizará periódicamente el entorno de ejecución para incorporar correcciones de seguridad. La firma Authenticode dependerá de disponer de un certificado adecuado. Un ejecutable sin firma puede mostrar avisos de Windows.

Tauri permite reutilizar la interfaz con WebView2, pero exige Rust y herramientas C++ para compilar. Una distribución instalable sin conexión puede incluir el instalador de WebView2. Dado el entorno local observado y el requisito de un EXE autónomo, proponemos Electron para la primera entrega.

### Web

La aplicación abrirá desde web/index.html tras extraer la carpeta completa. Usará scripts clásicos y recursos relativos para permitir la apertura mediante file:// sin solicitudes fetch ni módulos que dependan del origen.

GitHub Pages podrá servir el contenido estático por HTTPS desde la ruta del proyecto. Se preparará una PWA con manifiesto, iconos y Service Worker para instalarla desde un navegador compatible y utilizarla sin conexión después de la primera carga completa. El Service Worker se limitará a contextos web compatibles y se desactivará en la APK, Electron y en file://.

El enlace previsto, sujeto a que exista el repositorio y se autorice la publicación, será https://nagualjo.github.io/mav-matrix-algebra-verifier/ . Las rutas relativas y el alcance de la caché deberán funcionar bajo el prefijo del repositorio.

La apertura directa de web/index.html seguirá disponible como acceso adicional. La web publicada requerirá conexión en su primera carga. El uso posterior sin conexión dependerá de que el navegador conserve los recursos de la PWA.

## Arquitectura y contratos

~~~text
                      web/ — HTML, CSS y JavaScript
                                  |
              motor exacto + ejercicios + interfaz
                    /             |             \
              Electron       Capacitor       GitHub Pages
              Windows         Android           web
                    \             |             /
                        mismos recursos web

            src/matrix_engine.py — biblioteca independiente
                        |
             casos JSON compartidos por las pruebas
~~~

La interfaz no realizará operaciones racionales. La clase Fraction de JavaScript representará numerador y denominador como BigInt, reducirá por el máximo común divisor y mantendrá el denominador positivo. La biblioteca Python utilizará fractions.Fraction y tipado estricto.

Las entradas admitirán enteros y fracciones como -3/4. Se rechazarán denominadores nulos, decimales, expresiones arbitrarias y entradas excesivamente largas. Los índices y contadores pequeños de JavaScript podrán usar Number como enteros estructurales. Los coeficientes y resultados matemáticos se mantendrán exactos.

Las fracciones se intercambiarán como cadenas canónicas, por ejemplo "-3/4" o "2". Los casos de referencia usarán índices de fila y columna desde 1 y el código utilizará índices desde 0.

Cada motor ofrecerá Sarrus, expansión de Laplace, menores, cofactores, adjunta e inversa. Una matriz singular tendrá determinante cero y adjunta válida. La operación de inversión devolverá un error de dominio identificable.

La convención será C_ij = (-1)^(i+j) det(M_ij), Adj(A)_ij = C_ji y (A^-1)_ij = C_ji / det(A). La explicación de una celda incluirá los índices de origen, el menor 2×2, el signo, el cofactor y, para la inversa, el determinante.

## Mejoras de producto incorporadas

1. **Editor de matrices.** Edición directa con validación, navegación por teclado, ejemplos, limpieza y restauración del ejemplo anterior.
2. **Sarrus guiado.** Las seis diagonales se mostrarán por pasos con sus productos y signos. El estudiante controlará el avance.
3. **Comparación con Laplace.** Ambos procedimientos estarán disponibles para la misma matriz y mostrarán sus resultados exactos.
4. **Exploración visual.** Al seleccionar una celda de la adjunta o inversa se marcarán la fila y columna originales, el menor superviviente, el signo y la transposición. Habrá interacción por ratón, teclado y toque.
5. **Diagnóstico de errores.** Se reconocerán respuestas compatibles con errores frecuentes, como intercambiar índices u omitir la división. Si varias causas son posibles se indicará la incertidumbre.
6. **Dificultad progresiva.** Los niveles inicial, intermedio y avanzado controlarán el tamaño de los coeficientes, los signos y las fracciones.
7. **Generador reproducible.** Cada ejercicio conservará una semilla y una versión del generador. Las preguntas tendrán tres alternativas matemáticamente distintas y una sola correcta. Se incluirán casos singulares.
8. **Modo Examen.** Se pedirá una respuesta exacta para una celda concreta. Tras una respuesta válida se mostrará su corrección y su explicación. Las demás soluciones permanecerán ocultas hasta su propia verificación.
9. **Puntuación temática.** Un simulacro de matrices usará una configuración de puntuación identificada. Las operaciones de puntuación usarán centésimas enteras. La aplicación señalará que el examen completo de la UNED abarca otros temas.
10. **Estadísticas locales.** Se mostrarán aciertos por categoría, ejercicios completados y evolución de precisión. El almacenamiento será local, tolerará su indisponibilidad y permitirá borrar los datos de práctica.
11. **Presentación de portafolio.** README en inglés con narrativa en primera persona plural, capturas y una breve demostración de la interacción. Las afirmaciones describirán resultados comprobados.
12. **Integración continua.** Se propondrán comprobaciones automáticas de Python y JavaScript, con empaquetado Android cuando sea viable. La activación de flujos remotos y la publicación requerirán autorización.

## Experiencia visual y accesibilidad

La interfaz utilizará un fondo #09090B, superficies oscuras, acento violeta y tarjetas adaptables. Las fracciones se representarán apiladas con CSS y las matrices usarán delimitadores legibles. Las tarjetas se reorganizarán en una columna en pantallas estrechas.

La fila y columna descartadas se distinguirán mediante marcas y texto además del rojo. Los controles tendrán foco visible, nombres accesibles y alternativa al hover. Se respetará la preferencia de movimiento reducido. WCAG 2.2 servirá como referencia de evaluación.

En el modo de práctica, al seleccionar la posición (1,2) de la inversa se señalarán la fila 2 y la columna 1 de A. Para A = [[1,2,0],[0,1,1],[2,0,1]], el determinante es 5, el cofactor C21 es -2 y la entrada solicitada es -2/5.

## Verificación y seguridad

- Pruebas pytest y mypy estricto para la biblioteca Python. Pruebas con node:test para el motor JavaScript.
- Casos compartidos con resultados calculados independientemente, matrices no simétricas, determinantes positivos, negativos y nulos, fracciones y enteros grandes.
- Verificación de Sarrus frente a Laplace, A·Adj(A) = det(A)·I y A·A^-1 = I cuando exista inversa.
- Pruebas de normalización, entradas inválidas, índices, singularidad, distractores equivalentes y reproducibilidad del generador.
- Comprobaciones de teclado y toque, diseño adaptable, accesibilidad y comportamiento del modo Examen. Las respuestas se ocultarán en la interfaz. Al ejecutarse todo en el cliente, el código seguirá siendo inspeccionable.
- Instalación de la APK y arranque en modo avión. Para la web se comprobarán la primera carga, la caché completa, la apertura sin red y las actualizaciones sin interrumpir una sesión.
- No habrá cuentas, analítica, fuentes remotas ni llamadas a servicios externos durante el uso normal. Se revisarán los permisos y la navegación de la aplicación Android.
- Se comprobará que el EXE portátil arranca sin red en un Windows de prueba sin herramientas de desarrollo. Se verificará el acceso a recursos locales y el bloqueo de navegación externa. La distribución podrá incluir una huella SHA-256.
- Los PDF de references/exams se conservan localmente y están excluidos de Git. Su redistribución pública no está autorizada. Los ejercicios publicados se crearán a partir de patrones matemáticos.

## Roadmap de referencia

Cada hito tendrá verificaciones y un checkpoint en PROGRESS.md. M0, M1 y M2 están aceptados. M3 cuenta con una orden específica y los hitos posteriores requieren órdenes independientes.

| Hito | Entrega | Evidencia de aceptación |
|---|---|---|
| M0 | Incorporar continuidad y revisar el estado del repositorio | AGENTS.md y PROGRESS.md reflejan las evidencias reales |
| M1 | Validar herramientas y empaquetado Android mínimo | APK de depuración instalada y abierta sin red |
| M2 | Validar empaquetado Windows mínimo con Electron | EXE portátil abierto sin red y recursos externos |
| M3 | Implementar determinantes Python | Sarrus y Laplace coinciden con casos conocidos |
| M4 | Implementar cofactores, adjunta e inversa Python | Identidades exactas y singularidad verificadas |
| M5 | Implementar Fraction en JavaScript | Operaciones, reducción, signos y errores probados |
| M6 | Implementar el motor matricial JavaScript | Resultados coinciden con los casos compartidos y Python |
| M7 | Construir el editor y laboratorio visual | Edición y resultados legibles en escritorio y móvil |
| M8 | Añadir exploración de cofactores | Ratón, teclado y toque muestran el menor correcto |
| M9 | Incorporar Sarrus guiado y comparación con Laplace | Pasos y resultados coinciden en casos conocidos |
| M10 | Generar ejercicios por nivel y semilla | Tres opciones únicas y reproducción determinista |
| M11 | Incorporar Modo Examen y diagnóstico | Solo se revela la celda verificada |
| M12 | Añadir puntuación y simulacro temático | Cálculos exactos y reglas visibles |
| M13 | Guardar estadísticas locales | Persistencia, borrado y fallo de almacenamiento comprobados |
| M14 | Completar PWA y probar rutas de GitHub Pages | Apertura web sin red tras la carga y actualización segura |
| M15 | Preparar el EXE Windows distribuible | Apertura sin red en un Windows limpio y huella verificada |
| M16 | Preparar la APK distribuible | Firma verificada y prueba de instalación y modo avión |
| M17 | Preparar portafolio e integración continua | README, ADR-001, capturas y verificaciones documentadas |

La preparación de M1 comprobará las herramientas disponibles antes de proponer instalaciones. Los costes de servicios externos y cualquier publicación, firma de lanzamiento, commit o push se tratarán según su autorización específica.

## Decisiones pendientes

- Electron para el EXE portátil, Capacitor para Android y GitHub Pages para la web constituyen la dirección de referencia para M0.
- Confirmar el identificador de paquete Android antes de crear una versión distribuible.
- Confirmar la licencia del código propio. MIT sigue siendo la propuesta inicial.
- Autorizar por separado cualquier publicación remota. La firma Windows se evaluará según la disponibilidad de un certificado.

## Fuentes consultadas

- [Capacitor, instalación](https://capacitorjs.com/docs/getting-started)
- [Capacitor, Android](https://capacitorjs.com/docs/android)
- [Capacitor, entorno de desarrollo](https://capacitorjs.com/docs/getting-started/environment-setup)
- [Android, firma de aplicaciones](https://developer.android.com/studio/publish/app-signing)
- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [Electron, seguridad](https://www.electronjs.org/docs/latest/tutorial/security)
- [Electron, protocolos](https://www.electronjs.org/docs/latest/api/protocol)
- [electron-builder, destino portable](https://www.electron.build/v26/docs/targets/)
- [Tauri, requisitos](https://tauri.app/start/prerequisites/)
- [Tauri, instaladores Windows](https://v2.tauri.app/distribute/windows-installer/)
- [MDN, instalación de PWA](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)
- [UNED, guía de Matemáticas Avanzadas](https://www.uned.es/universidad/inicio/estudios/acceso/cursos/asignatura.html?codAsignatura=00002335)
