# When a finite interval hides a negative mode

**Research draft · 31 December 2026 · Dmitry Kosarevsky.** [Interactive experiment](https://blackhole.kosarevsky.dev/detection/) · [Phase map on the line](https://blackhole.kosarevsky.dev/stability/)

These calculations concern a symmetric three-channel differential operator. The numerical walls truncate an extended coordinate. Their separation is not a physical throat length. Changing one coefficient is a diagnostic deformation, not a physical construction. The mathematics and code are open for review.

## Reproduce the plots

Download [the archive](https://blackhole.kosarevsky.dev/detection/experiment.zip), extract it and run, in order, with Python 3.12:

~~~sh
python -m pip install -r requirements.txt
python boxes.py
python crossover.py
python sweep.py
python figure.py
~~~

The last command rebuilds a vector figure. To check **only** the two rational inequalities, after installing the dependencies, run:

~~~sh
python -c "from sweep import certificate; certificate()"
~~~

Do not disable assertions. Use a copy: the scripts overwrite their corresponding outputs. See BOXES.md for conditioning, convergence checks and the raw-field cross-check. CONTEXT.md discusses scalar precedents. The checksums refer to the distributed files; rounding can differ across platforms.

| Data | Runs | What varies |
| --- | ---: | --- |
| sweep.csv | 195 | Half-width at fixed diagonal deficit; the first interactive plot |
| crossing.csv | 5 | Formulation, mesh and quadrature for one crossing |
| boxes.csv | 96 | First critical deficit at fixed width |
| crossover.csv | 144 | Deficit scaled inversely with width; the second plot uses the 48 rows of order 8 |

## Setup

Start from [Sadhukhan, Eqs. (7.17)–(7.19), (7.25), §9.2](https://arxiv.org/html/2610.09847v2), at fixed extremal geometry and unit radius. The known neutral solution is a starting point. Multiply both added off-diagonal entries by $a$ and the added diagonal entry by $b$. Both $(1,1)$ (retained) and $(0,0)$ (omitted together) lie at zero deficit. Our positive-deficit example changes the equation.

For $\ell\ge2$, $M,q>0$, set $L=\ell(\ell+1)$, $\mu=\sqrt{L-2}$, $d=(a^2-b)LM/q^2$, $f=(1-1/r)^2$ and $h=f/r^4$. Take $r>1$ and $x=r+2\log(r-1)-1/(r-1)$. Put zero boundary conditions at $x=1\pm R$. Equivalently, $r_\pm=1+e^{\pm T}$ and $R=2(T+\sinh T)$. Set

$$
y=(ru_1,u_2,u_3)^t,\quad w=(\mu,-2,a\sqrt{LM}/q)^t,\quad v=(0,\sqrt L,\sqrt M)^t.
$$

With primes in $x$, the transformed form and the attractive weight are

$$
F=\int\left[r^{-2}|y_1'|^2+|y_2'|^2+|y_3'|^2+h\left(|w^t y|^2+r^2|v^t y|^2\right)\right]dx,
\qquad B=\int h|y_3|^2dx.
$$

The lowest energy minimizes $(F-dB)/\int|u|^2 dx$. The first critical deficit is $d_R=\min_{B=1}F$. Coercivity on a finite interval and compactness give attainment. Zero extension and uniqueness for the second-order system make $d_R$ strictly decreasing: equality would give an eigenfunction vanishing on a nonempty interval. Its limits at zero and infinity are infinity (Poincaré) and zero (the tent below). Thus a negative lowest energy is equivalent to $d>d_R$.

## A sign check independent of the mesh

Let $m=\sqrt{M/L}$, $k=(2+aL/q)m/\mu$, $n=(-k,-m,1)^t$, $C=6(1+m^2)+3k^2$ and $G=ww^t+vv^t+\operatorname{diag}(3,6,6)/R$. Then

$$
\frac1{(G^{-1})_{33}}\le d_R\le
\frac{C-6k^2T/R}{R(1-3K/R)^2},
\qquad K=T+\frac23[1-\log 2-e^{-T}+\log(1+e^{-T})].
$$

For the lower bound, a function vanishing at both walls has squared magnitude at most $R/2$ times its derivative energy. Since $\int_{\mathbb R}h\,dx=1/3$, the corresponding weighted mass costs at most $R/6$ times that energy. For the first field use Cauchy–Schwarz from the left with weight $r^{-2}$. Interchange the integrals and use $\int_x^\infty h\,dx=1/(3r^3)$ to obtain the constant $\int_{r_-}^{r_+}r/(r-1)^2\,dr/3=R/3$. Now minimize the matrix form of $G$ at third component one.

For the upper bound try $y=n(1-|x-1|/R)_+$. Both algebraic penalties vanish. The weighted derivative uses $\int_{I_R}r^{-2}dx=R-2T$. Direct integration gives $K=\int_{\mathbb R} h\min(|x-1|,R)\,dx$, so Cauchy–Schwarz gives $B\ge(1-3K/R)^2/3$.

At $(\ell,M,q,a,b)=(2,6,20,1,0.99)$, $d=0.0009$. At $R=17800$ use $9<T<9.79$ and $K<10$. The script checks, using rational arithmetic,

$$
d_{17740}\ge\frac{100508282499}{111672418588100}>\frac9{10000}>
\frac{56830017}{63154580000}>d_{17800}.
$$

Thus the **continuum crossing lies strictly between 17,740 and 17,800**. The estimate 17,783.41 comes from a different calculation, not extra certified digits.

## Two scales

The draft derives $d_R=C/R+D\log(R)/R^2+O(R^{-2})$, $D=36(1+m^2)+12k^2$. The upper coefficient is visible by expanding the tent bound. For the matching lower coefficient, resolve each field into its central trace times a minimum-energy profile and a zero-trace remainder. On the first channel use a constant extension to the right for the trace profile. The derivative energies split, and Cauchy–Schwarz bounds the off-diagonal mass term by $O(\sqrt R)$ in energy-normalized variables. The scalar mass bounds become $R/6-\log R+O(1)$ and $R/3-(4/3)\log R+O(1)$ for the ordinary and weighted derivatives. Inserting their reciprocals in the matrix minimization gives the stated $D$. For $q=20$ in this example the largest archived box gives $R(Rd_R-C)/\log R\approx73.82$ versus $D=87.87$. The sweep alone cannot measure that coefficient reliably.

For $\gamma=Rd/C$ fixed and nonnegative the limiting scaled energy is the lowest Robin–Dirichlet energy on $[0,1]$ with $P'(0)=-\gamma P(0)$ and $P(1)=0$. This gives the two branches in BOXES.md. The upper test is $nP(|x-1|/R)$. In the lower estimate, bounded rescaled energy forces the traces into the span of $n$. On the right of channel one, the weight $r^{-2}$ vanishes in the limit; any remaining mass after subtracting the trace costs at least $\pi^2/4$ per unit, by integrating the Dirichlet–Neumann inequality over the weight's superlevel intervals. The other five halves obey the scalar Robin inequality. The comparison curve has scalar precedents; the application to these unequal weights requires this extra argument.

This outline and the interactive plots accompany a draft awaiting independent review. ChatGPT (OpenAI) assisted with derivations, literature search, implementation, checks and writing.
