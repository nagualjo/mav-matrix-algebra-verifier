"""Print shared canonical cases using an independent permutation-based oracle."""

from fractions import Fraction
from itertools import permutations
import json
from math import prod
import sys
from typing import TypeAlias

RationalMatrix: TypeAlias = list[list[Fraction]]


def determinant(matrix: RationalMatrix) -> Fraction:
    size = len(matrix)
    result = Fraction(0)
    for permutation in permutations(range(size)):
        inversions = sum(
            permutation[i] > permutation[j]
            for i in range(size)
            for j in range(i + 1, size)
        )
        term = prod((matrix[i][permutation[i]] for i in range(size)), start=Fraction(1))
        result += term if inversions % 2 == 0 else -term
    return result


def strings(matrix: RationalMatrix) -> list[list[str]]:
    return [[str(value) for value in row] for row in matrix]


def build_cases() -> list[dict[str, object]]:
    inputs = [
        ("positive-nonsymmetric", [["1", "2", "0"], ["0", "1", "1"], ["2", "0", "1"]]),
        ("negative-swap", [["0", "1", "1"], ["1", "2", "0"], ["2", "0", "1"]]),
        ("rational", [["-2/3", "1/2", "4"], ["3/5", "-7/4", "0"], ["1/6", "2", "5/3"]]),
        ("singular-rank-two", [["1", "2", "3"], ["2", "4", "6"], ["0", "1", "1"]]),
        ("zero", [["0", "0", "0"], ["0", "0", "0"], ["0", "0", "0"]]),
        ("large-integers", [["9007199254740993", "1", "0"], ["0", "-2", "3"], ["4", "0", "5"]]),
    ]
    cases: list[dict[str, object]] = []
    for name, source in inputs:
        matrix = [[Fraction(value) for value in row] for row in source]
        det = determinant(matrix)
        minors = [
            [[[
                matrix[i][j] for j in range(3) if j != column
            ] for i in range(3) if i != row] for column in range(3)]
            for row in range(3)
        ]
        minor_dets = [[determinant(value) for value in row] for row in minors]
        cofactors = [
            [minor_dets[i][j] if (i + j) % 2 == 0 else -minor_dets[i][j] for j in range(3)]
            for i in range(3)
        ]
        adj = [[cofactors[j][i] for j in range(3)] for i in range(3)]
        inv = [[value / det for value in row] for row in adj] if det else None
        cases.append({
            "name": name,
            "matrix": strings(matrix),
            "determinant": str(det),
            "minors": [[strings(value) for value in row] for row in minors],
            "minorDeterminants": strings(minor_dets),
            "cofactors": strings(cofactors),
            "adjugate": strings(adj),
            "inverse": strings(inv) if inv is not None else None,
        })
    return cases


if __name__ == "__main__":
    json.dump(build_cases(), sys.stdout, indent=2, ensure_ascii=True)
    sys.stdout.write("\n")
