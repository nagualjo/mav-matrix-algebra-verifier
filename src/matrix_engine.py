"""Exact determinant calculations for 3 × 3 rational matrices."""

from collections.abc import Sequence
from fractions import Fraction
from typing import TypeAlias

MatrixInput: TypeAlias = Sequence[Sequence[int | Fraction]]
Matrix3: TypeAlias = tuple[
    tuple[Fraction, Fraction, Fraction],
    tuple[Fraction, Fraction, Fraction],
    tuple[Fraction, Fraction, Fraction],
]


def _fraction(value: object) -> Fraction:
    if isinstance(value, bool) or not isinstance(value, (int, Fraction)):
        raise TypeError("Los coeficientes deben ser enteros o Fraction exactas.")
    return Fraction(value)


def _matrix3(matrix: MatrixInput) -> Matrix3:
    if not isinstance(matrix, Sequence) or isinstance(matrix, (str, bytes)):
        raise TypeError("La matriz debe ser una secuencia de filas.")
    if len(matrix) != 3:
        raise ValueError("La matriz debe tener tres filas.")
    for row in matrix:
        if not isinstance(row, Sequence) or isinstance(row, (str, bytes)):
            raise TypeError("Cada fila debe ser una secuencia de coeficientes.")
        if len(row) != 3:
            raise ValueError("Cada fila debe tener tres coeficientes.")
    rows = tuple(tuple(_fraction(value) for value in row) for row in matrix)
    return (
        (rows[0][0], rows[0][1], rows[0][2]),
        (rows[1][0], rows[1][1], rows[1][2]),
        (rows[2][0], rows[2][1], rows[2][2]),
    )


def determinant_sarrus(matrix: MatrixInput) -> Fraction:
    """Return the exact 3 × 3 determinant using Sarrus' rule."""
    a, b, c = _matrix3(matrix)
    return (
        a[0] * b[1] * c[2]
        + a[1] * b[2] * c[0]
        + a[2] * b[0] * c[1]
        - a[2] * b[1] * c[0]
        - a[1] * b[0] * c[2]
        - a[0] * b[2] * c[1]
    )


def determinant_laplace(matrix: MatrixInput, row: int = 0) -> Fraction:
    """Return the exact determinant, expanding along zero-based ``row``."""
    if isinstance(row, bool) or not isinstance(row, int):
        raise TypeError("El índice de fila debe ser un entero.")
    if not 0 <= row < 3:
        raise ValueError("El índice de fila debe estar entre 0 y 2.")

    values = _matrix3(matrix)
    rows = [index for index in range(3) if index != row]
    result = Fraction(0)
    for column in range(3):
        columns = [index for index in range(3) if index != column]
        minor = (
            values[rows[0]][columns[0]] * values[rows[1]][columns[1]]
            - values[rows[0]][columns[1]] * values[rows[1]][columns[0]]
        )
        term = values[row][column] * minor
        result += term if (row + column) % 2 == 0 else -term
    return result
