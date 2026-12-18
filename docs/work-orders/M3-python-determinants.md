# M3 · Determinantes exactos en Python

Estado — autorizada por el Architect tras auditar M2. Esta orden autoriza únicamente M3.

## Objetivo

Implementar la primera parte de la biblioteca de referencia en `src/matrix_engine.py`. Calcularemos determinantes 3×3 mediante Sarrus y expansión de Laplace con aritmética racional exacta.

## Punto de partida

- Trabaja en la raíz MAV indicada en `AGENTS.md`. Lee `PROGRESS.md`, `ARCHITECTURE.md`, `docs/ADR-001.md` y esta orden.
- Comprueba la rama, el estado Git y los cambios locales. Conserva el empaquetado Android, Windows y las pruebas de navegador existentes.

## Trabajo autorizado al activarse

1. Inspecciona Python disponible y prepara un entorno virtual local. Configura `pytest` y `mypy` en modo estricto para la biblioteca. Fija versiones reproducibles de las dependencias de desarrollo y excluye el entorno y las cachés de Git.
2. Implementa `determinant_sarrus` y `determinant_laplace` para matrices 3×3. Laplace debe admitir elegir cualquiera de las tres filas. Documenta la convención de índices desde cero y el tipo devuelto.
3. Usa `fractions.Fraction` para la aritmética. Admite enteros y fracciones exactas en la entrada. Rechaza entradas de punto flotante, booleanos y formas distintas de 3×3 con errores claros. Evita modificar la matriz recibida.
4. Crea `tests/test_matrix_engine.py` con casos de resultado conocido, determinantes positivos, negativos y nulos, fracciones irreducibles y enteros grandes. Comprueba las tres filas de Laplace y entradas inválidas. Añade casos generados con semilla fija para contrastar ambos métodos.
5. Ejecuta `python -m pytest` y `python -m mypy --strict src` dentro del entorno local. Comprueba también las pruebas JavaScript y de navegador existentes para detectar regresiones.
6. Documenta cómo ejecutar la biblioteca y sus pruebas. Actualiza `PROGRESS.md` con comandos, resultados, versiones, limitaciones y estado Git. Deja M3 pendiente de auditoría del Architect.

## Límites

- No implementes todavía cofactores, adjunta o inversa. Corresponden a M4.
- Se permiten herramientas gratuitas y licencias necesarias dentro del consentimiento del operador. No modifiques configuraciones globales ni accedas a datos ajenos.
- El Builder no crea commits, pushes, ramas, remotos, merges, releases ni despliegues. El Architect gestiona los commits y subidas autorizados tras la auditoría.

## Criterios de aceptación

- Ambos algoritmos devuelven valores `Fraction` exactos y coinciden con casos conocidos independientes.
- `pytest` y `mypy --strict src` terminan correctamente. Las entradas inválidas se rechazan de forma comprobada.
- Las pruebas de regresión existentes pasan o sus fallos quedan documentados con evidencia. No declares verificaciones que no se hayan ejecutado.

## Referencias oficiales

- [Aritmética racional en Python](https://docs.python.org/3/library/fractions.html)
- [Configuración de pytest](https://docs.pytest.org/en/stable/getting-started.html)
- [Tipado estático con mypy](https://mypy.readthedocs.io/en/stable/getting_started.html)
