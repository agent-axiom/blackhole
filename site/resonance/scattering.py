"""Three-channel classical master scattering at one extremal magnetic mouth.

The operator is the symmetrized system in docs/neutral-mouth-theorem.md,
from Sadhukhan, arXiv:2610.09847v1, equations (5.20)--(5.22).
All fluxes are Wronskian/master fluxes, not a physical one-particle norm.
Control: Q_s = Q - g' I. All reported limits apply to this reduced model.
The unmodified scattering engine is based on the project's neutral-mouth code.

The BVP uses z=log(r-1), the state (Y, Y_x/k), and an explicit real split.
Inverse-square endpoint reference functions retain all three channels.
"""

from __future__ import annotations

from typing import Any

import numpy as np
from scipy.integrate import solve_bvp
from scipy.special import hankel1e


def _parameters(ell: int, screening: float) -> tuple[float, float]:
    if isinstance(ell, (bool, np.bool_)) or not isinstance(ell, (int, np.integer)):
        raise ValueError("Multipole ell must be an integer.")
    if not 2 <= ell <= 20:
        raise ValueError("This implementation supports 2 <= ell <= 20.")
    if isinstance(screening, (bool, np.bool_)) or not np.isfinite(screening):
        raise ValueError("Screening M must be finite and positive.")
    if not 1e-8 <= screening <= 1e4:
        raise ValueError("This implementation supports 1e-8 <= M <= 1e4.")
    return float(ell*(ell+1)), float(screening)


def geometry(z: np.ndarray | float) -> tuple[np.ndarray, ...]:
    """Return r, f, dx/dz, x without subtracting nearly equal r and 1."""
    values = np.asarray(z, dtype=float)
    if not np.isfinite(values).all() or np.any(np.abs(values) > 40):
        raise ValueError("Log-radius must be finite with |z| <= 40.")
    offset = np.exp(values)
    radius = 1+offset
    f = (offset/radius)**2
    jacobian = offset+2+1/offset
    tortoise = 1+offset+2*values-1/offset
    return radius, f, jacobian, tortoise


def potential(z: np.ndarray | float, ell: int, screening: float) -> np.ndarray:
    """Real symmetric V, with shape (3,3)+shape(z)."""
    angular, mass = _parameters(ell, screening)
    radius, f, _, _ = geometry(z)
    result = np.zeros((3, 3)+radius.shape)
    result[0, 0] = angular/radius**2-6/radius**3+4/radius**4
    result[1, 1] = angular/radius**2+4/radius**4
    result[2, 2] = mass/radius**2
    result[0, 1] = result[1, 0] = -2*np.sqrt(angular-2)/radius**3
    result[1, 2] = result[2, 1] = np.sqrt(angular*mass)/radius**2
    return result*f


def factorization_terms(
    z: np.ndarray | float, ell: int, screening: float,
) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Return W, W_x and B>=0 in V=W^2-W_x+B."""
    angular, mass = _parameters(ell, screening)
    radius, f, _, _ = geometry(z)
    df_dr = 2*np.exp(np.asarray(z))/radius**3
    w = np.zeros((3, 3)+radius.shape)
    wx = np.zeros_like(w)
    w[0, 0] = f/radius
    wx[0, 0] = f*(df_dr/radius-f/radius**2)
    first = np.zeros((3,)+radius.shape)
    second = np.zeros_like(first)
    first[0], first[1] = np.sqrt(angular-2), -2/radius
    second[1], second[2] = np.sqrt(angular), np.sqrt(mass)
    positive = f/radius**2*(
        np.einsum('i...,j...->ij...', first, first)
        + np.einsum('i...,j...->ij...', second, second)
    )
    return w, wx, positive


def zero_mode(
    z: np.ndarray | float, ell: int, screening: float,
    derivative: int = 0,
) -> np.ndarray:
    """Exact bounded resonance and its first/second tortoise derivatives."""
    angular, mass = _parameters(ell, screening)
    if derivative not in (0, 1, 2):
        raise ValueError("Derivative order must be 0, 1 or 2.")
    radius, f, _, _ = geometry(z)
    result = np.zeros((3,)+radius.shape)
    coefficient = -2*np.sqrt(mass/(angular-2))
    if derivative == 0:
        result[0] = coefficient/radius
        result[1], result[2] = -np.sqrt(mass), np.sqrt(angular)
    elif derivative == 1:
        result[0] = -coefficient*f/radius**2
    else:
        df_dr = 2*np.exp(np.asarray(z))/radius**3
        result[0] = coefficient*(2*f*f/radius**3-f*df_dr/radius**2)
    return result


def endpoint_matrices(ell: int, screening: float) -> tuple[np.ndarray, np.ndarray]:
    angular, mass = _parameters(ell, screening)
    left = np.array([
        [angular-2, -2*np.sqrt(angular-2), 0],
        [-2*np.sqrt(angular-2), angular+4, np.sqrt(angular*mass)],
        [0, np.sqrt(angular*mass), mass],
    ])
    right = np.array([
        [angular, 0, 0],
        [0, angular, np.sqrt(angular*mass)],
        [0, np.sqrt(angular*mass), mass],
    ])
    return left, right


def endpoint_bases(
    ell: int, screening: float,
) -> tuple[tuple[np.ndarray, np.ndarray], tuple[np.ndarray, np.ndarray]]:
    """Ascending eigenvalues and orthonormal columns, neutral channel first.

    The two neutral eigenvectors point along the analytic resonance at
    their respective endpoints. Other eigenvector signs are fixed by
    requiring the largest-magnitude component to be positive.
    """
    angular, mass = _parameters(ell, screening)
    left, _ = endpoint_matrices(ell, screening)
    neutral_left = np.array([
        -2*np.sqrt(mass/(angular-2)), -np.sqrt(mass), np.sqrt(angular),
    ])
    neutral_left /= np.linalg.norm(neutral_left)
    bright_first = np.array([np.sqrt(angular-2), -2, 0])/np.sqrt(angular+2)
    bright_second = np.cross(neutral_left, bright_first)
    bright = np.column_stack((bright_first, bright_second))
    _, rotation = np.linalg.eigh(bright.T @ left @ bright)
    bright = bright @ rotation
    for column in range(2):
        index = np.argmax(np.abs(bright[:, column]))
        if bright[index, column] < 0:
            bright[:, column] *= -1
    left_basis = np.column_stack((neutral_left, bright))
    upper = (2*angular+2+mass+np.sqrt((mass-2)**2+16*angular))/2
    lower = (angular*(angular-2)+(angular+2)*mass)/upper
    left_values = np.array([0., lower, upper])
    norm = np.sqrt(angular+mass)
    right_basis = np.column_stack((
        np.array([0, -np.sqrt(mass), np.sqrt(angular)])/norm,
        np.array([1., 0, 0]),
        np.array([0, np.sqrt(angular), np.sqrt(mass)])/norm,
    ))
    return (left_values, left_basis), (np.array([0., angular, angular+mass]), right_basis)


def hankel_reference(
    eigenvalues: np.ndarray, k: float, x: float, side: int,
) -> tuple[np.ndarray, np.ndarray]:
    """Outgoing inverse-square reference h and its derivative with respect to x.

    h approaches exp(i*k*abs(x)) and has outgoing flux side*k. Its
    logarithmic derivative uses the exact Hankel Wronskian for the
    imaginary part. This avoids subtracting large near-real derivatives
    when an endpoint lies inside a centrifugal reference barrier.
    """
    values = np.asarray(eigenvalues, dtype=float)
    if values.ndim != 1 or not np.isfinite(values).all() or np.any(values < 0):
        raise ValueError("Reference eigenvalues must form a finite nonnegative vector.")
    if not np.isfinite(k) or k <= 0 or not np.isfinite(x) or x == 0:
        raise ValueError("References require k>0 and a finite nonzero endpoint.")
    if side not in (-1, 1) or np.sign(x) != side:
        raise ValueError("Endpoint side must be -1 or +1 and agree with sign(x).")
    order = np.sqrt(0.25+values)
    argument = k*abs(x)
    scaled = hankel1e(order, argument)
    scaled_derivative = (hankel1e(order-1, argument)-hankel1e(order+1, argument))/2
    phase = np.exp(1j*(argument+np.pi*order/2+np.pi/4))
    h = np.sqrt(np.pi*argument/2)*phase*scaled
    derivative_ratio = scaled_derivative/scaled+1/(2*argument)
    log_derivative = side*k*(derivative_ratio.real+1j/np.abs(h)**2)
    hp = log_derivative*h
    if not np.isfinite(h).all() or not np.isfinite(hp).all():
        raise FloatingPointError("Inverse-square reference exceeds float64 range.")
    return h, hp


def control(z, s, half_width):
    """Return g, g' and g'' with derivatives in x, not log radius."""
    x = geometry(z)[3]
    u = np.clip(0.5 + (x - 1)/(2*half_width), 0., 1.)
    g = s * u**3 * (10 - 15*u + 6*u*u)
    gp = 30*s*u**2*(1-u)**2/(2*half_width)
    gpp = 60*s*u*(1-u)*(1-2*u)/(2*half_width)**2
    return g, gp, gpp


def tuned_potential(z, ell, screening, strength, half_width=10.):
    v = potential(z, ell, screening)
    r, f = geometry(z)[:2]
    _, gp, gpp = control(z, strength, half_width)
    v[0,0] -= 2*gp*f/r
    v[np.arange(3),np.arange(3)] += gp*gp+gpp
    return v


def match(ell, screening):
    L, M = _parameters(ell, screening)
    return .5*np.log1p(4*M/((L-2)*(L+M)))


def threshold_prediction(
    ell: int, screening: float, incident_side: str = 'left', strength: float = 0.,
) -> dict[str, Any]:
    """Threshold law for a compact transition, derived in the accompanying draft."""
    angular, mass = _parameters(ell, screening)
    if incident_side not in ('left', 'right'):
        raise ValueError("Incident side must be 'left' or 'right'.")
    reflection = np.tanh(match(ell, screening)-strength)
    transmission = np.sqrt(1-reflection**2)
    return {
        'status': 'threshold_limit_research_draft',
        'neutral_reflection_amplitude': reflection if incident_side == 'left' else -reflection,
        'neutral_transmission_amplitude': float(transmission),
        'Tneutral': float(transmission**2),
    }


def _real_matrix(matrix: np.ndarray) -> np.ndarray:
    return np.block([[matrix.real, -matrix.imag], [matrix.imag, matrix.real]])


def unpack_solution(solution: Any, z: np.ndarray | float) -> tuple[np.ndarray, np.ndarray]:
    """Return complex Y and Y_x/k from a real-split BVP solution."""
    values = solution.sol(z)
    complex_values = values[:6]+1j*values[6:]
    return complex_values[:3], complex_values[3:]


def normalized_flux(solution: Any, z: np.ndarray | float) -> np.ndarray:
    """Conserved master current divided by the incoming amplitude-one flux k."""
    value, derivative_over_k = unpack_solution(solution, z)
    return np.imag(np.sum(value.conj()*derivative_over_k, axis=0))


def scatter(
    ell: int, screening: float, k: float, extent: float = 40,
    tol: float = 2e-7, previous: Any = None, incident_side: str = 'left',
    max_nodes: int = 60000, strength: float = 0., half_width: float = 10.,
) -> tuple[dict[str, Any], Any]:
    """Solve neutral-incidence classical scattering with all outgoing channels.

    Returns a JSON-serializable record and the SciPy solution. Unit incoming
    amplitude has master flux magnitude k; all reported ratios divide by
    that incoming flux. Endpoint-reference error is separate from solver
    tolerance and must be assessed by increasing extent.
    """
    _parameters(ell, screening)
    if isinstance(k, (bool, np.bool_)) or not np.isfinite(k) or not 1e-7 <= k <= 1:
        raise ValueError("This implementation supports 1e-7 <= k <= 1.")
    if not np.isfinite(extent) or not 8 <= extent <= 200:
        raise ValueError("This implementation supports 8 <= extent <= 200.")
    if not np.isfinite(tol) or not 1e-10 <= tol <= 1e-3:
        raise ValueError("Solver tolerance must lie between 1e-10 and 1e-3.")
    if incident_side not in ('left', 'right'):
        raise ValueError("Incident side must be 'left' or 'right'.")
    if isinstance(max_nodes, bool) or not isinstance(max_nodes, int) or max_nodes < 601:
        raise ValueError("max_nodes must be an integer of at least 601.")
    bound = float(np.log(extent/k))
    from scipy.optimize import brentq
    if not (np.isfinite(strength) and np.isfinite(half_width) and 0 < half_width
            < 2*(bound + np.sinh(bound))):
        raise ValueError("Control must fit inside the computational domain.")
    edge = brentq(lambda z: 2*(z+np.sinh(z))-half_width,0.,bound)
    grid = np.unique(np.r_[np.linspace(-bound, bound, 601), -edge, edge])
    _, _, _, endpoints = geometry(grid[[0, -1]])
    (left_values, left_basis), (right_values, right_basis) = endpoint_bases(ell, screening)
    left_h, left_hp = hankel_reference(left_values, k, float(endpoints[0]), -1)
    right_h, right_hp = hankel_reference(right_values, k, float(endpoints[1]), 1)
    left_log = (left_basis*(left_hp/left_h)) @ left_basis.T
    right_log = (right_basis*(right_hp/right_h)) @ right_basis.T
    incoming_left = np.zeros(3, dtype=complex)
    incoming_right = np.zeros(3, dtype=complex)
    drive_left = np.zeros(3, dtype=complex)
    drive_right = np.zeros(3, dtype=complex)
    if incident_side == 'left':
        incoming_left = left_basis[:, 0]*left_h[0].conjugate()
        derivative = left_basis[:, 0]*left_hp[0].conjugate()
        drive_left = derivative-left_log@incoming_left
    else:
        incoming_right = right_basis[:, 0]*right_h[0].conjugate()
        derivative = right_basis[:, 0]*right_hp[0].conjugate()
        drive_right = derivative-right_log@incoming_right

    def complex_rhs(z: np.ndarray, y: np.ndarray) -> np.ndarray:
        _, _, jacobian, _ = geometry(z)
        operator = tuned_potential(z, ell, screening, strength, half_width)
        return np.vstack((
            k*y[3:]*jacobian,
            (np.einsum('ijm,jm->im', operator, y[:3])-k*k*y[:3])*jacobian/k,
        ))

    def rhs(z: np.ndarray, y: np.ndarray) -> np.ndarray:
        value = complex_rhs(z, y[:6]+1j*y[6:])
        return np.vstack((value.real, value.imag))

    def rhs_jacobian(z: np.ndarray, y: np.ndarray) -> np.ndarray:
        _, _, jacobian, _ = geometry(z)
        matrix = np.zeros((6, 6, z.size))
        identity = np.eye(3)[:, :, None]
        matrix[:3, 3:] = identity*(k*jacobian)
        matrix[3:, :3] = (tuned_potential(z, ell, screening, strength, half_width)-k*k*identity)*jacobian/k
        result = np.zeros((12, 12, z.size))
        result[:6, :6] = result[6:, 6:] = matrix
        return result

    def boundary(a: np.ndarray, b: np.ndarray) -> np.ndarray:
        left = a[:6]+1j*a[6:]
        right = b[:6]+1j*b[6:]
        residual = np.r_[
            left[3:]-left_log@left[:3]/k-drive_left/k,
            right[3:]-right_log@right[:3]/k-drive_right/k,
        ]
        return np.r_[residual.real, residual.imag]

    left_boundary = np.zeros((6, 6), dtype=complex)
    right_boundary = np.zeros_like(left_boundary)
    left_boundary[:3, :3], left_boundary[:3, 3:] = -left_log/k, np.eye(3)
    right_boundary[3:, :3], right_boundary[3:, 3:] = -right_log/k, np.eye(3)
    left_boundary, right_boundary = _real_matrix(left_boundary), _real_matrix(right_boundary)

    def boundary_jacobian(a: np.ndarray, b: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        return left_boundary, right_boundary

    guess = np.zeros((12, grid.size))
    if previous is not None:
        if not callable(getattr(previous, 'sol', None)):
            raise ValueError("Previous solution must expose a callable sol interpolant.")
        guess = previous.sol(grid)
        if guess.shape != (12, grid.size) or not np.isfinite(guess).all():
            raise ValueError("Previous solution produced an invalid initial guess.")
    solution = solve_bvp(
        rhs, boundary, grid, guess, fun_jac=rhs_jacobian,
        bc_jac=boundary_jacobian, tol=tol, bc_tol=1e-11, max_nodes=max_nodes,
    )
    max_residual = float(np.max(solution.rms_residuals))
    if not solution.success:
        raise RuntimeError(
            f"Mouth BVP failed for ell={ell}, M={screening}, k={k}, "
            f"extent={extent}, tol={tol}: {solution.message}; "
            f"nodes={solution.x.size}, max_residual={max_residual:.6g}"
        )
    value, _ = unpack_solution(solution, grid[[0, -1]])
    outgoing_left = (left_basis.T @ (value[:, 0]-incoming_left))/left_h
    outgoing_right = (right_basis.T @ (value[:, 1]-incoming_right))/right_h
    if incident_side == 'left':
        reflected, transmitted, sign = outgoing_left, outgoing_right, 1
    else:
        reflected, transmitted, sign = outgoing_right, outgoing_left, -1
    reflection = float(np.vdot(reflected, reflected).real)
    transmission = float(np.vdot(transmitted, transmitted).real)
    neutral = float(abs(transmitted[0])**2)
    conversion = float(np.sum(np.abs(reflected[1:])**2)+np.sum(np.abs(transmitted[1:])**2))
    interior_grid = np.sort(np.r_[solution.x, (solution.x[:-1]+solution.x[1:])/2])
    interior_flux = normalized_flux(solution, interior_grid)
    prediction = threshold_prediction(ell, screening, incident_side, strength)
    record = {
        'strength': strength, 'half_width': half_width,
        'ell': int(ell), 'screening': float(screening), 'M': float(screening),
        'k': float(k), 'extent': float(extent), 'tol': float(tol),
        'incident_side': incident_side,
        'incoming_amplitude': 1.0, 'incoming_master_flux_magnitude': float(k),
        'scope': 'classical_conservative_master_flux_not_a_quantum_state_fidelity',
        'success': True, 'message': str(solution.message),
        'nodes': int(solution.x.size), 'iterations': int(solution.niter),
        'max_residual': max_residual,
        'boundary_residual': float(np.max(np.abs(boundary(solution.y[:, 0], solution.y[:, -1])))),
        'endpoint_x': endpoints.tolist(),
        'left_tail_eigenvalues': left_values.tolist(),
        'right_tail_eigenvalues': right_values.tolist(),
        'r': [[float(a.real), float(a.imag)] for a in reflected],
        't': [[float(a.real), float(a.imag)] for a in transmitted],
        'R': reflection, 'T': transmission, 'Tneutral': neutral, 'Tnn': neutral,
        'conversion': conversion,
        'reflected_conversion': float(np.sum(np.abs(reflected[1:])**2)),
        'transmitted_conversion': float(np.sum(np.abs(transmitted[1:])**2)),
        'flux_error': float(reflection+transmission-1),
        'max_interior_flux_error': float(np.max(np.abs(interior_flux-sign*transmission))),
        'threshold_prediction': prediction, 'T0': prediction['Tneutral'],
        'endpoint_error_status': 'requires_extent_refinement_separately_from_flux_and_solver_residual',
    }
    if not np.isfinite([reflection, transmission, neutral, conversion, record['max_interior_flux_error']]).all():
        raise FloatingPointError("Mouth BVP returned nonfinite scattering observables.")
    return record, solution
