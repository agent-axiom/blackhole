/* Resonance Designer: the exterior maps are fixed; the 3-channel interior is
 * solved anew for every edit. All products involving outgoing maps are
 * complex symmetric (transpose, not conjugate transpose). No fitted spectra. */
(() => {
  'use strict';
  const { k, N, base, star, tails, best, simple } = window.KERNEL;
  const h = 40 / N;
  if (!Number.isInteger(N) || N < 1 || base.length !== 2*N+1 || tails.length !== k.length) {
    throw new Error('Inconsistent interior mesh or boundary maps');
  }

  // Eight 5-unit segments in xi=x-1. Coefficients use local u in [0,1];
  // b,c encode the scaled first derivative and half the scaled curvature.
  function spline(p) {
    if (p.length !== 8 || !p.every(Number.isFinite)) throw new Error('Expected eight finite knot heights');
    const y = [0, ...p], a = [];
    for (let j = 0; j < 8; j++) {
      const b = j ? (y[j+1]-y[j-1])/2 : 0;
      const c = j ? (y[j+1]-2*y[j]+y[j-1])/2 : 0;
      const q = y[j+1]-y[j]-b-c;
      const r = (j < 7 ? (y[j+2]-y[j])/2 : 0)-b-2*c;
      const s = (j < 7 ? y[j+2]-2*y[j+1]+y[j] : 0)-2*c;
      a.push([y[j], b, c, 10*q-4*r+s/2, -15*q+7*r-s, 6*q-3*r+s/2]);
    }
    return a;
  }
  function curve(p, xi) {
    if (xi <= -20) return 0;
    if (xi >= 20) return p[7];
    const t = (xi+20)/5, j = Math.min(7, Math.floor(t)), u = t-j;
    const [a,b,c,d,e,f] = spline(p)[j];
    return a+u*(b+u*(c+u*(d+u*(e+u*f))));
  }

  // Symmetric 3x3 blocks are packed as 00,01,02,11,12,22. The imaginary
  // part follows the real part. Build V_g once, then subtract k² as needed.
  function potential(p) {
    const a = spline(p), v = new Float64Array(6*base.length);
    for (let i=0; i<base.length; i++) {
      const t = 4*i/N, j = Math.min(7, Math.floor(t)), u = t-j;
      const [,b,c,d,e,f] = a[j], row = base[i], m = 6*i;
      const gp = star/5*(b+u*(2*c+u*(3*d+u*(4*e+u*5*f))));
      const gpp = star/25*(2*c+u*(6*d+u*(12*e+u*20*f)));
      const shift = gp*gp+gpp;
      v[m] = row[0]+shift-2*gp*row[6];
      v[m+1] = row[1];
      v[m+2] = row[2];
      v[m+3] = row[3]+shift;
      v[m+4] = row[4];
      v[m+5] = row[5]+shift;
    }
    return v;
  }

  // Eliminate the local midpoint of a P2 element with Simpson quadrature.
  // B is the resulting real off-diagonal (left,right) block.
  function coupling(V, m, energy, B) {
    const u = h*h/8;
    const a=1+u*(V[m]-energy), b=u*V[m+1], c=u*V[m+2];
    const d=1+u*(V[m+3]-energy), e=u*V[m+4], f=1+u*(V[m+5]-energy);
    const A=d*f-e*e, D=c*e-b*f, G=b*e-c*d;
    const z=(4/(3*h))/(a*A+b*D+c*G), q=1/(3*h);
    B[0]=q-z*A; B[1]=-z*D; B[2]=-z*G;
    B[3]=q-z*(a*f-c*c); B[4]=-z*(b*c-a*e); B[5]=q-z*(a*d-b*b);
  }

  function minor(C, n, S, i, j, l, m) {
    C[n] = S[i]*S[j]-S[6+i]*S[6+j]-S[l]*S[m]+S[6+l]*S[6+m];
    C[6+n] = S[i]*S[6+j]+S[6+i]*S[j]-S[l]*S[6+m]-S[6+l]*S[m];
  }
  function inverse(S,C) {
    minor(C,0,S,3,5,4,4); minor(C,1,S,2,4,1,5); minor(C,2,S,1,4,2,3);
    minor(C,3,S,0,5,2,2); minor(C,4,S,1,2,0,4); minor(C,5,S,0,3,1,1);
    let re=0, im=0;
    for (let i=0;i<3;i++) {
      re += S[i]*C[i]-S[i+6]*C[i+6];
      im += S[i]*C[i+6]+S[i+6]*C[i];
    }
    const det = re*re+im*im;
    if (!(det>0) || !Number.isFinite(det)) throw new Error('Singular block in the scattering solve');
    re /= det; im /= det;
    for (let i=0;i<6;i++) {
      const x=C[i], y=C[i+6];
      C[i]=re*x+im*y; C[i+6]=re*y-im*x;
    }
  }

  // M = C B, evaluated separately for Re(C), Im(C).
  function multiply(C,B,M) {
    for (let t=0;t<2;t++) {
      const s=t*6, p=t*9;
      for (let r=0;r<3;r++) {
        const x=C[s+r], y=C[s+(r===0?1:r+2)], z=C[s+(r===0?2:r+3)];
        const i=p+3*r;
        M[i]   = x*B[0]+y*B[1]+z*B[2];
        M[i+1] = x*B[1]+y*B[3]+z*B[4];
        M[i+2] = x*B[2]+y*B[4]+z*B[5];
      }
    }
  }
  // Set S = -B^T M. The next local diagonal is added in the forward loop.
  function schur(B,M,S) {
    for (let t=0;t<2;t++) {
      const j=9*t, i=6*t;
      S[i]   = -B[0]*M[j]-B[1]*M[j+3]-B[2]*M[j+6];
      S[i+1] = -B[0]*M[j+1]-B[1]*M[j+4]-B[2]*M[j+7];
      S[i+2] = -B[0]*M[j+2]-B[1]*M[j+5]-B[2]*M[j+8];
      S[i+3] = -B[1]*M[j+1]-B[3]*M[j+4]-B[4]*M[j+7];
      S[i+4] = -B[1]*M[j+2]-B[3]*M[j+5]-B[4]*M[j+8];
      S[i+5] = -B[2]*M[j+2]-B[4]*M[j+5]-B[5]*M[j+8];
    }
  }
  // Compute s M^T f, storing the result separately from f.
  function apply(M,f,out,s) {
    for (let col=0;col<3;col++) {
      let a=0, b=0;
      for (let row=0;row<3;row++) {
        const j=col+3*row;
        a += M[j]*f[row]-M[j+9]*f[row+3];
        b += M[j+9]*f[row]+M[j]*f[row+3];
      }
      out[col]=s*a; out[col+3]=s*b;
    }
  }
  const I = [1,0,0,1,0,1];
  function diagonal(S,B,V,m,energy) {
    for (let i=0;i<6;i++) S[i]+=B[i]+h/6*V[m+i];
    const c=2/h-h/6*energy;
    S[0]+=c; S[3]+=c; S[5]+=c;
  }
  function solve(p) {
    const V=potential(p), result=[];
    const S=new Float64Array(12), C=new Float64Array(12);
    const B=new Float64Array(6), M=new Float64Array(18);
    let f=new Float64Array(6), y=new Float64Array(6);
    for (let j=0;j<k.length;j++) {
      const [mL,mR,b,a]=tails[j], energy=k[j]*k[j];
      for (let i=0;i<6;i++) { S[i]=-mL[i][0]; S[i+6]=-mL[i][1]; }
      for (let i=0;i<3;i++) { f[i]=b[i][0]; f[i+3]=b[i][1]; }
      for (let m=0;m<12*N;m+=12) {
        coupling(V,m+6,energy,B);
        diagonal(S,B,V,m,energy);
        inverse(S,C);
        multiply(C,B,M);
        apply(M,f,y,-1);
        const old=f; f=y; y=old;
        schur(B,M,S);
        diagonal(S,B,V,m+12,energy);
      }
      for (let i=0;i<6;i++) { S[i]-=mR[i][0]; S[i+6]-=mR[i][1]; }
      inverse(S,C); multiply(C,I,M); apply(M,f,y,1);
      let re=0, im=0;
      for (let i=0;i<3;i++) {
        re+=a[i][0]*y[i]-a[i][1]*y[i+3];
        im+=a[i][0]*y[i+3]+a[i][1]*y[i];
      }
      const value=re*re+im*im;
      if (!Number.isFinite(value)) throw new Error('Nonfinite transmission');
      result.push(value);
    }
    return result;
  }
  window.BAND={k, best, simple, solve, curve};
})();
