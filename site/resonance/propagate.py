"""Sixth-order implicit Gauss collocation, assembled as a banded boundary problem.

The transfer on each short interval is local. Never propagate across the
full barrier by multiplying a long string of transfer matrices.
"""
import numpy as np
from scipy.linalg import solve_banded
from scipy.optimize import brentq
from scattering import (tuned_potential, geometry, match, endpoint_bases, control,
                        hankel_reference, zero_mode)

SQ = np.sqrt(15.)
A = np.array([[5/36, 2/9-SQ/15, 5/36-SQ/30],
              [5/36+SQ/24, 2/9, 5/36-SQ/24],
              [5/36+SQ/30, 2/9+SQ/15, 5/36]])
C = A.sum(axis=1)
B = np.array([5/18,4/9,5/18])
STAR = match(2,100)
XS = np.arange(-360,361,3)+1
def zx(y):
    return brentq(lambda z:2*(z+np.sinh(z))-y, -25.,25.)
ZP = np.array([zx(x-1) for x in XS])


def mesh(k,width,extent,refine,field):
    end = np.log(extent/k)
    # Uniform spacing in log radius plus a cap on the phase change.
    q = lambda z: z + .65*k*(z*2 + 2*np.sinh(z))
    t = np.linspace(-q(end),q(end),2*int(np.ceil(q(end)*22*refine))+1)
    z = np.interp(t, q(np.linspace(-end,end,500)), np.linspace(-end,end,500))
    for _ in range(4):
        z -= (q(z)-t)/(1+.65*k*(2+2*np.cosh(z)))
    e = zx(width)
    if field and end<=ZP[-1]:
        raise ValueError("The plotted field must lie inside the endpoint grid")
    z = np.sort(np.r_[z,-e,e,ZP if field else []])
    return z[np.r_[True,np.diff(z)>1e-11]]


def steps(z,k,s,width,tau=0.):
    # State is (Y,dY/dz). Differentiate x(z) exactly.
    h = np.diff(z)
    nodes = z[:-1,None]+h[:,None]*C
    J = geometry(nodes)[2]
    V = tuned_potential(nodes,2,100,s,width).transpose(2,3,0,1)
    if tau:
        F, Fx, _ = control(nodes,1.,width)
        V[:,:,2,2] += tau*np.exp(-2*s*F)*Fx/6
    M = np.zeros((len(h),3,6,6))
    M[:,:,:3,3:] = np.eye(3)
    M[:,:,3:,:3] = J[:,:,None,None]**2*(V-k*k*np.eye(3))
    M[:,:,3:,3:] = np.tanh(nodes[:,:,None,None]/2)*np.eye(3)
    M *= h[:,None,None,None]
    # Stage increments K_i=h M_i(Y+sum_j a_ij K_j), here M already includes h.
    L = np.einsum('ij,niab->niajb', A,M).reshape(-1,18,18)
    K = np.linalg.solve(np.eye(18)-L,M.reshape(-1,18,6))
    return np.eye(6)+np.einsum('i,niab->nab',B,K.reshape(-1,3,6,6))


def solve(k,gain,width=10.,extent=60.,refine=1,field=False,tau=0.):
    z = mesh(k,width,extent,refine,field)
    matrices = steps(z,k,gain*STAR,width,tau)
    n = len(z)*6
    ab = np.zeros((17,n),complex)
    rhs = np.zeros(n,complex)
    offsets = np.arange(0,n-6,6)
    for i in range(6):
        for j in range(6):
            ab[8+3+i-j,offsets+j] = -matrices[:,i,j]
        ab[8-3,offsets+6+i] = 1
    tails = []
    for side,(ev,U) in zip((-1,1),endpoint_bases(2,100)):
        q = 0 if side==-1 else -1
        _,_,jac,x = geometry(z[q])
        w,dw = hankel_reference(ev,k,float(x),side)
        D = (U*(dw/w))@U.T
        H = np.column_stack((-jac*D,np.eye(3)))
        col,row = (0,0) if side==-1 else (n-6,n-3)
        for i in range(3):
            for j in range(6):
                ab[8+row+i-col-j,col+j]=H[i,j]
        if side==-1:
            inc = U[:,0]*w[0].conjugate()
            rhs[:3] = jac*(U[:,0]*dw[0].conjugate()-D@inc)
        tails.append((U,w))
    y = solve_banded((8,8),ab,rhs,overwrite_ab=True).reshape(-1,6)
    r = (tails[0][0].T@(y[0,:3]-inc))/tails[0][1]
    t = (tails[1][0].T@y[-1,:3])/tails[1][1]
    T,R = np.sum(abs(t)**2),np.sum(abs(r)**2)
    flux = np.sum((y[:,:3].conj()*y[:,3:]).imag,axis=1)/(k*geometry(z)[2])
    row = [gain,k,width,extent,refine,abs(t[0])**2,R,T,r[0].real,r[0].imag,t[0].real,t[0].imag,
           R+T-1,np.max(abs(flux-T)),np.sum(abs(t[1:])**2+abs(r[1:])**2),len(z)]
    wave = None
    if field:
        ids = np.searchsorted(z,ZP-1e-10)
        assert np.max(abs(z[ids]-ZP))<1e-9
        u = zero_mode(ZP,2,100)
        wave = np.sum(y[ids,:3].T*u,axis=0)/np.linalg.norm(u,axis=0)
    return row,wave
