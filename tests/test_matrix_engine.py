"""Independent checks for the exact determinant reference engine."""

from fractions import Fraction
from itertools import permutations
from random import Random

import pytest

from src.matrix_engine import determinant_laplace, determinant_sarrus


@pytest.mark.parametrize(
    ("matrix", "expected"),
    [
        ([[1, 2, 0], [0, 1, 1], [2, 0, 1]], Fraction(5)),
        ([[0, 2, 1], [3, 0, 4], [5, 6, 0]], Fraction(58)),
        ([[0, 2, 1], [5, 6, 0], [3, 0, 4]], Fraction(-58)),
        ([[1, 2, 3], [2, 4, 6], [0, 1, 0]], Fraction(0)),
        ([[0, 0, 0], [0, 0, 0], [0, 0, 0]], Fraction(0)),
        ([[Fraction(-2, 3), 0, 0], [0, Fraction(3, 5), 0], [0, 0, Fraction(9, 4)]], Fraction(-9, 10)),
        ([[10**40, 0, 0], [0, 10**40, 0], [0, 0, 10**40]], Fraction(10**120)),
    ],
)
def test_known_determinants(matrix, expected):
    assert determinant_sarrus(matrix) == expected
    assert isinstance(determinant_sarrus(matrix), Fraction)
    for row in range(3):
        assert determinant_laplace(matrix, row) == expected


def leibniz(matrix):
    result = Fraction(0)
    for permutation in permutations(range(3)):
        inversions = sum(
            permutation[i] > permutation[j] for i in range(3) for j in range(i + 1, 3)
        )
        product = Fraction(1)
        for row, column in enumerate(permutation):
            product *= matrix[row][column]
        result += product if inversions % 2 == 0 else -product
    return result


def test_seeded_cases_against_leibniz():
    random = Random(202602)
    for _ in range(150):
        matrix = [
            [Fraction(random.randint(-9, 9), random.randint(1, 7)) for _ in range(3)]
            for _ in range(3)
        ]
        expected = leibniz(matrix)
        assert determinant_sarrus(matrix) == expected
        assert all(determinant_laplace(matrix, row) == expected for row in range(3))


@pytest.mark.parametrize("matrix", [[], [[1, 2, 3]], [[1, 2], [3, 4], [5, 6]], [[1, 2, 3]] * 4])
@pytest.mark.parametrize("calculate", [determinant_sarrus, determinant_laplace])
def test_invalid_shape(matrix, calculate):
    with pytest.raises(ValueError):
        calculate(matrix)


@pytest.mark.parametrize("matrix", [None, "123", [None, [1, 2, 3], [4, 5, 6]], ["123", "456", "789"]])
def test_non_sequence_rows_are_rejected(matrix):
    with pytest.raises(TypeError):
        determinant_sarrus(matrix)


@pytest.mark.parametrize("value", [True, False, 0.5, "1/2", None])
@pytest.mark.parametrize("calculate", [determinant_sarrus, determinant_laplace])
def test_non_exact_coefficients_are_rejected(value, calculate):
    with pytest.raises(TypeError):
        calculate([[value, 0, 0], [0, 1, 0], [0, 0, 1]])


@pytest.mark.parametrize("row", [-1, 3])
def test_invalid_laplace_row(row):
    with pytest.raises(ValueError):
        determinant_laplace([[1, 0, 0], [0, 1, 0], [0, 0, 1]], row)


@pytest.mark.parametrize("row", [True, "0", 0.5])
def test_non_integer_laplace_row(row):
    with pytest.raises(TypeError):
        determinant_laplace([[1, 0, 0], [0, 1, 0], [0, 0, 1]], row)


def test_input_is_not_modified():
    matrix = [[Fraction(1, 2), 2, 0], [0, 1, 1], [2, 0, 1]]
    original = [row.copy() for row in matrix]
    determinant_sarrus(matrix)
    determinant_laplace(matrix)
    assert matrix == original
