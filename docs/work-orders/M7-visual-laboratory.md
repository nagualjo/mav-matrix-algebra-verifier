# M7 · Editor y laboratorio visual

Estado — autorizada por el Architect tras aceptar M6. Esta orden autoriza únicamente M7.

## Objetivo

Construir la primera interfaz útil de MAV sobre los motores exactos existentes. El estudiante podrá editar una matriz 3×3 y ver el determinante, la adjunta y la inversa en una pantalla adaptable.

## Trabajo autorizado al activarse

1. Sustituye el ensayo visual por un laboratorio en español. Mantén HTML, CSS y JavaScript locales, sin CDN ni frameworks de ejecución. Usa fondo `#09090B`, superficies oscuras, acento violeta, tipografía del sistema y tarjetas con jerarquía clara.
2. Diseña una cabecera de marca y un editor de nueve celdas con etiquetas accesibles. Incluye un ejemplo no simétrico, un ejemplo singular, limpieza y restauración. Acepta enteros y fracciones mediante `Fraction.parse` y explica los errores junto al campo.
3. Añade una acción clara para calcular. Presenta el determinante, la adjunta y la inversa con paréntesis de matriz y fracciones apiladas mediante CSS. En matrices singulares muestra la adjunta y explica por qué no existe la inversa.
4. Diseña una distribución adaptable para escritorio y móvil. Conserva foco visible, navegación por teclado, contraste, etiquetas y movimiento reducido. Evita controles decorativos que parezcan funcionales.
5. Mantén la apertura directa por `file://` y los recursos empaquetados en Android y Windows. Actualiza las pruebas del antiguo ensayo y las pruebas Playwright para cubrir edición, resultados, errores, singularidad y anchuras estrechas.
6. Genera capturas de escritorio y móvil sin datos personales. Inspecciónalas visualmente y registra las pruebas, versiones y limitaciones en `PROGRESS.md` y README.
7. Comprueba los criterios de [calidad](../QUALITY-GATES.md). Añade una comprobación de accesibilidad automatizada con axe y Playwright al entorno de pruebas, revisa el teclado y el contraste, y documenta el alcance de la comprobación manual.

## Límites

- La interacción de celdas con menores y signos corresponde a M8. Los pasos guiados corresponden a M9. Evita adelantar el modo examen.
- Usa las funciones del motor M6. No dupliques aritmética racional en la interfaz ni uses `innerHTML` con entradas del usuario.
- Conserva las pruebas matemáticas y los empaquetados existentes. El Architect gestiona commits y pushes tras auditar.
