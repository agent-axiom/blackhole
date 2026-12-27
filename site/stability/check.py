"""Exact algebra: transcribe the UNSYMMETRIZED source and test both reductions."""
import sympy as s

r, L, mu, M, q, t = s.symbols("r L mu M q t", positive=True)
a, b = s.symbols("a b", real=True)
f = (1-1/r)**2
h = s.sqrt(L*M)
d = (a*a-b)*L*M/q**2
e = s.Matrix([0, 0, 1])
P = e*e.T

# Sadhukhan v2, (7.18)-(7.19), r_e = GM_BH = 1. a,b are diagnostic multipliers.
V0 = s.Matrix([[L*r-6+4/r, -2, 0], [-2*mu**2, L*r+4/r, L*M*r], [0, r, M*r]])
delta = s.Matrix([[0, 0, a*L*M], [0, 0, -2*a*L*M/r],
                  [a*mu**2, -2*a/r, b*L*M/(q*r)]])/q
S = s.diag(mu, 1, h)
V = (f/r**3)*S*(V0+delta)*S.inv()
v = s.Matrix([0, s.sqrt(L), s.sqrt(M)])
w = s.Matrix([mu, -2/r, a*h/(q*r)])
W = s.diag(f/r, 0, 0)
u = s.Matrix([-(2+a*L/q)*s.sqrt(M)/(mu*r), -s.sqrt(M), s.sqrt(L)])


def zero(name, expr):
    items = list(expr) if isinstance(expr, s.MatrixBase) else [expr]
    for x in items:
        residual = s.factor(s.simplify(x).subs(mu, s.sqrt(L-2)))
        if residual != 0:
            raise ArithmeticError((name, residual))
    print("OK", name)


zero("constant symmetrizer", V - V.T)
zero("factorization", V - (W*W-f*W.diff(r)+f/r**2*(w*w.T+v*v.T)-d*f/r**4*P))
zero("resonant differential equation", -f*(f*u.diff(r)).diff(r)+V.subs(b, a*a)*u)
zero("three null constraints", (f*u.diff(r)+W*u).col_join(w.T*u).col_join(v.T*u))
zero("cutoff numerator limit", s.integrate(-d*u[2]**2/r**4, (r, 1, s.oo))+d*L/3)

# Independent congruence on the original form, after integrating the mixed term.
T = s.diag(1-t, 1, 1)
k = t*(1-t)
rho = t*(1-t)**3
wa = w.subs(r, 1)
D = s.diag(1, (1-t)**-2, (1-t)**-2)


def dz(g):
    return -k*g.diff(t)


zero("gradient coefficients", k*T*T-rho*D)
zero("matrix in log radius", T*V.subs(r, 1/(1-t))*T/k-T*dz(k*dz(T))
     -rho*(wa*wa.T+v*v.T/(1-t)**2-d*P))
U = -dz(rho)/(2*rho)
zero("partner potential", U**2+dz(U)-s.Rational(1, 4)-2*t**2)
K = wa*wa.T+v*v.T+s.eye(3)/4
star = s.Rational(1, 4)+M*((4*L**2+L)*a**2/q**2+16*L*a/q+4*L+9)/(4*L-3)**2
zero("Schur complement", K.det()-star*K[:2, :2].det())
for flux, expected in [(3, s.Rational(95, 144)), (20, -s.Rational(3329, 441))]:
    zero(f"second boundary q={flux}", (a*a-star*q*q/(L*M)).subs(
        {a: 1, L: 6, M: 6, q: flux})-expected)
