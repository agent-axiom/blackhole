# Resonance Designer · one profile for a band of frequencies

**Dmitry Kosarevsky · Independent Researcher · 1 January 2027**  
[Open the designer](https://blackhole.kosarevsky.dev/designer/) · [Experiment ZIP](https://blackhole.kosarevsky.dev/designer/experiment.zip) · [Earlier pulse experiment](https://blackhole.kosarevsky.dev/resonance/)

## What is the question?

Can a *single* compact change to a coupled wave equation transmit more than 99% of the incident neutral flux into the neutral output at every sampled frequency from 0.01 to 0.15? We minimize the **largest loss**. The incident wave, multipole, screening and spatial interval are fixed. No parameter is retuned with frequency.

### Separate validation run · 561 frequencies

| Design (CSV key) | Predicted limit at zero | Sample minimum | At k | Integral of (g′)² |
|---|---:|---:|---:|---:|
| No control (`baseline`) | 89.7272% | 90.6724% | 0.01000 | 0 |
| Simple (`matched`) | 100% | 98.6054% | 0.08550 | 0.00777 |
| Height only (`height`) | 99.2504% | 99.4205% | 0.01000 | 0.00424 |
| Matched band (`locked`) | 100% | 99.7423% | 0.05325 | 0.05182 |
| Broadband (`shape`) | 99.5394% | 99.7531% | 0.13100 | 0.01396 |

Two profiles with the **same threshold match** differ by 1.137 percentage points in their sampled minima. The two best candidates differ by only 0.011 points, but the one retaining the match has about 3.71 times the squared-gradient integral. This is a geometric measure of profile variation, not energy use or a minimum cost theorem. The optimization did not penalize this integral. Height only is an additional benchmark in the archive.

For Broadband at its weakest validation point, 0.08223% of incident flux is reflected and 0.16462% goes into the other two forward channels. Looking only at reflection misses most of the loss there. Flux transmission measures neither phase accuracy nor waveform fidelity.

## The equation and the controls

The calculation uses the reduced, symmetrized equations at **one** extended extremal mouth, without the finite-flux correction in [Sadhukhan, v2](https://arxiv.org/abs/2610.09847v2). See the [baseline preprint](https://blackhole.kosarevsky.dev/papers/paper-01-v2.pdf) and the [controlled-family experiment](https://blackhole.kosarevsky.dev/resonance/). All variables are dimensionless.

Set ℓ = 2, L = 6, M = 100, r = 1 + exp(z), f = (1 − 1/r)² and x = 1 + 2(z + sinh z). With primes in x, define

~~~text
W = diag(f/r, 0, 0)                         Qg = d/dx + W − g′ I
u = (2, −2/r, 0)ᵀ                          v = (0, √6, 10)ᵀ
B = (f/r²) (u uᵀ + v vᵀ)                  H_g = Qg† Qg + B
V_g = W² − W′ + B − 2g′ W + [(g′)² + g″] I
−Y″ + V_g Y = k² Y
~~~

For every real admissible profile the quadratic form is nonnegative. The bounded static mode is exp(g) times (−10/r, −10, √6)ᵀ. The endpoint amplitude ratio is exp[g(+∞)−g(−∞)] √(106/206); the resonant threshold law gives sech²[s★(p₈−1)] with s★ = ½ log(206/106). That limiting formula is distinct from the numerical scores at positive frequencies.

Let g = s★ p(x−1). Nine equally spaced knots run from −20 to 20 in steps of 5. The first is zero. The other eight heights lie in [−0.5, 1.5]. Between knots interpolate by quintic Hermite polynomials. First and second derivatives in the unit-cell coordinate are (pⱼ₊₁−pⱼ₋₁)/2 and pⱼ₊₁−2pⱼ+pⱼ₋₁; both vanish at the endpoints. Continue as constants outside. The knot limits need not hold between knots. The **potential change**, not necessarily g, vanishes outside the interval.

## How to reproduce the fit

1. **Simple** samples a quintic step of half-width 10 at the nine knots, then uses the common interpolator. It is not pointwise identical to the earlier laboratory step. Search over a single multiplier in [0, 1.5]; the fitted value is 0.738738.
2. **Broadband** starts from that fit. On 71 equally spaced frequencies, maximize a variable η subject to 100 Tnn(k) ≥ η at every sample using local constrained optimization (SLSQP). For the complex symmetric discrete matrix A, source b and transmission row aᵀ, t = aᵀ A⁻¹ b. Its exact discrete derivative is −(A⁻¹ a)ᵀ (∂A) (A⁻¹ b). Use 2 Re(conj(t) ∂t) for the derivative of Tnn. Round the eight final heights to four decimals before validation and display.
3. **Matched band** repeats the optimization with the last height fixed at 1. Start separately from Simple and from Broadband with its last height reset. Both runs yield nearly identical scores. The first run supplies the preset. The endpoint can still be edited manually.

## Numerical checks

* **Exterior.** Cache outward Dirichlet-to-Neumann matrices and input/output maps on unchanged tails. Use sixth-order Gauss collocation in z and inverse-square Hankel references in all three channels at z = ±log(E/k). The code checks reciprocity, incident drive and outgoing flux identities.
* **Interior.** Use 160 equal quadratic finite elements with Simpson potential quadrature and E = 90 in the preview. The browser eliminates midpoints and solves the block tridiagonal system. It solves the edited profile anew, without interpolating between preset spectra. The Python solver instead uses banded elimination. Comparing 5 references and 20 random profiles at 71 frequencies gave a largest absolute difference of 1.53 × 10⁻¹¹.
* **Validation.** Freeze each design. Use 320 elements, E = 130, 1.15 times the tail mesh density parameter and 561 evenly spaced frequencies (including the original 71). The largest change at common points for the four designs in validation.csv was below 1.22 × 10⁻⁶ in transmission fraction. The minimum for Broadband moves off the preview grid. These are convergence diagnostics, not error bounds.
* **Second formulation.** An adaptive boundary-value solver works on the entire truncated domain in variables (Y, Qg Y/k), with no exterior cache and no explicit g″. It shares the interpolation, physical parameters and asymptotic channel conventions. At eight Broadband frequencies and two baseline frequencies the largest absolute discrepancy was 1.24 × 10⁻⁸ at E = 130 and 5.17 × 10⁻⁷ with the second solver extended to E = 180. See crosscheck.csv.
* **Structured perturbations.** For each broadband candidate test all 256 sign patterns of ±0.01 added to the eight normalized heights, plus 64 independent uniform draws in that box (NumPy seed 2027). Even the last knot of Matched band is perturbed. Select the weakest corner and weakest random draw separately on the 71-point grid, and check those four fixed profiles on the 561-point grid. The two selected corners give 99.5960% (Broadband) and 99.5915% (Matched band). The worst sampled sign vector is (+,+,−,−,−,+,+,−) for both.

These results apply to the stated numerical tests. A minimum over a subset of a band can exceed the continuous minimum. Vertex tests do not certify every intermediate profile. Nonnegativity is structural only for the specified controlled family; an arbitrary added matrix potential can behave differently. There is no physical actuator, traversal or quantum transfer claim.

## Reproduction from a fresh extraction

Python 3.12 with NumPy 2.3.5, SciPy 1.17.0, Matplotlib 3.10.8 and Node.js for the final browser comparison. Set `OPENBLAS_NUM_THREADS=1` and `OMP_NUM_THREADS=1` when running multiple workers. Run in order:

~~~sh
python exterior.py
python design.py
python scan.py
python locked.py
python stress.py
python crosscheck.py
python diagnostics.py
python figure.py
~~~

The first runs build local caches (`exterior.npz`, `fit.npz`, `dense.npz`). Remove those caches before changing the frequency grid or tail model. `stress.py` also writes the browser's `kernel.js`. Small floating-point changes in a local fit can change which near-tied sample is weakest. The saved `profiles.csv` is the reference for the displayed settings.

| File in the experiment archive | Contents |
|---|---|
| `profiles.csv`, `effort.csv` | All five designs, separate threshold predictions and spatial costs. |
| `preview.csv`, `validation.csv` | Four primary profiles, neutral transmission, total reflection, other transmitted flux and absolute current defect. Fluxes are fractions. |
| `locked_profiles.csv`, `locked.csv` | Fixed-endpoint fits and validation in order from Simple, then from Broadband. |
| `stress.csv`, `locked_stress.csv` | All 640 tested perturbations; per-row minimum and frequency. |
| `recheck.csv`, `locked_recheck.csv` | Dense-grid scans of the two weakest preview cases for each design. |
| `crosscheck.csv` | Matched-cutoff and enlarged-cutoff comparisons with the second formulation. |
| `SENSITIVITY.md`, `CONTEXT.md` | Finite perturbation identity, a conditional bound and literature comparisons. |

## Related work and status

Minimax optical design has precedents, including [Premoli & Rastello](https://doi.org/10.1364/AO.33.002018). Compare [Patient & Horsley](https://arxiv.org/abs/2011.13621) on scalar threshold matching and [Zhumabay et al.](https://arxiv.org/abs/2505.01220) on selected channels in disordered waveguides. Here the control is restricted to a first-order factor at one asymmetric three-field mouth. Priority and global optimality have not been established.

ChatGPT (OpenAI) assisted with the analysis, code, literature search and writing. Research draft, pending author verification and independent review.
