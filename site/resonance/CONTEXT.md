# Resonance Lab: prior work and scope

**Research note · 31 December 2026.** The aim is to match the two endpoint amplitudes of a known neutral resonance by changing only diagonal entries of a three-channel potential on a finite interval. The effect being tested is classical scattering at a single extended mouth.

## Closest precedents

- **Source equation.** [Sadhukhan, v2, Eqs. (7.17)–(7.19), (7.25) and (9.2)](https://arxiv.org/html/2610.09847v2#S9.SS2) gives the coupled equations, their symmetrization and a bounded zero solution. Our reference is the fixed extremal, unit-radius reduction with the entire finite-flux correction omitted. Rescaling the corresponding zero solution gives the reference profile used here. The mathematical control is an additional potential, not a term derived in that paper.
- **Positive factorization.** [Kimura and Tanaka, Eqs. (4)–(5)](https://arxiv.org/pdf/1809.00795#page=4) give the matrix square-completion identity used to test coupled stability. Here the potential itself changes together with the first-order factor so that the positive remainder stays fixed.
- **Engineering a half-bound state.** [Ahmed, Sharma, Kaiwart and Irfan](https://arxiv.org/abs/1612.07081) construct scalar supersymmetric partner potentials from nodeless zero-energy solutions. More directly, [Patient and Horsley, Eqs. (6)–(8) and the paragraph following Eq. (8)](https://arxiv.org/pdf/2011.13621#page=7) design scalar dielectric profiles by exponentiating an integrated first-order coefficient. They match exterior amplitudes to suppress grazing-incidence reflection. The scalar design principle is established.
- **Endpoint matching.** [Egorova, Holzleitner and Teschl, Eq. (2.24)](https://arxiv.org/pdf/1504.05744#page=5) give the exceptional scalar transmission amplitude $2\gamma/(1+\gamma^2)$. For a positive endpoint ratio its square is $\operatorname{sech}^2(\log\gamma)$. [Gibson, Theorem 3 and Eqs. (3.21)–(3.22)](https://arxiv.org/pdf/2305.09505#page=9) relates scalar impedance scattering to the Miura form of the potential. The operator-valued hyperbolic secant there should not be confused with a frequency-independent transmission coefficient.
- **Matrix scattering.** [Aktosun, Klaus and van der Mee](https://doi.org/10.1063/1.1398059) analyze the small-energy matrix problem with a finite first moment. The present tails have $V(x)=C_\pm/x^2+O(\log|x|/|x|^3)$ with $C_\pm\ne0$. The first absolute moment of the **full** potential diverges. A compact change preserves that obstruction. The [baseline analysis, second edition](https://blackhole.kosarevsky.dev/papers/paper-01-v2.pdf) treats the inverse-square exterior separately. Applying its matching argument requires checking the new interior kernel and endpoint weights.

## What is being tested here

Write $A_\pm=\|u_0(\pm\infty)\|$ for the endpoint norms. Changing $Q$ to $Q-g'I$ multiplies the zero profile by $e^g$. The derivative $g'$ has compact support, but $g$ may approach different constants. The matching condition is

$$
g(+\infty)-g(-\infty)=\log(A_-/A_+).
$$

If $g$ itself has compact support the endpoint ratio cannot change. Within the factorized family, different profiles with the same jump have the same limiting transmission. Their finite-frequency scattering need not agree. An error $\delta$ in the target jump gives limiting neutral flux loss $\tanh^2\delta\le\delta^2$. This is a tolerance for **structured** errors only.

For example, let $P$ be a bounded, compactly supported positive semidefinite matrix with $\int u_g^*Pu_g\,dx>0$. Adding $\epsilon P$ for any $\epsilon>0$ preserves nonnegativity but destroys the bounded zero solution: a cutoff of any such solution must annihilate both the original nonnegative form and the added term in the limit. Subtracting $\epsilon P$ instead creates a negative Rayleigh quotient on a sufficiently wide cutoff of $u_g$. Thus stability and exact threshold matching are distinct requirements.

The specific claim to assess is a local diagonal control law for this coupled operator, its threshold error, and its performance at nonzero frequencies. This targeted comparison establishes no priority. Unit **limiting** transmission refers to the neutral master flux as frequency tends to zero; it is neither broadband transparency, physical traversability nor a quantum-state transfer probability.
