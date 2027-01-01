/* Forced passive interior, joined to the same two exterior maps as Designer.
 * Each coordinate is a complex harmonic displacement, not a flux. Use
 * Re(u exp(-i k t)) for the real motion. See strings.py for the model. */
(() => {
  'use strict';
  const { k, star, tails }=window.KERNEL;
  const N=160, h=40/N, n=3*(N+1);
  const mesh=Array.from({length:2*N+1},(_,i)=>{
    const xi=-20+i*h/2;
    let z=Math.asinh(xi/2);
    for (let j=0;j<8;j++) z-=(z+Math.sinh(z)-xi/2)/(1+Math.cosh(z));
    const r=1+Math.exp(z);
    return {xi,r,f:(1-1/r)**2};
  });

  // Original half-bandwidth three. Row pivoting can extend the upper
  // half-bandwidth to six. Retain these ten entries for each row.
  const at=(i,j)=>10*i+3+j-i;
  function eliminate(R,I,b,c) {
    for (let i=0;i<n;i++) {
      const bottom=Math.min(i+3,n-1), end=Math.min(i+6,n-1);
      let pivot=i, best=0;
      for (let j=i;j<=bottom;j++) {
        const q=at(j,i), d=R[q]**2+I[q]**2;
        if (d>best) {best=d; pivot=j;}
      }
      if (!(best>0) || !Number.isFinite(best)) throw Error('Singular chain system');
      if (pivot!==i) {
        for (let j=i;j<=end;j++) {
          const a=at(i,j), d=at(pivot,j);
          [R[a],R[d]]=[R[d],R[a]];
          [I[a],I[d]]=[I[d],I[a]];
        }
        [b[i],b[pivot]]=[b[pivot],b[i]];
        [c[i],c[pivot]]=[c[pivot],c[i]];
      }
      const d=at(i,i), re=R[d]/best, im=-I[d]/best;
      for (let j=i+1;j<=bottom;j++) {
        const q=at(j,i), a=R[q]*re-I[q]*im, z=R[q]*im+I[q]*re;
        for (let col=i+1;col<=end;col++) {
          const src=at(i,col), dst=at(j,col);
          R[dst]-=a*R[src]-z*I[src];
          I[dst]-=a*I[src]+z*R[src];
        }
        b[j]-=a*b[i]-z*c[i];
        c[j]-=a*c[i]+z*b[i];
      }
      // Diagonal entries hold their complex reciprocals for the back solve.
      R[d]=re; I[d]=im;
    }
    for (let i=n-1;i>=0;i--) {
      let x=b[i], y=c[i];
      for (let j=i+1;j<=Math.min(i+6,n-1);j++) {
        const q=at(i,j);
        x-=R[q]*b[j]-I[q]*c[j];
        y-=R[q]*c[j]+I[q]*b[j];
      }
      const d=at(i,i);
      b[i]=x*R[d]-y*I[d];
      c[i]=x*I[d]+y*R[d];
    }
  }

  function solve(p,index) {
    if (!Number.isInteger(index)||index<0||index>=k.length) throw Error('Invalid chain frequency');
    const [left,right,drive,out]=tails[index], energy=k[index]**2;
    const R=new Float64Array(10*n), I=new Float64Array(10*n);
    const b=new Float64Array(n), c=new Float64Array(n);
    const rho=[], mass=[], links=[];
    function spring(i,j,s) {
      R[at(i,i)]+=s; R[at(j,j)]+=s;
      R[at(i,j)]-=s; R[at(j,i)]-=s;
    }
    let endScale;
    for(let m=0;m<=2*N;m++) {
      const {xi,r,f}=mesh[m];
      const e=Math.exp(star*window.BAND.curve(p,xi));
      const D=[-10*e/r,-10*e,Math.sqrt(6)*e];
      const j=Math.floor(m/2), a=3*j;
      if(m%2) {
        // Positive longitudinal springs at the cell midpoint.
        for(let i=0;i<3;i++) spring(a+i,a+3+i,D[i]**2/h);
        continue;
      }
      const w=(j===0||j===N)?h/2:h;
      const base=e*e*f/r**2;
      rho.push(e*e);
      mass.push(D.map(d=>d*d));
      links.push([400*base/r**2,600*base]);
      for(let i=0;i<3;i++) R[at(a+i,a+i)]-=energy*w*mass[j][i];
      for(let i=0;i<2;i++) spring(a+i,a+i+1,w*links[j][i]);
      if (j===0||j===N) {
        const map=j===0?left:right;
        // Boundary traction: -D M D plus the outward D'/D correction.
        R[at(a,a)]+=mass[j][0]*(j===0?f/r:-f/r);
        let q=0;
        for(let i=0;i<3;i++) for(let l=i;l<3;l++) {
          const [x,y]=map[q++], s=D[i]*D[l], d=at(a+i,a+l);
          R[d]-=s*x; I[d]-=s*y;
          if(i!==l) {
            const t=at(a+l,a+i);
            R[t]-=s*x; I[t]-=s*y;
          }
        }
        if (j===0) {
          for(let i=0;i<3;i++) { b[i]=D[i]*drive[i][0]; c[i]=D[i]*drive[i][1]; }
        } else endScale=D;
      }
    }
    eliminate(R,I,b,c);
    const u=mass.map((row,j)=>row.map((_,i)=>[b[3*j+i],c[3*j+i]]));
    let re=0,im=0;
    for(let i=0;i<3;i++) {
      const [x,y]=out[i], [a,d]=u[N][i];
      re+=endScale[i]*(a*x-d*y);
      im+=endScale[i]*(a*y+d*x);
    }
    const T=re*re+im*im;
    if(!Number.isFinite(T)) throw Error('Nonfinite chain response');
    return {T,u,rho,mass,links};
  }
  window.CHAIN={solve};
})();
