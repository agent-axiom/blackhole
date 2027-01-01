# Resonance Autopilot · constrained design and a passive analogue

**Dmitry Kosarevsky · Independent Researcher · 1 January 2027**  
[Interactive search](https://blackhole.kosarevsky.dev/autopilot/) · [String model](https://blackhole.kosarevsky.dev/autopilot/#strings) · [Archive](https://blackhole.kosarevsky.dev/autopilot/experiment.zip) · [Physical constraints and proofs](PHYSICS.md)

The [previous experiment](https://blackhole.kosarevsky.dev/designer/) asked for the highest minimum neutral transmission. Here we ask how smooth a profile can be while retaining at least 99% in the presence of prescribed errors. These are different objectives. Smoothness is not power, hardware cost or a measure of gravitational energy.

## Fixed-profile results, separate from the in-browser search

Five frozen profiles, 561 frequencies, three test sets per profile. Each entry is a **minimum** over the stated frequency and error samples. The two rightmost columns use the same error radius within a row.

| Profile | Radius | Slope integral J | Nominal | All 256 signs | 64 interior draws |
|---|---:|---:|---:|---:|---:|
| Earlier Broadband | 0.01 | 0.01396196 | 99.7531% | 99.5960% | 99.6668% |
| Fit ignoring errors | 0.01 | 0.00180525 | 99.0099% | 98.6760% | 98.8320% |
| Fit for ±0.01 | 0.01 | 0.00204005 | 99.0745% | 99.0099% | 99.0271% |
| Matched at zero, fit for ±0.01 | 0.01 | 0.00391236 | 99.2828% | 99.0101% | 99.1393% |
| Fit for ±0.02 | 0.02 | 0.00237480 | 99.1368% | 99.0099% | 99.0438% |

The unconstrained endpoint fit for ±0.01 increases J by 13.0% over a nominal-only fit and keeps the tested minimum above target. Compared to the previous Broadband profile, J drops by 85.4% at the cost of a smaller margin. The weakest sign vector for this new fit is (+,+,+,−,−,−,+,+) at k = 0.105; the unperturbed transmission there is not the design score. The fitted nominal endpoint is below the matching height, giving a separate threshold prediction of 98.8283%. A pass on this positive band says nothing about lower frequencies.

## Model, optimization and tests

The dimensionless operator at a single extended extremal mouth comes from the reduced symmetric system of [Sadhukhan, v2](https://arxiv.org/abs/2610.09847v2), at ℓ = 2, M = 100, omitting the finite-flux correction as a whole. We use the [baseline factorization](https://blackhole.kosarevsky.dev/papers/paper-01-v2.pdf), and substitute Q → Q − g′I. For the formulas, assumptions and their relation to passive strings see [PHYSICS.md](PHYSICS.md).

Set g = s★ p(x−1), s★ = ½ log(206/106). The nine knots of p are spaced by 5 on [−20,20]. The first height is zero, the others are variables. The interpolant is quintic Hermite with first and second derivatives in unit-cell coordinates (pⱼ₊₁−pⱼ₋₁)/2 and pⱼ₊₁−2pⱼ+pⱼ₋₁ at interior knots, zero for both at either end, then constant continuation. The potential change has compact support even when the right height is nonzero.

- **Score.** Unit neutral incidence from the left. T = |tₙₙ|² is the fraction of classical master flux leaving in the right neutral channel. Total reflection and both other outgoing channels count against the score. The plotted stressed curve takes a pointwise minimum across the current scenarios, which need not all have the same worst signs.
- **Objective.** J = ∫(g′)² dx = pᵀGp, integrated exactly for the polynomial basis by a five-point Gauss rule per cell up to roundoff. For fixed last knot a, Cauchy gives J ≥ (s★ a)²/40. In this spline space J ≥ a²/(G⁻¹)₈₈. At exact nominal threshold match a = 1 the latter bound is 0.00289623, before imposing any positive-frequency constraints.
- **Offline fit.** On 71 frequencies k = 0.01:0.002:0.15, target 0.9901 including a small design margin. Minimize J with SLSQP, restricting each height to [−0.45,1.45] and optionally fixing the nominal last knot at 1. Start with 11 nominal frequency constraints. Solve, rescan the nominal design and all 256 sign vectors if the radius is nonzero, add up to three violating scenarios per local dip, repeat. The last knot is also perturbed in the matched design. This is a local search. Gradients differentiate the assembled complex symmetric banded matrix as in [Resonance Designer](https://github.com/agent-axiom/blackhole/blob/main/site/designer/METHODS.md).
- **Numerical validation.** Freeze the eight heights. Double the number of quadratic elements from 160 to 320 and refine the tail grid density by 15%. Raise E from 90 to 130 at the truncation points z = ±log(E/k), where z = log(r−1). On 561 frequencies recompute the nominal profile, every corner and 64 uniform draws in the box (seed 270101). The full sweep uses block elimination with independent banded checks. At selected points we also solve the whole truncated first-order problem in (Y,QgY/k) by adaptive collocation. Over ten cases the maximum absolute discrepancy was 1.50 × 10⁻⁸ at E = 130, and 5.31 × 10⁻⁷ with the second solver extended to E = 180.

## What the browser computes

The live search uses the 71-point exterior cache of Resonance Designer. A Web Worker scores reference profiles and the stored low-slope seeds, estimates local slopes of adverse spectra by finite differences, and projects toward smaller J subject to linearized transmission constraints. Candidate steps are evaluated with the actual interior solver. The search aims up to 0.009 percentage points above the requested floor (capped at 99.99%). The final score uses the original target, the specified frequency indices and all signed corners plus the nominal profile, or only the nominal profile at zero error. An unsuccessful run is not an impossibility result. Online candidates need not coincide with offline fits.

The lower panel solves a **different discretization** for the current nominal profile at any one of the 71 frequencies, regardless of the search interval. The rows show Re[u exp(−i phase)] with a common visual scale. Dot size increases with mass per length. Transverse springs link strings 1–2 and 2–3. Displayed flux comes from the normalized outgoing channel, not the displacement of a single string. Exported rows contain the three mass densities P, two coupling densities c and three complex displacements. These are densities before quadrature, distinct from the lumped values in the reference parts list.

## Passive interior and component errors

Write Y = D u with D = exp(g) diag(−10/r, −10, √6). The interior becomes three strings with mass densities equal to their respective tensions and positive connecting springs. At each end transform the *entire* outgoing map including the normal derivative of D. These maps model the unchanged exterior; the apparatus is not a standalone finite chain with free ends.

For segment length h = 40/N, use rightward springs P(midpoint)/h and trapezoidal nodal masses and lateral stiffnesses, with half weight at the two ends. The stiffness has zero row sums before attaching the leads. For the ±0.01 fitted profile the largest discrepancy versus the refined master solver across 74 frequencies falls from 1.94 × 10⁻⁵ at N = 80 to 7.72 × 10⁻⁸ at N = 1280. The solvers share tail maps, not their interior equations.

A separate test perturbs 64 coefficients: in each of eight spatial cells, independently scale three nodal mass families, three longitudinal spring families and two lateral spring families. Use 64 uniform random arrays (seed 1027), reusing the same arrays at increasing relative error. Internal boundary nodes belong to the cell on the right. Keep the exterior maps fixed. At N = 320 the tested frequencies are the original 71 plus k = 0.105, 0.10525 and 0.10550.

| Relative error | Trials at or above 99% | Lowest T |
|---|---:|---:|
| ±1% | 64 / 64 | 99.0654% |
| ±2% | 63 / 64 | 98.9728% |
| ±5% | 44 / 64 | 98.3309% |

The component test breaks the common scaling of the profile model. A ±0.01 absolute height error is **not** equivalent to ±1% component error. No statistical reliability or worst-case guarantee follows from these counts. The nominal minimum and every finite scenario test can miss dips between samples. The work does not establish a gravitational source, a traversable path or quantum information transfer.

## Reproduce from the experiment archive

Run in a fresh extraction. Tested with Python 3.12, NumPy 2.3.5, SciPy 1.17.0, Matplotlib 3.10.8 and Node.js. Set OPENBLAS_NUM_THREADS=1 and OMP_NUM_THREADS=1 for parallel runs. The reference cache kernel.js and previous profiles.csv are included. Remove any regenerated NPZ caches before changing grids or coefficients.

~~~sh
python exterior.py
python dense.py
python optimize.py
python validate.py
python crosscheck.py
python strings.py
python blueprint.py
python figure.py
~~~

Skip optimize.py to validate the archived candidates unchanged. Floating-point differences in the local fit can alter the active set. Reference design names are nominal, robust, matched, wide and previous. The chain table's uncoupled_control denotes zero added control, still with three coupled fields.

| File | Content |
|---|---|
| candidates.json, profiles.csv | Current fits and previous reference profiles |
| summary.csv, spectra.csv | All validation minima, pointwise envelopes and corner IDs (binary order, first height most significant, zero means minus) |
| crosscheck.csv | Two boundary cutoffs, ten cases each |
| chains.csv, components.csv | Lattice convergence and independent component trials |
| ladder.csv | Dimensionless lumped coefficients at 161 nodes, for the offline robust fit |
| comparison.pdf | Vector plot based on these tables |

The live interface and its separate search code are [in the public repository](https://github.com/agent-axiom/blackhole/tree/main/site/autopilot). Related approaches include the [graph ground-state transform](https://doi.org/10.1007/978-3-030-81459-5) and [scenario-based optical design](https://doi.org/10.1364/OME.9.000469). The specific chain coefficients follow by substitution in the stated equations. No claim of priority is made.

ChatGPT (OpenAI) assisted with derivations, programming, literature review and drafting. Awaiting author verification and independent review.
