# Resonance Lab · Methods and limits

**Dmitry Kosarevsky · Independent Researcher · 31 December 2026**  
[Live experiment](https://blackhole.kosarevsky.dev/resonance/) · [Download](https://blackhole.kosarevsky.dev/resonance/experiment.zip) · [Sources and precedents](CONTEXT.md) · [Independent-barrier calculation](DETUNING.md)

**Question.** Can a local, diagonal change to a three-field potential increase neutral transmission without creating negative spectrum? Within a prescribed family of mathematical controls the answer is yes. This is a numerical and analytic research draft, pending author verification and independent review. It does not supply a physical device or an actuator for the underlying gravitational system.

## One operator and one control

Use the baseline in [the second edition](https://blackhole.kosarevsky.dev/papers/paper-01-v2.pdf), based on [Sadhukhan v2](https://arxiv.org/html/2610.09847v2) with the entire finite-flux correction omitted. We are not varying the separate diagonal deficit of the finite-box experiment. Put $L=\ell(\ell+1)$, $\mu=\sqrt{L-2}$, $M>0$, $f=(1-1/r)^2$ and $x=r+2\log(r-1)-1/(r-1)$ for $r>1$. All numbers are dimensionless. Set

$$
W=\operatorname{diag}(f/r,0,0),\quad Q=\partial_x+W,\quad
B=\frac f{r^2}(w_1w_1^t+w_2w_2^t),
\qquad w_1=(\mu,-2/r,0)^t,\quad w_2=(0,\sqrt L,\sqrt M)^t .
$$

For real $g$ with derivative supported in a finite interval, take $Q_g=Q-g'I$. The potential changes **only inside that interval**:

$$
H_g=Q_g^\dagger Q_g+B,\qquad
V_g=V-2g'W+\big((g')^2+g''\big)I,\qquad V=W^2-W'+B .
$$

The form is nonnegative, even though the change in $V$ need not have one sign. No negative eigenvalue can occur within this family. Its bounded zero profile is

$$
u_g=e^g(-2\sqrt{M}/(\mu r),-\sqrt M,\sqrt L)^t.
$$

A cutoff of a bounded zero solution has vanishing form energy in the large-cutoff limit. Thus each square vanishes locally, which forces it into this one-dimensional span. This solution is not square integrable. The laboratory chooses $g=sF$, where $z$ is $(x-1+h)/(2h)$ clipped to $[0,1]$ and $F=10z^3-15z^4+6z^5$. The transition is $C^2$. Its default half-width is $h=10$, independent of frequency; hence its support in the potential is $[-9,11]$.

## The threshold and its price

Write $a^2=L+M+4M/(L-2)$, $b^2=L+M$, $s_*=\log(a/b)$. The endpoint norms are $a$ and $e^s b$. The exterior maps in Appendix A of the second edition are unchanged. The interior Dirichlet form stays strictly positive for zero-boundary variations, since its only possible null vector has nonzero boundary traces. At zero energy the boundary matching matrix has the single kernel vector given by the two traces of $u_g$. Projecting the outgoing problem onto that vector gives the denominator $-ik(a^2+e^{2s}b^2)+o(k)$ and the incident source $-2ika+o(k)$. Thus the left-incident neutral transmitted fraction satisfies

$$
T_{nn}(0^+)=\left(\frac{2abe^s}{a^2+b^2e^{2s}}\right)^2=\operatorname{sech}^2(s-s_*).
$$

The quantity at zero is a **limit**, not a nonzero current measured at zero frequency. For $\ell=2,M=100$, $s_*=\log(206/106)/2$. Exact matching suppresses reflected flux in the limit. A step error $\delta=s-s_*$ costs $\tanh^2\delta\le\delta^2$. A compact change to $g$ itself with zero values at both ends cannot change the endpoint ratio.

The working note further predicts at match a loss of $c^2k^2\log^2(1/k)+O(k^2\log(1/k))$, where $c=-8M/[(L-2)a^2]$. The phase of reflection contains the left tail's cubic term. The coefficient is a claim for review, **not** a fit or a precision guarantee. At $k=10^{-6}$ and $h=10$, the finest direct ratio of loss to $k^2\log^2(1/k)$ is about 0.823, still 13% below $c^2\simeq0.943$. A small flux defect alone does not verify that asymptotic coefficient. See leakage.csv for three meshes and three widths.

## Finite pulses

Choose the neutral input on the left. At every positive $k$ solve the full three-channel scattering equation with all outgoing channels retained. Let $T_{nn}$ denote the transmitted neutral fraction, $T$ total transmission and $R$ total reflection. The remaining forward fraction is $T-T_{nn}$. Channel conversion includes conversion in **both** directions, so it should not be added to $R+T$.

The animation is a real projection of a coherent frequency sum, not a flux-density movie. For $k_j=j/200$ with $j=1,\ldots,30$, $A_j=\exp[-(k_j-k_c)^2/(2\sigma^2)]$, $\sigma=0.015$, and normalized local direction $n(x)=u_0(x)/\|u_0(x)\|$, show

$$
\frac{\operatorname{Re}\sum_j A_j n(x)^tY_{k_j}(x)e^{-ik_jt}}{\sum_j A_j}.
$$

This periodic train has period $400\pi$; the displayed window $-260\le t\le260$ shows part of one period. The grid has 241 positions and 131 times. Only for playback are real and imaginary projections rounded to $10^{-5}$ and the frames interpolated. The separate energy fraction over a full period uses the unrounded spectral solves and the classical wave energy current:

$$
\mathcal P=\frac{\sum_j k_j^2 |A_j|^2 T_{nn}(k_j)}{\sum_j k_j^2 |A_j|^2}.
$$

No quantum fidelity or success probability is being computed. Percentages stay constant during playback because they describe an entire pulse train period.

## Choosing a setting

Scan $s/s_*=0,0.1,\ldots,1.2$. For each center fit a quartic through five settings surrounding the largest sampled value, locate a local maximum in the neighboring interval, round the multiplier to four decimals, and **solve the wave equation again** at that setting. These are two numerical designs, not a global optimum. A second grid halves frequency spacing to 0.0025, extends the upper frequency from 0.15 to 0.17, refines the spatial solve and increases the endpoint extent from 60 to 96, without fitting again.

| Center | Baseline | Threshold match | Selected multiplier | Selected | Refined |
|---|---:|---:|---:|---:|---:|
| 0.04 | 93.92560% | 99.03635% | 0.7730 | 99.53343% | 99.53346% |
| 0.08 | 96.47697% | 98.59016% | 0.6466 | 99.48993% | 99.49003% |

The two selected estimates move by less than 0.0001 percentage point in this comparison. This is a sensitivity check, not a certified error bound. The revised frequency grid is a different comb approaching the same Gaussian envelope. Finer spacing changes the period as well.

## A counterexample to unrestricted robustness

An independent positive barrier in field three preserves nonnegativity but need not preserve the resonance. In the [derivation](DETUNING.md) the overlap-normalized barrier strength is $\tau$. At match and $\tau=412k\rho$ the limiting neutral fraction is $1/(1+\rho^2)$. If $\tau>0$ is instead fixed, transmission tends to zero. The displayed fixed and varying strengths agree only at $k=10^{-4}$. This experiment is separate from the two pulse designs. A negative perturbation overlapping the zero state can create a negative mode even for arbitrarily small strength.

## Reproduction

Extract the archive in a clean directory with Python 3.12. Dependencies in requirements.txt match the reference run. The following commands regenerate the outputs; leave assertions enabled. On BLAS installations with many threads, use one BLAS thread per worker.

~~~sh
python -m pip install -r requirements.txt
python tune.py
python experiment.py
python checks.py
python validate.py
python reciprocity.py
python figure.py
~~~

- **propagate.py** uses the state $(Y,Y_z)$ with $z=\log(r-1)$ (distinct from the clipped step coordinate above). Three Gauss stages give a sixth-order local step. The global complex banded boundary solve enforces all steps together, avoiding unstable multiplication across the barrier. The two endpoints are $z=\pm\log(E/k)$. The inverse-square references use outgoing Hankel waves. Default $E=60$.
- **scattering.py** adapts the original project solver. **checks.py** runs 49 adaptive, real-split boundary solves in a different state $(Y,Y_x/k)$, sharing the potential and endpoint references. At equal extent, 30 comparisons agree in $T_{nn}$ to within $3.4\times10^{-9}$ absolute. At extent 90 four opposite-incidence checks agree to within $4\times10^{-10}$. The largest observed 60-to-150 extent change in those four cases is about $1.85\times10^{-5}$, at $k=0.3$. Agreement at one cutoff is not convergence on the line.
- **spectra.csv** gives 416 solves (8 designs × 52 frequencies), **design.csv** the search, **packets.csv** and **refined.csv** the two combs, **checks.csv** and **reciprocity.csv** solver comparisons, **leakage.csv** the tail diagnostic, and **detuning.csv** the barrier tests. The site uses data.js generated by experiment.py and the subset of detuning.csv labeled in lab.js. SHA256SUMS covers the distributed archive before regeneration.
- ChatGPT (OpenAI) assisted with analysis, literature search, experiments, code and writing. Independent specialist checks are welcome.
