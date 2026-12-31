"""First diagonal deficit on a Dirichlet box. Python 3 + NumPy + SciPy.

Run python boxes.py to regenerate boxes.csv (double precision).
The solver uses neither the resonance nor the limiting constant as input.
"""
import csv
from pathlib import Path

import numpy as np
from numpy.polynomial.legendre import leggauss
from scipy.linalg import cholesky_banded, eigvalsh
from scipy.special import expit


def forms(ell, M, q, a, T, density, order, original=False, energy=False, n=None):
    """Assemble K and B for K-dB, in lower symmetric band storage.

    The default coordinates are y=(r u1, u2, u3). For comparison, original=True
    uses the original symmetric potential and P2 functions for u itself.
    """
    L = ell * (ell+1)
    mu, s = np.sqrt(L-2), np.sqrt(L*M)
    if n is None:
        n = round(2*T*density)
    h = 2*T/n
    # Each element has left, midpoint and right nodes; three fields per node.
    size = 3*(2*n+1)
    K, B = np.zeros((2, 9, size))
    if energy:
        S = np.zeros_like(K)
        kinetic_mass = np.zeros((n, 3, 3, 3))
    w = np.array([mu, -2, a*s/q])
    v = np.array([0, np.sqrt(L), np.sqrt(M)])
    ww, vv = np.outer(w, w), np.outer(v, v)
    points, weights = leggauss(order)
    local = np.zeros((n, 3, 3, 3, 3))
    mass = np.zeros((n, 3, 3))
    for xi, weight in zip(points, weights):
        z = -T + h*(np.arange(n) + (1+xi)/2)
        p = expit(z)  # 1/r
        k = expit(-z)*p  # |dz/dx|
        rho = k*p**2
        if original:
            # V/k at b=a^2, derived directly from the matrix potential.
            V = np.empty((n, 3, 3))
            V[:,0,0] = L - 6*p + 4*p**2
            V[:,1,1] = L + 4*p**2
            V[:,2,2] = M + a*a*L*M*p**2/q**2
            V[:,0,1] = V[:,1,0] = -2*mu*p
            V[:,0,2] = V[:,2,0] = a*mu*s*p/q
            V[:,1,2] = V[:,2,1] = s*(1-2*a*p**2/q)
            potential = k[:,None,None]*V
            grad = k[:,None,None]*np.eye(3)
        else:
            potential = rho[:,None,None]*ww + k[:,None,None]*vv
            grad = k[:,None,None]*np.eye(3)
            grad[:,0,0] = rho
        phi = np.array([xi*(xi-1)/2, 1-xi*xi, xi*(xi+1)/2])
        derivative = np.array([2*xi-1, -4*xi, 2*xi+1])/h
        P = np.outer(phi, phi)*(h*weight/2)
        G = np.outer(derivative, derivative)*(h*weight/2)
        local += np.einsum("ab,nij->naibj", G, grad)
        local += np.einsum("ab,nij->naibj", P, potential)
        mass += rho[:,None,None]*P
        if energy:
            measure = np.repeat((1/k)[:,None], 3, axis=1)
            if not original:
                measure[:,0] *= p*p
            kinetic_mass += np.einsum("ab,ni->nabi", P, measure)
    local = local.reshape(n,9,9)
    for i in range(9):
        for j in range(i+1):
            K[i-j, j:j+6*n:6] += local[:,i,j]
            if i%3 == j%3 == 2:
                B[i-j, j:j+6*n:6] += mass[:,i//3,j//3]
            if energy and i%3 == j%3:
                S[i-j, j:j+6*n:6] += kinetic_mass[:,i//3,j//3,i%3]
    # Dirichlet deletion, then a common diagonal congruence, not a spectral shift.
    matrices = [K[:,3:-3], B[:,3:-3]]
    if energy:
        matrices.append(S[:,3:-3])
    scale = 1/np.sqrt(matrices[0][0])
    for row in matrices:
        for d in range(9):
            row[d,:len(scale)-d] *= scale[d:]*scale[:len(scale)-d]
            row[d,len(scale)-d:] = 0
    return tuple(matrices)


def threshold(K, B):
    """B is singular. Detect the first loss of positive definiteness instead."""
    def positive(d):
        try:
            cholesky_banded(K-d*B, lower=True, check_finite=False)
            return True
        except np.linalg.LinAlgError:
            return False

    if not positive(0):
        raise ArithmeticError("Zero-deficit form is not resolved")
    lo, hi = 0., 1.
    while positive(hi):
        hi *= 2
        if hi > 1e12:
            raise ArithmeticError("No crossing found")
    for _ in range(53):
        mid = (lo+hi)/2
        if positive(mid):
            lo = mid
        else:
            hi = mid
    return (lo+hi)/2


def dense(A):
    out = np.diag(A[0])
    for d in range(1,len(A)):
        off = np.diag(A[d,:-d], -d)
        out += off + off.T
    return out


def verify(cases):
    for case in cases:
        K, B = forms(*case, 4, 4, 8)
        reference = 1/eigvalsh(dense(B), dense(K))[-1]
        assert abs(threshold(K,B)/reference-1) < 1.e-9
        for T in (6,10):
            ordinary = threshold(*forms(*case, T, 64, 8, original=True))
            transformed = threshold(*forms(*case, T, 64, 8))
            discrepancy = abs(ordinary/transformed-1)
            print(case, "T =", T, "direct vs transformed:", f"{discrepancy:.3g}")
            assert discrepancy < 1.e-5


def crossing():
    """Keep element count fixed during each search. Density labels refer to T=10."""
    with Path(__file__).with_name("crossing.csv").open("w", newline="") as out:
        writer = csv.writer(out, lineterminator="\n")
        writer.writerow("ell M q a b d N order coordinates T R".split())
        for density, order, direct in ((8,4,0),(16,4,0),(32,4,0),(32,8,0),(64,8,1)):
            N = 20*density
            def positive(T):
                K,B = forms(2,6,20,1,T,density,order,original=direct,n=N)
                try:
                    cholesky_banded(K-0.0009*B, lower=True)
                    return True
                except np.linalg.LinAlgError:
                    return False
            lo,hi = 9.,10.
            if not positive(lo) or positive(hi):
                raise ArithmeticError("Crossing outside bracket")
            for _ in range(32):
                mid = (lo+hi)/2
                if positive(mid):
                    lo = mid
                else:
                    hi = mid
            T = (lo+hi)/2
            R = 2*(T+np.sinh(T))
            writer.writerow([2,6,20,1,0.99,0.0009,N,order,"u" if direct else "y",
                             f"{T:.11g}",f"{R:.11g}"])


def run():
    cases = [(2,6,20,1), (2,6,3,1), (3,2,30,0.5)]
    verify(cases)
    crossing()
    with Path(__file__).with_name("boxes.csv").open("w", newline="") as out:
        writer = csv.writer(out, lineterminator="\n")
        writer.writerow("ell M q a T R density order d_crit b_crit R_d_crit limit ratio".split())
        for ell,M,q,a in cases:
            L = ell*(ell+1)
            limit = 3*(2*(L+M)+M*(2+a*L/q)**2/(L-2))/L
            for T in (4,6,8,9,10,11,12,14):
                R = 2*(T+np.sinh(T))
                for density,order in ((8,4),(16,4),(32,4),(32,8)):
                    d = threshold(*forms(ell,M,q,a,T,density,order))
                    b = a*a-d*q*q/(L*M)
                    writer.writerow([ell,M,q,a,T,f"{R:.12g}",density,order]+
                                    [f"{x:.12g}" for x in (d,b,R*d,limit,R*d/limit)])


if __name__ == "__main__":
    run()
