# M4 · Cofactores, adjunta e inversa en Python

Estado — autorizada por el Architect tras auditar M3. Esta orden autoriza únicamente M4.

## Objetivo

Completar la referencia Python para matrices racionales 3×3 con menores, cofactores, adjunta e inversa exacta.

## Trabajo autorizado

1. Lee `AGENTS.md`, `PROGRESS.md`, `ARCHITECTURE.md`, `docs/ADR-001.md` y el código M3. Conserva las interfaces verificadas.
2. Implementa funciones tipadas para el menor y cofactor de una posición, la adjunta y la inversa. Usa `Fraction` en todos los cálculos. Los índices empiezan en cero y se validan.
3. La adjunta transpone los cofactores. La inversa divide la adjunta por el determinante cuando es distinto de cero. Una matriz singular conserva su adjunta y la inversión produce un error de dominio identificable.
4. Amplía `tests/test_matrix_engine.py` con resultados conocidos de matrices no simétricas, fracciones, matrices singulares e índices inválidos. Comprueba `A · Adj(A) = det(A) · I` y, cuando corresponda, `A · A⁻¹ = I` con aritmética exacta.
5. Ejecuta pytest, mypy estricto y las pruebas de regresión JavaScript y navegador. Documenta ejemplos y resultados reales en README y PROGRESS.

## Límites y aceptación

- Conserva las interfaces de M3 y los empaquetados existentes. La biblioteca no convierte coeficientes a punto flotante.
- Los casos de resultados conocidos, identidades, transposición y singularidad deben pasar. Registra cualquier limitación.
- Puedes usar herramientas gratuitas y licencias autorizadas dentro de MAV. El Architect gestiona los commits y pushes tras la auditoría. No publiques ni cambies otras configuraciones.
- M5 requiere una orden independiente del Architect.
