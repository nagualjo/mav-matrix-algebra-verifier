# M9 · Determinantes guiados

Estado — borrador del Architect. Se activará tras aceptar M8.

## Objetivo

Enseñar a calcular un determinante 3×3 por Sarrus y por desarrollo de Laplace con pasos visibles y resultados racionales exactos.

## Trabajo autorizado al activarse

1. Ofrece Sarrus y Laplace para la matriz actual. El estudiante podrá avanzar y retroceder a su ritmo, reiniciar y cambiar de método. Indica el paso actual y conserva el foco cuando cambie el contenido.
2. En Sarrus identifica las seis diagonales mediante marcas y etiquetas. Muestra los tres productos que se suman, los tres que se restan y su combinación exacta. Incluye signos y ceros de forma inequívoca.
3. En Laplace permite elegir la fila de expansión. Muestra cada elemento, su menor, el signo, el cofactor, el producto y la suma. Mantén la correspondencia con los índices de la matriz visible.
4. Compara los dos resultados exactos. Si la matriz cambia, reinicia los pasos. Haz legible cada operación en móvil, con teclado, toque y movimiento reducido.
5. Prueba matrices no simétricas, racionales y singulares, incluidas filas con ceros. Comprueba cada producto con resultados independientes y los controles en Chromium. Mantén las verificaciones anteriores y los paquetes existentes.
6. Inspecciona capturas de escritorio y móvil. Registra pruebas y límites reales en `PROGRESS.md`.

## Límites

- Reutiliza el motor exacto y la representación de fracciones. Los índices y contadores estructurales pueden usar enteros de JavaScript.
- El modo examen corresponde a M11. Evita revelar soluciones en una vista destinada a ese modo.
- No hagas commits ni publicaciones. El Architect los gestionará después de auditar.
