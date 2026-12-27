# Counting negative modes of a three-channel wormhole-mouth operator

Dmitry Kosarevsky · Independent Researcher · 27 December 2026
[Interactive figure](https://blackhole.kosarevsky.dev/stability/) · Research draft, not peer reviewed.

## Reproduction

Use Python 3.12 in an isolated environment. Unzip the archive into a fresh
directory. The two numerical scripts regenerate the CSVs in place. Keep
the archive for comparison.

```sh
python -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python check.py
.venv/bin/python spectrum.py
.venv/bin/python count.py
```

Read NOTES.md for the finite-element grids, sensitivity checks and table
selection. The CSV parameter c equals b on the section a=1. The logarithmic
mesh coordinate used by the scripts is the negative of z below. All numbers
are dimensionless. Count eigenvalues strictly below zero, with multiplicity.

## Model

Use the constant symmetrizer and matrices in
[Sadhukhan v2](https://arxiv.org/html/2610.09847v2), Eqs. (7.17)–(7.19), (7.25),
at unit extremal radius and gravitational length. Set f=(1−1/r)²,
x=r+2 log(r−1)−1/(r−1) on 1<r<∞, L=ℓ(ℓ+1), μ=√(L−2), s=√(LM).
Assume integer ℓ≥2, finite q,M>0 and real a,b. Multiply only the added
off-diagonal entries in (7.19) by a and the added diagonal entry by b.
For H=−∂²ₓ+V on the whole line, in symmetric variables V is f/r² times

```
[ L−6/r+4/r²        −2μ/r                aμs/(qr)         ]
[ −2μ/r              L+4/r²              s(1−2a/(qr²))    ]
[ aμs/(qr)           s(1−2a/(qr²))       M+b s²/(q²r²)    ].
```

Define d=(a²−b)LM/q² and
d*=1/4+M[(4L²+L)a²/q²+16La/q+4L+9]/(4L−3)².
The proposed classification is zero for d≤0, one for 0<d≤d*, and
infinitely many for d>d*. The undeformed matrix (1,1) and the fully
omitted correction (0,0) both give d=0. The mixed choice (1,0) is a
diagnostic, not the original author's numerical setup.

## Checking the argument

Write w(r)=(μ,−2/r,as/(qr)), v=(0,√L,√M), and Q=∂ₓ+diag(f/r,0,0).
The form is the integral of |Qu|²+(f/r²)(|w·u|²+|v·u|²)−d(f/r⁴)|u₃|².
Cutting off the known zero solution, generalized to a, gives a limiting
form numerator −dL/3. This proves existence for d>0, not the count.

For the upper bound use z=−log(r−1), t=1/(1+exp z), m=√[t(1−t)³],
φ=m(ru₁,u₂,u₃), A=∂z+1/2−2t. This preserves the form index on compact
test functions, not their L² norms. Direct substitution yields the integral
over z of |Aφ|²+φ†Cφ plus the nonnegative term
[(1−t)⁻²−1](|Aφ₂|²+|Aφ₃|²+|v·φ|²), with C=w(1)w(1)ᵀ+vvᵀ−d e₃e₃ᵀ.
For d>0, C has one negative eigenvalue λ with unit eigenvector e; λ≥−1/4
iff d≤d* by the Schur complement of C+I/4. Set g=eᵀφ. One constraint
∫mg=0 allows the compact primitive p=−(∫ from −∞ to z of mg)/m, so A*p=g.
Since AA*=−∂²z+1/4+2t², ||p||≤2||g|| and ||Ag||≥||g||/2. Thus at most
one negative direction survives for λ≥−1/4. For λ<−1/4, translate a
wide compact bump along e to z→+∞. The extra term vanishes, and the form
tends to ||g′||²+(λ+1/4)||g||²<0. Disjoint translates yield infinite index.

This is a reduced model with a fixed extremal background. Physical screening
satisfies M=αq². In particular q=3 illustrates the mathematics outside the
large-flux regime. The count says nothing definitive about the complete
geometry or transmission of quantum information. AI assistance (OpenAI
ChatGPT, GPT-6.3 Astra) was used in this revision for mathematics, code,
literature comparison and writing. The numerical data are solver outputs.
