"""Exact determinant calculations for 3 × 3 rational matrices."""

from collections.abc import Sequence
from fractions import Fraction
from typing import TypeAlias

MatrixInput: TypeAlias = Sequence[Sequence[int | Fraction]]
Matrix2: TypeAlias = tuple[tuple[Fraction, Fraction], tuple[Fraction, Fraction]]
Matrix3: TypeAlias = tuple[
    tuple[Fraction, Fraction, Fraction],
    tuple[Fraction, Fraction, Fraction],
    tuple[Fraction, Fraction, Fraction],
]


class SingularMatrixError(ValueError):
    """The requested inverse does not exist because the determinant is zero."""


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


def _sarrus(values: Matrix3) -> Fraction:
    a, b, c = values
    return (
        a[0] * b[1] * c[2]
        + a[1] * b[2] * c[0]
        + a[2] * b[0] * c[1]
        - a[2] * b[1] * c[0]
        - a[1] * b[0] * c[2]
        - a[0] * b[2] * c[1]
    )


def determinant_sarrus(matrix: MatrixInput) -> Fraction:
    """Return the exact 3 × 3 determinant using Sarrus' rule."""
    return _sarrus(_matrix3(matrix))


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


def _index(index: int) -> None:
    if isinstance(index, bool) or not isinstance(index, int):
        raise TypeError("El índice debe ser un entero.")
    if not 0 <= index < 3:
        raise ValueError("El índice debe estar entre 0 y 2.")


def _minor_matrix(values: Matrix3, row: int, column: int) -> Matrix2:
    rows = [index for index in range(3) if index != row]
    columns = [index for index in range(3) if index != column]
    return (
        (values[rows[0]][columns[0]], values[rows[0]][columns[1]]),
        (values[rows[1]][columns[0]], values[rows[1]][columns[1]]),
    )


def _determinant2(values: Matrix2) -> Fraction:
    return values[0][0] * values[1][1] - values[0][1] * values[1][0]


def minor_matrix(matrix: MatrixInput, row: int, column: int) -> Matrix2:
    """Return the 2 × 2 matrix left after removing a zero-based row and column."""
    _index(row)
    _index(column)
    return _minor_matrix(_matrix3(matrix), row, column)


def minor_determinant(matrix: MatrixInput, row: int, column: int) -> Fraction:
    """Return the determinant of the complementary 2 × 2 matrix."""
    return _determinant2(minor_matrix(matrix, row, column))


def _cofactor(values: Matrix3, row: int, column: int) -> Fraction:
    minor = _determinant2(_minor_matrix(values, row, column))
    return minor if (row + column) % 2 == 0 else -minor


def cofactor(matrix: MatrixInput, row: int, column: int) -> Fraction:
    """Return the signed cofactor at a zero-based position."""
    _index(row)
    _index(column)
    return _cofactor(_matrix3(matrix), row, column)


def _adjugate(values: Matrix3) -> Matrix3:
    def adjugate_row(row: int) -> tuple[Fraction, Fraction, Fraction]:
        return (_cofactor(values, 0, row), _cofactor(values, 1, row), _cofactor(values, 2, row))

    return (adjugate_row(0), adjugate_row(1), adjugate_row(2))


def adjugate(matrix: MatrixInput) -> Matrix3:
    """Return the transpose of the cofactor matrix, including for singular inputs."""
    return _adjugate(_matrix3(matrix))


def inverse(matrix: MatrixInput) -> Matrix3:
    """Return the exact inverse or raise ``SingularMatrixError``."""
    values = _matrix3(matrix)
    determinant = _sarrus(values)
    if determinant == 0:
        raise SingularMatrixError("La matriz es singular y no tiene inversa.")
    adj = _adjugate(values)

    def divide_row(row: tuple[Fraction, Fraction, Fraction]) -> tuple[Fraction, Fraction, Fraction]:
        return (row[0] / determinant, row[1] / determinant, row[2] / determinant)

    return (divide_row(adj[0]), divide_row(adj[1]), divide_row(adj[2]))
