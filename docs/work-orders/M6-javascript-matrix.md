# M6 · Motor matricial JavaScript

Estado — autorizada por el Architect tras auditar M5. Esta orden autoriza únicamente M6.

## Objetivo

Implementar el motor 3×3 sobre la clase `Fraction` de M5 y contrastarlo con la referencia Python.

## Trabajo autorizado al activarse

1. Implementa una biblioteca JavaScript local reutilizable en Node y navegador. Admite fracciones, cadenas racionales y `BigInt`. Rechaza coeficientes `Number`, matrices de tamaño incorrecto e índices inválidos.
2. Expón Sarrus, Laplace por fila, matriz menor, determinante del menor, cofactor, adjunta e inversa. La adjunta transpone los cofactores. Una matriz singular conserva su adjunta y la inversión lanza un error de dominio identificable.
3. Añade casos JSON comunes con entradas y resultados canónicos. Comprueba ambos motores contra resultados independientes, incluidos signos, fracciones, enteros grandes y singularidad.
4. Integra el archivo en la página mediante un script clásico local. Mantén la apertura `file://` y los paquetes existentes.
5. Ejecuta pytest, mypy estricto, pruebas Node y Playwright. Registra las evidencias y actualiza README y PROGRESS. Deja el hito pendiente de auditoría.

## Límites

- No implementes todavía el editor visual. Corresponde a M7.
- El Architect gestiona commits y pushes después de la auditoría. Las herramientas y dependencias deben permanecer locales.
