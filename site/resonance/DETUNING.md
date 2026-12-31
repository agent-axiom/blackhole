# Which control errors survive the low-frequency limit?

**Analytic supplement · research draft.** A wrong step height inside the factorized family changes the endpoint ratio but preserves the zero resonance. An independent positive barrier can destroy that resonance while the operator remains nonnegative. Here is the crossover between the two regimes.

## Joint limit

Fix the controlled operator $H_g$, with $g(-\infty)=0$, $g(+\infty)=s$ and $g'$ compactly supported. Use the resonance normalization

$$
u_g=e^g\left(-2\sqrt{M/(L-2)}/r,\;-\sqrt M,\;\sqrt L\right)^T,
\qquad L=\ell(\ell+1).
$$

Write $A=\|u_g(-\infty)\|$, $B=\|u_g(+\infty)\|$, so $A^2=L+M+4M/(L-2)$ and $B^2=e^{2s}(L+M)$. Orient the two unit neutral vectors along these limits. Add a fixed bounded, compactly supported real symmetric matrix profile $P(x)\ge0$ with

$$
H_{g,\tau}=H_g+\tau P,\qquad \tau\ge0,\qquad
J=\int_{\mathbb R}u_g^T P u_g\,dx>0 .
$$

For unit left neutral incidence, as $k>0$ and $\tau\ge0$ tend jointly to zero, the right neutral amplitude and its flux fraction satisfy

$$
t_{nn}(k,\tau)=\frac{2AB}{A^2+B^2+i\tau J/k}\,[1+O(\varepsilon(k)+k+\tau)],
$$

$$
T_{nn}(k,\tau)=\frac{4A^2B^2}{(A^2+B^2)^2+(\tau J/k)^2}
\,[1+O(\varepsilon(k)+k+\tau)] .
$$

The error is relative and uniform in $\tau/k$ for fixed $H_g,P$. Here $\varepsilon(k)\to0$ is the exterior amplitude error in the [baseline second edition](https://blackhole.kosarevsky.dev/papers/paper-01-v2.pdf), Appendix A, Eq. (A.11). The wave convention is $e^{ikx}$ for rightward propagation. A different common normalization of $u_g$ rescales $A^2,B^2,J$ equally and leaves the prediction unchanged.

## Derivation

Choose $R$ large enough for the exterior estimates, with both controls supported inside $(-R,R)$. Let $N_\tau(E)$ map the two interior Dirichlet values to the outward derivatives, and $U=(u_g(-R),u_g(R))^T$ denote the stacked resonance traces. At zero detuning the interval Dirichlet operator is strictly positive: otherwise a zero eigenfunction extended by zero would lie in the full-line form kernel. Thus the interior map is analytic near $(\tau,E)=(0,0)$ and

$$
N_\tau(k^2)=N_0(0)+\tau D+O(k^2+\tau^2),\qquad U^TDU=J.
$$

Indeed, differentiate the interior energy at fixed trace $U$ and zero energy. The solution derivative vanishes at both boundaries, so its cross terms vanish by the field equation. Only the explicit derivative of the potential remains.

Use the unchanged exterior maps of Eqs. (A.11)–(A.13). Denote their neutral output rows at zero by $p_-,p_+$, with $p_-U_-=A$, $p_+U_+=B$, and put $G=\operatorname{diag}(p_-^Tp_-,p_+^Tp_+)$. The boundary equation $Kv=d$ has

$$
K=K_0+\tau D-ikG+O(k\varepsilon+k^2+\tau^2),\qquad
d=-2ik\binom{p_-^T}{0}+O(k\varepsilon).
$$

Here $K_0$ is the zero-energy interior map minus the two exterior maps. Its kernel is exactly the span of $U$ by gluing and uniqueness of the bounded zero solution. On writing $v=\alpha U+w$, $U^Tw=0$, the complementary equation therefore gives $\|w\|=O(k+(k+\tau)|\alpha|)$. Eliminating $w$ and testing against $U$ yields

$$
\big[\tau J-ik(A^2+B^2)+O((k+\tau)^2+k\varepsilon)\big]\alpha
=-2ikA+O(k(\varepsilon+k+\tau)).
$$

The modulus of the leading denominator is bounded below by a positive constant times $k+\tau$, since its two terms are orthogonal in the complex plane and $J>0$. Hence $|\alpha|$ is comparable to $k/(k+\tau)$ and $w=O(k)$. The transmitted amplitude is $B\alpha+O(\varepsilon|\alpha|+k)$ by the right exterior map. Since $k/|\alpha|=O(k+\tau)$, this gives the stated relative error, including the harmless $1+O(k)$ change from boundary to global phase.

## A normalized barrier for the experiment

Let $z=\min(1,\max(0,(x+9)/20))$, $F(x)=10z^3-15z^4+6z^5$, and $g=sF$. Then $F'(x)=30z^2(1-z)^2/20$ is the derivative in **$x$**, vanishes outside $[-9,11]$, and integrates to one. Take

$$
P(x)=\frac{e^{-2g(x)}F'(x)}{L}\operatorname{diag}(0,0,1).
$$

The integrand in $J$ is exactly $F'(x)$, hence $J=1$. At $s=s_*=\log(A/\sqrt{L+M})$ we have $B=A$. For $\tau=2A^2 k\rho$ and fixed $\rho\ge0$,

$$
\lim_{k\downarrow0}T_{nn}(k,2A^2 k\rho)=\frac{1}{1+\rho^2}.
$$

Thus $\rho=1$ gives half transmission in the limit. Each fixed-$\rho$ sequence changes the barrier strength with frequency. It is **not** a frequency scan of a fixed device.

For a fixed $\tau>0$ the joint expansion does not apply directly. Instead, a cutoff of any bounded zero solution has form energy tending to zero, forcing both nonnegative terms to vanish locally. The solution would have to be proportional to $u_g$, excluded by $J>0$. The zero-energy gluing matrix is now invertible, so $d=O(k)$ gives $T_{nn}=O_\tau(k^2)$. Consequently, at the match the iterated limits differ: taking $\tau\to0$ first gives unit limiting transmission, while taking $k\to0$ first gives zero. Neither case introduces a negative eigenvalue.
