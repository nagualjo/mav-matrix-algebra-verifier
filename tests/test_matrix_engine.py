"""Independent checks for the exact determinant reference engine."""

from fractions import Fraction
from itertools import permutations
from random import Random

import pytest

from src.matrix_engine import (
    SingularMatrixError,
    adjugate,
    cofactor,
    determinant_laplace,
    determinant_sarrus,
    inverse,
    minor_determinant,
    minor_matrix,
)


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


def multiply(left, right):
    return tuple(
        tuple(sum((left[row][k] * right[k][column] for k in range(3)), Fraction(0)) for column in range(3))
        for row in range(3)
    )


def scaled_identity(value):
    return tuple(tuple(value if row == column else Fraction(0) for column in range(3)) for row in range(3))


def test_known_cofactors_and_transposition():
    matrix = [[1, 2, 0], [0, 1, 1], [2, 0, 1]]
    assert minor_matrix(matrix, 1, 0) == ((2, 0), (0, 1))
    assert minor_determinant(matrix, 1, 0) == 2
    assert cofactor(matrix, 1, 0) == -2
    assert cofactor(matrix, 0, 1) == 2
    assert adjugate(matrix) == ((1, -2, 2), (2, 1, -1), (-2, 4, 1))
    assert inverse(matrix)[0][1] == Fraction(-2, 5)
    assert all(isinstance(value, Fraction) for row in inverse(matrix) for value in row)


def test_fractional_inverse():
    matrix = [[Fraction(2, 3), 0, 0], [0, Fraction(-3, 5), 0], [0, 0, Fraction(7, 2)]]
    assert inverse(matrix) == (
        (Fraction(3, 2), 0, 0),
        (0, Fraction(-5, 3), 0),
        (0, 0, Fraction(2, 7)),
    )
    assert multiply(matrix, inverse(matrix)) == scaled_identity(Fraction(1))


def test_singular_matrix_keeps_its_adjugate():
    matrix = [[1, 2, 3], [2, 4, 6], [0, 1, 1]]
    assert determinant_sarrus(matrix) == 0
    assert any(value != 0 for row in adjugate(matrix) for value in row)
    assert multiply(matrix, adjugate(matrix)) == scaled_identity(Fraction(0))
    with pytest.raises(SingularMatrixError):
        inverse(matrix)


def test_seeded_adjugate_and_inverse_identities():
    random = Random(7103)
    for _ in range(150):
        matrix = [
            [Fraction(random.randint(-6, 6), random.randint(1, 5)) for _ in range(3)]
            for _ in range(3)
        ]
        determinant = determinant_sarrus(matrix)
        adj = adjugate(matrix)
        assert multiply(matrix, adj) == scaled_identity(determinant)
        assert multiply(adj, matrix) == scaled_identity(determinant)
        if determinant:
            inv = inverse(matrix)
            assert multiply(matrix, inv) == scaled_identity(Fraction(1))
            assert multiply(inv, matrix) == scaled_identity(Fraction(1))
        else:
            with pytest.raises(SingularMatrixError):
                inverse(matrix)


@pytest.mark.parametrize("function", [minor_matrix, minor_determinant, cofactor])
@pytest.mark.parametrize("index, error", [(-1, ValueError), (3, ValueError), (True, TypeError), ("1", TypeError)])
def test_invalid_cofactor_indices(function, index, error):
    matrix = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
    with pytest.raises(error):
        function(matrix, index, 0)
    with pytest.raises(error):
        function(matrix, 0, index)
