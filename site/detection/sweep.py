"""Generate the live experiment and check the analytic enclosure independently."""
from fractions import Fraction as F
from pathlib import Path
import math
import csv
import numpy as np
from scipy.optimize import brentq
from boxes import forms
from crossover import lowest, curve

C, D, d = 15.9675, 87.87, .0009

def certificate():
    # Schur complement of K at 17740; top block [[A,B],[B,G]].
    R = 17740
    A, B, G = 4+F(3,R), -4, 10+F(6,R)
    p, q, h = F(3,5), F(27,5), 6+F(9,100)+F(6,R)
    lo = h - (G*p*p - 2*B*p*q + A*q*q)/(A*G-B*B)
    # e^9 < 17782 and e^9.79 > 17800, via rational Taylor enclosures.
    def bounds(x):
        terms = [x**k / math.factorial(k) for k in range(41)]
        return sum(terms), sum(terms)+terms[-1]*x/(41-x)
    assert bounds(F(9))[1] < 17782 and bounds(F(979,100))[0] > 17800
    assert bounds(F(69,100))[1] < 2
    R = 17800
    hi = (F("15.9675")-6*F("1.3225")*9/R)/R/(1-F(30,R))**2
    assert lo > F("0.0009") > hi
    print("Lower bound at 17740:", lo, "; upper bound at 17800:", hi)


def run():
    certificate()
    # Wider spacing away from the zero, one-unit spacing around it.
    radii = sorted({round(x) for x in np.geomspace(3000,60000,112)}
                   | set(range(17730,17811)) | {8121,22046,17741,17742,17740,17800})
    with Path(__file__).with_name("sweep.csv").open("w",newline="") as out:
        writer=csv.writer(out,lineterminator="\n")
        writer.writerow(["R","T","lowest","scaled","limit_curve"])
        for R in radii:
            T=brentq(lambda t:2*(t+np.sinh(t))-R,0,14)
            K,B,S=forms(2,6,20,1,T,32,8,energy=True)
            y=lowest(K-d*B,S/R**2)
            assert (R <= 17783 and y>0) or (R >= 17784 and y<0)
            writer.writerow([R]+[f"{a:.12g}" for a in (T,y/R**2,y,curve(R*d/C))])
    print("Saved",len(radii),"samples.")


if __name__=="__main__":
    run()
