# How a finite box can hide a negative mode

Run `python spectrum.py` from this directory. The script regenerates
[`spectrum.csv`](spectrum.csv) next to itself. It uses NumPy and SciPy only
(reference run: Python 3.12.16, NumPy 2.3.5, SciPy 1.17.0, double precision).
The output contains 96 lowest Ritz values. The extra digits in the file allow
comparisons between runs; they are not estimates of accuracy.

## What changes

Set $\ell=2$, $M=6$, $q=20$. These dimensionless parameters illustrate the
reduced operator, not a calibrated wormhole. Hold both off-diagonal
$1/q$ couplings fixed. Multiply **only** the added third diagonal term
$LMf/(q^2r^4)$ by $c$. The routine `potential` assembles the symmetric
entries directly without using the square completion or a known zero mode.

## What is measured

Use $t=\log(r-1)$, so $x(t)=1+2(t+\sinh t)$. The $N$ intervals are uniform
in $t\in[-T,T]$, with $N=2Td$ for $d=32,64,128$. The Dirichlet boundary
points in $x$ are $1\pm R$ with $R=2(T+\sinh T)$, recorded as
`half_width_x`. At fixed $d$, expanding the box preserves the interior grid.

The three component functions are continuous and piecewise linear **in
$x$**. For an element of length $h$ in $x$, the scalar kinetic and consistent
mass matrices have diagonals $1/h$ and $h/3$ and off-diagonals $-1/h$ and
$h/6$, respectively. For each potential block we integrate the two basis
factors times the matrix $V$ and Jacobian $2+2\cosh t$ with four Gauss–Legendre
points in $t$; for $d=128$ we also repeat with eight. Removing the endpoint
degrees of freedom gives $3(N-1)$ unknowns. With three consecutive variables
per interior node, both matrices have half-bandwidth five.

For stiffness plus potential $K$ and positive definite mass matrix $B$,
$K-\lambda B$ is positive definite exactly when $\lambda$ lies below
the lowest generalized eigenvalue. The script checks the starting bracket
$[-1,1]$, then bisects 55 times using banded Cholesky. This targets the lowest
mode even if it is not the one closest to zero. Neither the floating-point
factorization nor quadrature gives a certified bound.

## Comparison

Lowest Ritz value at $d=128$, eight quadrature points per element:

| $c$ | $T=8$ | $T=9$ | $T=10$ | $T=11$ |
|---:|---:|---:|---:|---:|
| 0 | −2.701e−5 | −2.701e−5 | −2.701e−5 | −2.701e−5 |
| 0.5 | −7.197e−6 | −7.197e−6 | −7.197e−6 | −7.197e−6 |
| 0.9 | −2.537e−7 | −3.087e−7 | −3.088e−7 | −3.088e−7 |
| 0.99 | +2.365e−7 | +2.223e−8 | −1.550e−9 | −3.146e−9 |
| 1 | +2.753e−7 | +3.745e−8 | +5.081e−9 | +6.887e−10 |
| 1.1 | +5.525e−7 | +1.048e−7 | +1.751e−8 | +2.603e−9 |

Every $(T,c)$ pair retained its sign across all four mesh/quadrature
settings. At fixed $T,c$, the relative change from $d=64$ to $128$ at
order four was below 0.71% (relative to $d=64$), and the absolute change
from order four to eight on the finest mesh was below $2\times10^{-16}$
in the saved data. These comparisons measure sensitivity to the specified
discretizations, not the difference from the full-line spectrum.

At $c=0.99$, a well resolved small box still misses a negative mode.
Increasing $T$ from 9 to 10 reverses the sign while preserving the interior
grid. Even at $T=11$ the magnitude for this case remains sensitive to box
size. Positive Dirichlet values at $c\geq1$ do not show a gap above zero
on the line. The sign classification on the whole line rests on the
analytic argument.

## Counting negative directions on expanding intervals

Run `python count.py` in the same directory to regenerate
[`count.csv`](count.csv). This second experiment fixes $\ell=2$, $M=6$,
$q=3$ and the off-diagonal multiplier $a=1$. Here the CSV column $c$ is
the diagonal multiplier $b$. The small $q$ makes the change in the
number of modes visible; it is a mathematical example outside a large-flux
approximation. The strength of the attractive term is $4(1-b)$, with
critical strength $49/36$, giving $b_*=95/144$.

For a positive definite mass matrix, the number of negative generalized
Ritz values is the negative index of $K$. Thus no small energy scale has
to be selected. The code uses the same direct assembly as `spectrum.py`.
At the inner end it evaluates $f$ as $(e^t/(1+e^t))^2$ without subtracting
nearly equal numbers. To avoid comparing entries of very different
magnitudes across the box, it forms $H=DKD$ with $D_{ii}=K_{ii}^{-1/2}$,
which preserves the negative index. For each successive node, eliminate
the preceding $3\times3$ pivot $P$ from the next diagonal block $A$ via
$A\mapsto A-LP^{-1}L^\mathsf{T}$, where $L$ is the intervening lower
block. Sum the negative eigenvalue counts of all pivots.

As a sensitivity check, the script requires equal counts for
$H-10^{-12}I$ in forward order and $H+10^{-12}I$ in reverse order. These
are shifts of the **scaled form**, not of the energy. At $b=1$ the
scaled matrix is close to singular on the finest meshes: a larger shift
of $10^{-10}$ can change the count (e.g. $T=16$, $N=2048$). The check
is not a rigorous floating-point enclosure. The script also compares
with a dense generalized eigensolve on a small grid ($T=8$, $N=64$,
order eight) at each of the five coefficients.

The following counts agreed for all three choices of (intervals per
unit $t$, quadrature order): (16, 4), (32, 4), (64, 8).

| $T$ | $b=0$ | $b=1/2$ | $b=95/144$ | $b=0.9$ | $b=1$ |
|---:|---:|---:|---:|---:|---:|
| 8  | 2  | 1 | 1 | 1 | 0 |
| 16 | 4  | 2 | 1 | 1 | 0 |
| 24 | 6  | 3 | 1 | 1 | 0 |
| 32 | 8  | 4 | 1 | 1 | 0 |
| 40 | 10 | 5 | 1 | 1 | 0 |
| 48 | 12 | 6 | 1 | 1 | 0 |

These are negative directions resolved in finite Dirichlet spaces, not
counts on the line. Neither growth in six boxes nor an unchanged finite
count proves the infinite-volume classification. The regular increments
in this sample should not be extrapolated as an exact counting law.
