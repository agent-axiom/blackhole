"""Count negative Ritz values by congruence, independently of their sizes."""

import csv
from pathlib import Path

import numpy as np
from scipy.linalg import eigvalsh

from spectrum import assemble


def dense(A):
    """Expand a lower symmetric band for the small dense cross-check."""
    H = np.diag(A[0])
    for j in range(1, len(A)):
        sub = np.diag(A[j, :-j], -j)
        H += sub + sub.T
    return H


def blocks(A):
    """Scale the diagonal to one, then unpack into 3-by-3 node blocks."""
    if not np.all(A[0] > 0):
        raise ArithmeticError("Nonpositive diagonal; choose another scaling")
    D = 1 / np.sqrt(A[0])
    H = A.copy()
    for k, row in enumerate(H):
        row[:len(D)-k] *= D[k:] * D[:len(D)-k]
    n = len(D)//3
    diag, link = np.empty((n, 3, 3)), np.empty((n-1, 3, 3))
    for i in range(3):
        for j in range(3):
            diag[:, i, j] = H[abs(i-j), min(i,j)::3]
            link[:, i, j] = H[3+i-j, j::3][:-1]
    return diag, link


def inertia(diag, link, shift):
    """Block LDL^T pivots. The shift applies to the scaled form, not energy."""
    P = diag + shift*np.eye(3)
    for j, L in enumerate(link):
        R = L @ np.linalg.solve(P[j], L.T)
        P[j+1] -= (R + R.T)/2
    ev = np.linalg.eigvalsh(P)
    if not np.isfinite(ev).all() or np.min(np.abs(ev)) < 1.e-10:
        raise ArithmeticError("Unresolved block pivot")
    return int(np.sum(ev < 0))


def count(T, N, order, ell, M, q, c, check_dense=False):
    K, B = assemble(T, N, order, ell, M, q, c)
    diag, link = blocks(K)
    n = inertia(diag, link, -1.e-12)
    m = inertia(diag[::-1], link[::-1].transpose(0, 2, 1), 1.e-12)
    if n != m:
        raise ArithmeticError("Count sensitive to shift or elimination order")
    if check_dense and n != np.sum(eigvalsh(dense(K), dense(B)) < 0):
        raise ArithmeticError("Inertia disagrees with the generalized spectrum")
    return n


def run():
    ell, M, q = 2, 6, 3
    cs = (0, 0.5, 95/144, 0.9, 1)
    for c in cs:
        count(8, 64, 8, ell, M, q, c, check_dense=True)
    with Path(__file__).with_name("count.csv").open("w", newline="") as out:
        writer = csv.writer(out, lineterminator="\n")
        writer.writerow(("ell", "M", "q", "c", "T", "N", "quadrature_order",
                         "negative_count"))
        for T in (8, 16, 24, 32, 40, 48):
            for density, order in ((16, 4), (32, 4), (64, 8)):
                N = 2*T*density
                for c in cs:
                    n = count(T, N, order, ell, M, q, c)
                    writer.writerow((ell, M, q, c, T, N, order, n))


if __name__ == "__main__":
    run()
