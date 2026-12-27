"""Direct P1 Rayleigh--Ritz check of the finite-q diagonal threshold."""

import csv
from pathlib import Path

import numpy as np
from numpy.polynomial.legendre import leggauss
from scipy.linalg import cholesky_banded


def potential(t, ell, M, q, c):
    """Symmetric matrix in x, evaluated at r=1+exp(t); no square completion."""
    L = ell * (ell + 1)
    mu, s = np.sqrt(L - 2), np.sqrt(L * M)
    z = np.exp(t)
    y = 1 / (1 + z)
    f = (z * y) ** 2
    V = np.empty(t.shape + (3, 3))
    V[..., 0, 0] = L - 6*y + 4*y**2
    V[..., 1, 1] = L + 4*y**2
    V[..., 2, 2] = M + c*L*M*y**2/q**2
    V[..., 0, 1] = V[..., 1, 0] = -2*mu*y
    V[..., 0, 2] = V[..., 2, 0] = mu*s*y/q
    V[..., 1, 2] = V[..., 2, 1] = s*(1 - 2*y**2/q)
    return (f*y**2)[..., None, None] * V


def x(t):
    return 1 + 2*(t + np.sinh(t))


def bands(diag, link):
    """Pack interior-node blocks in SciPy lower-band order, Dirichlet ends."""
    n = len(diag) - 2
    A = np.zeros((6, 3*n))
    for i in range(3):
        for j in range(3):
            if i >= j:
                A[i-j, j::3] = diag[1:-1, i, j]
            A[3+i-j, j:3*(n-1):3] = link[1:-1, i, j]
    return A


def assemble(T, N, order, ell, M, q, c):
    """N intervals uniform in t; shape functions linear in x, not in t."""
    nodes = np.linspace(-T, T, N+1)
    h = np.diff(x(nodes))
    p, w = leggauss(order)
    t = nodes[:-1, None] + (p+1)*(T/N)
    right = (x(t) - x(nodes[:-1, None])) / h[:, None]
    left = 1 - right
    weights = (T/N)*w*(2 + 2*np.cosh(t))
    V = potential(t, ell, M, q, c)

    def integrate(phi):
        return np.einsum("ij,ijab->iab", weights*phi, V)

    I = np.eye(3)
    slope = I / h[:, None, None]
    mass = h[:, None, None]*I/6
    K = np.zeros((N+1, 3, 3))
    B = np.zeros_like(K)
    K[:-1] += slope + integrate(left**2)
    K[1:] += slope + integrate(right**2)
    B[:-1] += 2*mass
    B[1:] += 2*mass
    return bands(K, integrate(left*right) - slope), bands(B, mass)


def lowest(K, B):
    """K-lambda B is positive definite precisely below its lowest Ritz value."""
    def positive(lam):
        try:
            cholesky_banded(K - lam*B, lower=True, check_finite=False)
            return True
        except np.linalg.LinAlgError:
            return False

    lo, hi = -1., 1.
    if not positive(lo) or positive(hi):
        raise ValueError("Lowest Ritz value outside the starting bracket")
    for _ in range(55):
        mid = (lo + hi)/2
        if positive(mid):
            lo = mid
        else:
            hi = mid
    return (lo + hi)/2


def run():
    ell, M, q = 2, 6, 20
    with Path(__file__).with_name("spectrum.csv").open("w", newline="") as out:
        writer = csv.writer(out, lineterminator="\n")
        writer.writerow(("ell", "M", "q", "c", "T", "half_width_x", "N",
                         "quadrature_order", "lambda_min"))
        for T in (8, 9, 10, 11):
            for density, order in ((32, 4), (64, 4), (128, 4), (128, 8)):
                N = 2*T*density
                for c in (0, 0.5, 0.9, 0.99, 1, 1.1):
                    lam = lowest(*assemble(T, N, order, ell, M, q, c))
                    writer.writerow((ell, M, q, c, T, f"{x(T)-1:.9f}", N,
                                     order, f"{lam:.10e}"))


if __name__ == "__main__":
    run()
