# M10 · Generador reproducible de ejercicios

Estado — borrador del Architect. Se activará tras aceptar M9.

## Objetivo

Generar ejercicios matriciales de práctica inspirados en el formato tipo test de acceso UNED +25. Cada ejercicio debe poder reproducirse a partir de su semilla y de la versión del generador.

## Trabajo autorizado al activarse

1. Implementa un generador determinista versionado con niveles inicial, intermedio y avanzado. Controla magnitud, signos y fracciones. Admite semillas introducidas por el estudiante y muestra la semilla efectiva. No uses el azar global para reproducir ejercicios.
2. Incluye preguntas sobre determinantes, singularidad y celdas de la inversa. Genera matrices invertibles y casos singulares deliberados. No pidas una celda de inversa para una matriz singular. Añade una familia 3×3 cuyo determinante dependa linealmente de un parámetro y permita preguntar cuándo se anula. Construye y verifica la familia con aritmética exacta.
3. Cada pregunta tipo test tendrá tres alternativas distintas por valor matemático y una sola correcta. Genera distractores plausibles y resuelve las colisiones de forma determinista. Define un límite de intentos y una salida válida cuando un caso no pueda construirse.
4. Añade una vista de práctica con nivel, semilla, enunciado y opciones accesibles. Separa los datos de la pregunta de su presentación para que M11 pueda ocultar la solución.
5. Prueba lotes reproducibles por nivel y tipo, unicidad racional, posición variable de la respuesta, singularidad, límites y semillas inválidas. Comprueba la interfaz con teclado y toque. Mantén las regresiones y los paquetes existentes.
6. Documenta la versión y las reglas, con ejemplos reproducibles y resultados reales en `PROGRESS.md`.

## Límites

- Los valores matemáticos usan `Fraction` y `BigInt`. Los enteros estructurales del generador no deben introducir aproximaciones en las respuestas.
- No presentes las preguntas como exámenes oficiales ni incorpores contenido de los PDF privados al repositorio.
- El modo anti-spoiler y el diagnóstico corresponden a M11. No hagas commits ni publicaciones.
