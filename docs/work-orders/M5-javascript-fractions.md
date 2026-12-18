# M5 · Fracciones exactas en JavaScript

Estado — autorizada por el Architect tras auditar M4. Esta orden autoriza únicamente M5.

## Objetivo

Crear la clase `Fraction` de la aplicación web mediante `BigInt`. La clase será independiente de la interfaz y funcionará en el navegador y en las pruebas Node.

## Trabajo autorizado

1. Lee `AGENTS.md`, `PROGRESS.md`, la arquitectura y el motor Python. Conserva los contratos exactos y los empaquetados existentes.
2. Implementa una clase inmutable con numerador y denominador `BigInt`, reducción por máximo común divisor y denominador positivo. Rechaza denominadores nulos y entradas de tipo `Number` para coeficientes.
3. Permite analizar cadenas como `-3/4` e enteros. Valida la sintaxis y limita entradas excesivamente largas. Incluye suma, resta, producto, división, negación, igualdad y representación canónica para texto y JSON.
4. Haz que el mismo archivo clásico pueda usarse en la web y en `node:test`, sin bibliotecas externas de ejecución. Integra su carga local sin romper la apertura `file://` ni los paquetes Android y Windows.
5. Añade pruebas de reducción, signos, cero, enteros grandes, operaciones, división por cero y entradas inválidas. Ejecuta las pruebas existentes de Python, JavaScript y navegador.
6. Documenta la API, los resultados reales y el estado Git en `README.md` y `PROGRESS.md`. Deja M5 pendiente de auditoría del Architect.

## Límites

- Los cálculos de coeficientes y resultados usan únicamente `BigInt`. Los índices y contadores estructurales pequeños pueden usar `Number`.
- No implementes aún el motor matricial JavaScript ni la interfaz completa. Corresponden a M6 y M7.
- El Architect gestiona commits y pushes después de la auditoría. Mantén las instalaciones dentro del proyecto.
