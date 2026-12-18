# M8 · Exploración visual de cofactores

Estado — borrador del Architect. Se activará tras aceptar M7.

## Objetivo

Hacer visible el origen de cada celda de la adjunta y de la inversa. El estudiante debe entender qué fila y columna se eliminan, qué menor queda y por qué se intercambian los índices.

## Trabajo autorizado al activarse

1. Permite explorar cualquier celda de la adjunta y de la inversa con ratón, toque y teclado. Cada celda tendrá un nombre accesible que indique matriz, fila y columna. Un foco visible y una selección persistente permitirán leer la explicación sin depender del puntero.
2. Para la celda de salida `(i,j)`, muestra el cofactor de origen `(j,i)`. Resalta en rojo la fila `j` y la columna `i` de la matriz original. Añade marcas o texto para que el color no sea el único indicador. Muestra el menor 2×2 en el orden original, su determinante, el signo `(-1)^(j+i)` y el cofactor resultante.
3. Para la inversa, presenta también el determinante de la matriz, la división exacta y la correspondencia entre los índices de origen y destino. Usa el motor M6 y el formato de fracciones M5. En una matriz singular conserva la exploración de la adjunta y explica por qué no hay celdas de inversa.
4. Define una interacción estable entre desplazamiento del puntero, foco y toque. El estudiante podrá fijar una celda y cerrar la explicación. Al editar o recalcular la matriz, elimina cualquier selección obsoleta. Conserva la legibilidad en pantallas estrechas y con movimiento reducido.
5. Añade pruebas de las nueve posiciones con una matriz no simétrica, signos alternos, fracciones y una matriz singular. Comprueba también teclado, toque, selección, cierre y cambios de matriz en Chromium. Verifica accesibilidad automatizada y revisa visualmente las capturas de escritorio y móvil.
6. Mantén las pruebas anteriores y comprueba los recursos dentro de las distribuciones existentes. Documenta las comprobaciones reales y cualquier límite en `PROGRESS.md`.

## Límites

- No adelantes los pasos guiados de Sarrus y Laplace de M9 ni el modo examen.
- No uses punto flotante para cálculos matriciales ni dupliques las fórmulas del motor. No insertes entradas del usuario mediante HTML sin escapar.
- No publiques ni realices commits. El Architect auditará y gestionará Git al aceptar el hito.
