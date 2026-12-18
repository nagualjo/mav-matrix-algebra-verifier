# Criterios de calidad

## Matemáticas

- Conservamos fracciones exactas en Python y JavaScript y rechazamos entradas inválidas.
- Comprobamos Sarrus, Laplace, menores, cofactores, adjunta e inversa con casos singulares, no simétricos y de gran tamaño.
- Contrastamos matrices generadas con una expansión independiente y verificamos identidades de la adjunta y la inversa.
- Validamos semillas, respuestas equivalentes, distractores, puntuaciones y omisiones.

## Experiencia y accesibilidad

- Comprobamos teclado, foco, toque, contraste, ampliación, movimiento reducido y desplazamiento de valores largos.
- Usamos [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) como objetivo. Playwright y axe complementan la inspección visual.
- Revisamos el modo examen, la transposición de índices y la recuperación frente a almacenamiento local no disponible.

## Distribución y seguridad

- Verificamos recursos locales, CSP, permisos Android, aislamiento Electron y rutas permitidas.
- Probamos la actualización de la PWA, el uso sin conexión y la conservación de cachés ajenas.
- Verificamos los paquetes reales, sus firmas cuando corresponde y sus sumas SHA-256.
- Conservamos las claves, las credenciales y los exámenes privados fuera de Git.
- Revisamos los avisos de dependencias y documentamos el alcance de la auditoría.

Un fallo funcional, de seguridad relevante o de accesibilidad que impida el uso bloquea la entrega. Registramos las pruebas realizadas y sus límites en [el informe de calidad](QUALITY-REPORT.md).
