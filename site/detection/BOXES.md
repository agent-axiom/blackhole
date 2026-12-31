# Finite boxes: how long before a negative mode is visible?

## Reproduce the archived data

Run in this directory with Python 3.12, NumPy 2.3.5 and SciPy 1.17.0
(the versions used for the reference run). No network or GPU is required.
Use a copy if you want to keep the archived CSVs: each command rewrites
its own files. Do not pass Python's `-O` flag, which disables assertions.

```sh
python boxes.py
python crossover.py
```

The first command produces **boxes.csv** (96 threshold solves) and
**crossing.csv** (five estimates of the same crossing). The second produces
**crossover.csv** (144 lowest-energy solves). Extra digits in the CSVs
permit comparisons, not claims of certified precision.

## Three different experiments

1. **Fix the box, vary the diagonal deficit.** Write
   $L=\ell(\ell+1)$, $d=(a^2-b)LM/q^2$ and let $d_R$ be the first deficit at
   which the lowest Dirichlet eigenvalue vanishes in $|x-1|<R$.
   The lowest energy is negative for $d>d_R$, i.e. for $b<b_R$ with
   $b_R=a^2-q^2d_R/(LM)$. In **boxes.csv**, `d_crit` and `b_crit` are the
   numerical thresholds. `R_d_crit` is compared with the asymptotic constant
   $C=3[2(L+M)+M(2+aL/q)^2/(L-2)]/L$ (`limit`), and `ratio` is $Rd_R/C$.
   This constant does not enter the solve. The runs use
   $(\ell,M,q,a)=(2,6,20,1),(2,6,3,1),(3,2,30,1/2)$.

2. **Fix the deficit, vary the box.** In **crossing.csv** the choice
   $(\ell,M,q,a,b)=(2,6,20,1,0.99)$ gives $d=0.0009$.
   For each fixed element count $N$ we bisect in $T\in[9,10]$ for 32 steps,
   using the sign of the Dirichlet form. The half-width is $R=2(T+\sinh T)$.
   The numerical crossing is near **17,783.41**, compared with the leading
   estimate $C/d=17,741.67$. These are dimensionless half-widths in
   the extended coordinate $x$, not physical throat lengths.

3. **Vary the deficit and box together.** Set $d=\gamma C/R$ for fixed
   $\gamma=0,1/2,1,3/2,2,3$ and $(\ell,M,a)=(2,6,1)$ at $q=20,3$.
   In **crossover.csv** the numerical value `scaled_energy` is
   $R^2\lambda_1$, using the **physical coordinate measure** $dx$ for
   this operator. Its `limit` column is the scalar comparison curve
   $\theta^2$ where $\theta\cot\theta=\gamma$ on $(0,\pi/2]$ for
   $0\le\gamma<1$, zero at $\gamma=1$, and $-\eta^2$ where
   $\eta\coth\eta=\gamma$ on $(0,\infty)$ for $\gamma>1$.
   The curve is evaluated after solving and is never used to bracket
   an eigenvalue. `difference` is numerical minus limiting energy.
   The deficit used here varies with the box. This is not a trace for
   one fixed operator. At $\gamma=1$ the limiting energy is zero; the
   finite-box energy need not vanish there.

## Direct assembly and cross-checks

We use the symmetrized extremal operator based on
[Sadhukhan v2, Eqs. (7.17)–(7.19), (7.25)](https://arxiv.org/html/2610.09847v2)
with diagnostic multipliers $a,b$. Change coordinate to $z=-\log(r-1)$
on $[-T,T]$ and set $p=1/r$, $k=p(1-p)=|dz/dx|$, $\rho=kp^2$.
The trial field is $y=(r u_1,u_2,u_3)$. Set
$w=(\sqrt{L-2},-2,a\sqrt{LM}/q)$, $v=(0,\sqrt L,\sqrt M)$.
With derivatives in $z$, assemble three forms

$$
\begin{aligned}
K[y]&=\int\rho(|y'_1|^2+|w\cdot y|^2)
             +k(|y'_2|^2+|y'_3|^2+|v\cdot y|^2)\,dz,\\
B[y]&=\int\rho|y_3|^2\,dz,\\
S[y]&=\int (p^2|y_1|^2+|y_2|^2+|y_3|^2)/k\,dz.
\end{aligned}
$$

The coefficient transformation is a congruence, not a unitary map:
$S$ is essential for energy estimates but not for detecting a sign.
Use continuous piecewise quadratics on a uniform grid in $z$ with both
endpoints removed. The three fields share each node. A common positive
diagonal scaling normalizes the diagonal of $K$ to one. Banded Cholesky
detects loss of positive definiteness of $K-dB$ or $K-dB-y S/R^2$
(here $y$ denotes a scalar trial energy). This avoids inverting singular
$B$. Each threshold/energy search uses 53 bisection steps. This iteration
count does not imply 53 reliable bits in the result.

- `density` is elements per unit $z$, i.e. $N=2T\,\mathrm{density}$.
  `order` is Gauss–Legendre nodes per element. Filter on `order=8`
  for the finest archived data in boxes.csv and crossover.csv.
- In **boxes.csv**, at fixed order four the relative changes for density
  8 to 16 and 16 to 32 are each below $3.3\times10^{-7}$. At density 32
  the order-four to order-eight changes are below $4.2\times10^{-7}$
  relative to the finer $d_R$. Rounding and conditioning matter at
  large $T$; differencing subleading asymptotic terms amplifies this error.
- The default and direct original-field discretizations use different trial
  spaces. The latter uses the entries of the original symmetric potential,
  not its completed squares. At density 64, order eight, $T=6,10$ the six
  relative discrepancies in $d_R$ are below $7\times10^{-9}$.
  The original-field crossing ($N=1280$) and transformed crossing ($N=640$),
  both order eight, differ by less than $0.001$ in $R$.
- In **crossover.csv**, density 16 to 32 at order four and order four to
  eight at density 32 change scaled energies by less than $3\times10^{-7}$
  in absolute value. At order eight the maximum absolute differences from
  the comparison curve at $T=6,8,10,12$ are respectively
  1.62814, 0.40327, 0.08005 and 0.01425. These are sample maxima over
  two parameter settings and six values of $\gamma$, not uniform bounds.
- Small dense generalized eigensolves separately check the threshold
  and energy search algorithms. The solver does not certify continuum
  errors. A positive energy on one interval cannot exclude negative
  spectrum on the full line. These checks use a fixed extremal background;
  $q=3$ deliberately probes parameters outside the large-flux regime.
