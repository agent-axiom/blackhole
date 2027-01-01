# Can screening produce the designed profile?

**Scope.** One extended extremal mouth, in the fixed symmetric master-field coordinates of the project. Two different questions have different answers: the designed potential is inaccessible by the algebraic substitutions below, but an exactly equivalent passive wave equation can be written using a spatially varying weight. Neither statement supplies a source in gravity.

## 1. Which coefficients can change?

Use $r>1$, $dr/dx=f=(1-1/r)^2$, $L=\ell(\ell+1)$, $\ell\ge2$, $\mu=\sqrt{L-2}$, $W=\operatorname{diag}(f/r,0,0)$ and $Q=\partial_x+W$. For constant screening $m=m_S^2>0$ and $\beta=1/q$ the fixed-background mouth matrix, including the complete displayed finite-flux correction, can be written as

$$
H_{m,\beta}=Q^\dagger Q+B_{m,\beta},\qquad
B_{m,\beta}=\frac{f}{r^2}(uu^T+vv^T),
$$

$$
u=(\mu,-2/r,\sqrt{Lm}\,\beta/r)^T,\qquad
v=(0,\sqrt L,\sqrt m)^T .
$$

Expanding the squares gives [Sadhukhan, v2, Eqs. (7.17)–(7.19), (7.25)](https://arxiv.org/pdf/2610.09847v2#page=28) at unit extremal radius and gravitational length. The $\beta^2$ term is retained. The numerical experiment uses $m=M=100$, $\ell=2$ and omits that correction as a whole ($\beta=0$). This is a choice of reduced operator, not a microscopic limit taken at fixed couplings.

For a deliberately permissive **algebraic test**, allow arbitrary bounded continuous functions $m(x)>0$, $\beta(x)\ge0$, constant on each tail, in these two vectors. Keep $Q$, the geometry and the field coordinates fixed. Actual magnetic flux is not an independent function of position in this calculation. Applying a position-dependent symmetrizing transformation to a different set of field equations would produce additional derivative terms; that is outside the test.

## 2. Two obstructions

**Resonance rigidity.** A nonzero bounded zero-energy solution in this test exists if and only if both coefficients are constant.

Indeed, let $U$ solve $H_{m,\beta}U=0$ and let $\chi_R(x)=\chi(x/R)$ be a smooth compact cutoff equal to one near zero. Integration by parts gives

$$
\|Q(\chi_R U)\|^2+\|\sqrt{B_{m,\beta}}\,\chi_R U\|^2
=\int |\chi_R'|^2 |U|^2\,dx=O(R^{-1}).
$$

On any fixed compact interval both terms therefore vanish in the limit. The equation $QU=0$ forces $U=(C/r,D,E)^T$. Orthogonality to both vectors then requires

$$
\sqrt L D+\sqrt m E=0,\qquad
\mu C-2D+\sqrt{Lm}\,\beta E=0.
$$

If $E=0$ the solution is zero. Otherwise the first relation fixes $m$ and the second fixes $\beta$. Conversely the constants give the bounded solution $(-(2+L\beta)\sqrt m/(\mu r),-\sqrt m,\sqrt L)^T$, consistent with the source's Eq. (9.2) after rescaling. Its squared left endpoint norm exceeds the right one by $(2+L\beta)^2m/\mu^2>0$. No allowed constant choice equalizes the two norms.

**Potential mismatch.** Let $V_0$ be the potential at $(M,0)$ and $V_g$ the Designer potential obtained from $Q_g=Q-g'I_3$, with real $g\in C^2$ and $g'$ supported on an interval $I$. Write

$$
V_g-V_0=\operatorname{diag}(a,b,b),\qquad
b=g''+(g')^2,\qquad a=b-2g'f/r .
$$

The first two diagonal entries of $V_{m,\beta}$ are independent of $m,\beta$. Testing on the first two unit vectors gives the sharp pointwise statement in the spectral norm:

$$
\|V_g-V_{m,\beta}\|_2\ \ge\ \max(|a|,|b|)=\|V_g-V_0\|_2.
$$

Thus leaving the coefficients unchanged already attains the smallest possible distance in this metric. Also

$$
\int_I\|V_g-V_{m,\beta}\|_2^2\,dx\ \ge\
\int_I b^2\,dx=\int_I\big[(g'')^2+(g')^4\big]\,dx.
$$

The cross term integrates to $\frac23[(g')^3]_{\partial I}=0$. Every nonconstant design has a strictly positive discrepancy. This is an operator-coefficient comparison, **not** a bound on the distance between transmission spectra. It does not rule out a similar positive-frequency response from a different potential.

## 3. An exact passive wave analogue

Keep $B=B_{M,0}$ and introduce a positive, time-independent common weight $\rho=e^{2g}$ in the action of a real three-component field $y$:

$$
\mathcal S[y]=\frac12\int \rho(x)
\left(|\partial_t y|^2-|Qy|^2-y^T B y\right)\,dx\,dt.
$$

The corresponding energy is nonnegative and conserved for finite-energy evolution with no external work or net boundary flux. The spatial operator is $\rho^{-1}Q^\dagger\rho Q+B$ in $L^2(\rho\,dx)$. Multiplication by $\sqrt\rho$ is unitary to ordinary $L^2(dx)$, and for $Y=e^g y$ one has $e^g Qy=Q_gY$. Substitution in the action gives precisely $\partial_t^2Y+H_gY=0$. The time-harmonic currents agree because $\operatorname{Im}(Y^\dagger Y')=\rho\,\operatorname{Im}(y^\dagger y')$. Raw amplitudes of $y$ at different endpoint weights do not by themselves measure transmission.

There is a cost even when $V_g-V_0$ is compactly supported: the two exterior weights must satisfy $\rho_+/\rho_-=\exp(2[g(+\infty)-g(-\infty)])$. Exact endpoint matching at $\ell=2$, $M=100$ requires $206/106\simeq1.9434$. Identical exterior weights force zero net step in this realization. The gradient objective is $\int (g')^2 dx=\frac14\int (\partial_x\log\rho)^2dx$, a measure of relative spatial variation, not work or power.

A testable next question is whether a separately derived constitutive law can supply this **common** weight on inertia, spatial strain and the coupling matrix while retaining the two boundary normalizations. The action is an analogue model, not a derivation from the [Maldacena–Milekhin–Popov construction](https://arxiv.org/abs/1807.04726). Geometry changes, higher Landau levels, backreaction and matching two mouths are outside both obstructions.

## 4. An exact network of three strings

We can eliminate the offset in $Q$ as well. Here $u=(u_1,u_2,u_3)^T$ denotes the three **string displacements**, distinct from the coupling vector in §1. Use the signed diagonal matrix and positive mass matrix

$$
Y=D u,\qquad D=e^g\operatorname{diag}(-10/r,-10,\sqrt6),\qquad
P=D^2=\rho\operatorname{diag}(100/r^2,100,6).
$$

Since $D'+(W-g'I_3)D=0$, the strain $Q_g(Du)$ equals $D u'$. The two squared terms defining $B$ act on $D u$ as $20e^g(u_2-u_1)/r$ and $10\sqrt6\,e^g(u_3-u_2)$ before multiplication by $f/r^2$ in the quadratic form. Thus $K=DBD$ is the graph Laplacian of a chain with coefficients

$$
c_{12}=\frac{400\rho f}{r^4},\qquad
c_{23}=\frac{600\rho f}{r^2},\qquad c_{13}=0.
$$

In particular, $u^\dagger K u=\sum_{i<j}c_{ij}|u_i-u_j|^2$. The transformed time-harmonic equations and energy are

$$
-(P u')'+K u=k^2 P u,\qquad
\mathcal E=\frac12\int\left(\dot u^\dagger P\dot u+u'^\dagger P u'+u^\dagger K u\right)dx.
$$

Each string has equal positive mass density and tension in the chosen units. All springs couple pairs; there is no attachment to a fixed support. The signs in $D$ are coordinate orientations, not negative masses. The endpoint sums of the three densities tend to $206\rho_-$ and $106\rho_+$; their equality is precisely the matching condition of §3. The construction uses the same ground-state transformation principle as in [Keller, Lenz & Wojciechowski, Theorem 4.11](https://www.math.uni-potsdam.de/fileadmin/user_upload/Prof-GraphTh/Keller/KellerLenzWojciechowski_GraphsAndDiscreteDirichletSpaces_wu_version.pdf#page=235) for graphs; the coupled continuum identity follows here by direct substitution.

**Boundaries and measurement.** At either finite cut, let $\partial_n$ be the derivative along the outward normal. If the eliminated exterior specifies $\partial_nY=\mathcal M Y+b$, substitution and left multiplication by $D$ give

$$
P\,\partial_nu=(D\mathcal M D-D\,\partial_nD)u+D b .
$$

The derivative term is needed even where $g'=0$, since $1/r$ varies. Recover outgoing amplitudes from $Y=Du$; the current satisfies $\operatorname{Im}(Y^\dagger Y')=\operatorname{Im}(u^\dagger P u')$. Generic free or clamped ends do not reproduce the prescribed exterior. At large positive $x$, $P_{11}\to0$ and $D^{-1}$ becomes unbounded in unweighted coordinates. The exact equivalence is between the weighted string space and the original master-field space, not between two uniformly regular infinite strings. A finite lattice with numerical exterior maps is a discretization, not a demonstration of laboratory hardware.

**Uniqueness in a restricted class.** Fix the coordinate $x$ and the original component labels. Suppose a bounded real diagonal map $\widetilde D(x)$, invertible at each finite point, carries the whole-line problem to strings with only pairwise springs and no pinning, so constant common displacement solves the static bulk equations. Then $\widetilde D(1,1,1)^T$ is a bounded zero solution. The cutoff proof in §2 applied to $Q_g$ gives $Q_gY=0$ and $BY=0$; equivalently $e^{-g}Y$ is the unique direction from §2. Hence $\widetilde D=cD$ with a single nonzero constant $c$. This does not assert uniqueness on a finite interval or under general mixing of the fields.

**Extension with the full finite-flux matrix.** For constant $m>0$, $\beta=1/q$, set $h=2+L\beta$ and $D=e^g\operatorname{diag}(-h\sqrt m/(\mu r),-\sqrt m,\sqrt L)$. Repeating the two-square calculation yields

$$
(c_{12},c_{13},c_{23})=\frac{\rho f m}{r^2}
\left(\frac{2h}{r^2},\frac{h L\beta}{r^2},L\left(1-\frac{2\beta}{r^2}\right)\right).
$$

All three coefficients are nonnegative for every $r>1$ when $q\ge2$. For $0<q<2$, $c_{23}$ is negative near $r=1$, so that passive pairwise representation fails within the bounded diagonal class even though the original square form remains nonnegative. The numerical example above uses $\beta=0$, not a finite-$q$ validation.
