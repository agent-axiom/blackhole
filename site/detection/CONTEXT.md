# What the Dirichlet threshold adds

The question is how large a numerical box must be to detect weak binding in a **specific reduced three-channel operator**. A positive lowest eigenvalue in one box need not exclude a negative eigenvalue on the line. Moving the walls and refining the mesh test different errors.

## What was already known

[Sadhukhan, §9.2, Eq. (9.2) and Appendix E](https://arxiv.org/html/2610.09847v2#S9.SS2) gives the neutral zero-energy solution, studies the effect of scaling the potential as a whole, and reports Dirichlet finite-element tests. The baseline numerical runs omit the entire correction $\delta\hat V$. Our deformation instead varies a diagonal term at fixed mixing. These are different perturbations. Our symmetric boxes also differ from the cutoffs used there.

There are close precedents for both the scaling and the method:

- In the scalar resonant problem, [Golovaty, Eq. (2)](https://arxiv.org/pdf/1909.00468#page=2) recalls the weak-coupling law for an attractive perturbation $-dW$. With $I=\int Wu^2\,dx>0$ and $A_\pm=u(\pm\infty)$, the leading term of $\sqrt{-E}$ is $dI/(A_-^2+A_+^2)$. The normalization of the resonance cancels.
- [Moy, Carignano and Kais](https://doi.org/10.1021/jp800346z) used finite elements and finite-size scaling to estimate critical binding parameters for a Yukawa potential. Estimating a threshold from finite calculations is an established strategy.

## Why the crossover has a scalar analogue

Consider the **limiting scalar point interaction** of [Golovaty, Eqs. (1.3), (1.4) and (1.6)](https://arxiv.org/pdf/1202.4711#page=2) with equal length scales and coupling $\beta=-g$. Its interface conditions read

$$
\phi(0^+)=\frac{A_+}{A_-}\phi(0^-),\qquad
\phi'(0^+)=\frac{A_-}{A_+}\phi'(0^-)-\frac{g I}{A_-A_+}\phi(0^-).
$$

Now put Dirichlet walls at $\pm1$. This step is our comparison calculation. For energy $-\eta^2$, the free solutions on the two halves have logarithmic derivatives $+\eta\coth\eta$ and $-\eta\coth\eta$ at the interface. Substitution gives

$$
\frac{gI}{A_-^2+A_+^2}=\eta\coth\eta.
$$

At zero energy the right side tends to one. For the lowest positive branch use $\theta\cot\theta$ at energy $\theta^2$. Thus the shape of the comparison curve alone is not evidence of novelty.

## What requires a separate argument

The matrix potential here has nonzero inverse-square tails. Its first absolute moment diverges, unlike the hypothesis in [Aktosun, Klaus and van der Mee's matrix scattering analysis](https://doi.org/10.1063/1.1398059). Scaling the box to unit size leaves an inverse-square term away from the origin. Neither that scattering result nor the scalar point interaction proves the box limit for this system.

The model-specific claim concerns the **first** diagonal deficit $d=(a^2-b)LM/q^2$ that brings the lowest Dirichlet eigenvalue to zero. For fixed $\ell,M,q,a$, tortoise half-width $R$, and the resonance normalized by $u_3=\sqrt L$, the weight is $\int (f/r^4)|u_3|^2\,dx=L/3$. The proposed leading coefficient is therefore

$$
\lim_{R\to\infty}R\,d_{\rm crit}(R)
=\frac{3}{L}\left(\|u_-\|^2+\|u_+\|^2\right),
\qquad u_\pm=u(\pm\infty).
$$

The contribution to assess is the derivation of this coefficient for the coupled operator and its numerical verification. A targeted literature search found no earlier evaluation for this deformation; that does not establish priority. The walls are numerical boundaries. The result gives neither a physical throat length nor a stability verdict for the full wormhole.
