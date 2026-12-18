# M11 · Modo Examen y diagnóstico

Estado — borrador del Architect. Se activará tras aceptar M10.

## Objetivo

Permitir verificar una respuesta concreta sin anticipar las demás soluciones del ejercicio.

## Trabajo autorizado al activarse

1. Añade un modo examen para responder una pregunta tipo test o introducir una fracción exacta para una celda concreta de la inversa. Explica claramente las reglas y valida el formato antes de evaluar.
2. Mantén ocultos los pasos y los valores de otras celdas. Tras verificar una respuesta válida, muestra la corrección y la explicación de esa pregunta. Cambiar de pregunta o matriz debe limpiar el estado anterior.
3. Reconoce respuestas compatibles con errores de signo, intercambio de índices u omisión de la división cuando proceda. Si una respuesta admite varias explicaciones, indica la incertidumbre.
4. Evita revelar soluciones pendientes mediante la interfaz, nombres accesibles, mensajes de error o estados reutilizados. Conserva navegación por teclado, toque y foco visible.
5. Prueba respuestas correctas, incorrectas, equivalentes, inválidas, casos ambiguos, cambios de pregunta y matrices singulares. Revisa la experiencia y la accesibilidad en escritorio y móvil. Mantén las regresiones y los paquetes existentes.
6. Registra pruebas y límites en `PROGRESS.md`.

## Límites

- El modo protege la experiencia de estudio frente a revelaciones accidentales. El código local es inspeccionable y no proporciona seguridad de examen supervisado.
- No adelantes la puntuación temática de M12 ni las estadísticas de M13. No hagas commits ni publicaciones.
