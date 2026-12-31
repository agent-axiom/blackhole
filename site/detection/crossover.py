"""Scaled lowest Dirichlet energy at fixed gamma. Run after boxes.py."""
import csv
from pathlib import Path

import numpy as np
from scipy.linalg import cholesky_banded, eigvalsh
from scipy.optimize import brentq

from boxes import dense, forms


def curve(gamma):
    """Scalar comparison curve, not used by the eigenvalue solver."""
    if gamma == 0:
        return (np.pi/2)**2
    if gamma == 1:
        return 0.
    if gamma < 1:
        theta = brentq(lambda t: t/np.tan(t) - gamma, 1.e-10, np.pi/2)
        return theta**2
    eta = brentq(lambda t: t/np.tanh(t) - gamma, 1.e-10, gamma+1)
    return -eta**2


def lowest(K, mass):
    """Smallest generalized eigenvalue of K relative to mass."""
    def positive(y):
        try:
            cholesky_banded(K-y*mass, lower=True, check_finite=False)
            return True
        except np.linalg.LinAlgError:
            return False

    lo, hi = -32., 32.
    if not positive(lo) or positive(hi):
        raise ArithmeticError("Enlarge energy bracket")
    for _ in range(53):
        mid = (lo+hi)/2
        if positive(mid):
            lo = mid
        else:
            hi = mid
    return (lo+hi)/2


def verify():
    for direct in (True, False):
        K, B, S = forms(2,6,20,1,4,4,8, original=direct, energy=True)
        for d in (0., .3, .7):
            ref = eigvalsh(dense(K-d*B),dense(S))[0]
            assert abs(lowest(K-d*B,S)-ref) < 1.e-11


def run():
    verify()
    with Path(__file__).with_name("crossover.csv").open("w", newline="") as out:
        writer = csv.writer(out, lineterminator="\n")
        writer.writerow("ell M q a T R density order gamma d scaled_energy limit difference".split())
        for q in (20,3):
            C = 3*(24 + 6*(2+6/q)**2/4)/6
            for T in (6,8,10,12):
                R = 2*(T+np.sinh(T))
                for density, order in ((16,4),(32,4),(32,8)):
                    K, B, S = forms(2,6,q,1,T,density,order,energy=True)
                    for gamma in (0,.5,1,1.5,2,3):
                        d = gamma*C/R
                        y = lowest(K-d*B, S/R**2)
                        limit = curve(gamma)
                        writer.writerow([2,6,q,1,T,f"{R:.12g}",density,order,gamma]+
                                        [f"{x:.12g}" for x in (d,y,limit,y-limit)])


if __name__ == "__main__":
    run()
