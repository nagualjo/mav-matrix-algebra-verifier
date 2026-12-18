"""Check the Python reference engine against the shared independent oracle."""

from fractions import Fraction
import json
from pathlib import Path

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
from tools.generate_matrix_cases import build_cases

CASES = json.loads((Path(__file__).parent / "fixtures" / "matrix-cases.json").read_text(encoding="utf-8"))


def canonical(matrix):
    return [[str(value) for value in row] for row in matrix]


def test_fixture_matches_independent_permutation_oracle():
    assert CASES == build_cases()


@pytest.mark.parametrize("case", CASES, ids=lambda case: case["name"])
def test_reference_against_shared_cases(case):
    matrix = [[Fraction(value) for value in row] for row in case["matrix"]]
    assert str(determinant_sarrus(matrix)) == case["determinant"]
    for row in range(3):
        assert str(determinant_laplace(matrix, row)) == case["determinant"]
        for column in range(3):
            assert canonical(minor_matrix(matrix, row, column)) == case["minors"][row][column]
            assert str(minor_determinant(matrix, row, column)) == case["minorDeterminants"][row][column]
            assert str(cofactor(matrix, row, column)) == case["cofactors"][row][column]
    assert canonical(adjugate(matrix)) == case["adjugate"]
    if case["inverse"] is None:
        with pytest.raises(SingularMatrixError):
            inverse(matrix)
    else:
        assert canonical(inverse(matrix)) == case["inverse"]
