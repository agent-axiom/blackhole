/* Resonance Autopilot. This worker solves the same scattering problem as
 * Resonance Designer. The local search proposes profiles; only direct
 * solves determine which one wins. No continuous-band or box certificate. */
'use strict';
self.window = self;
importScripts('../designer/kernel.js', '../designer/solver.js', 'seeds.js');

const { best, simple, solve, k } = self.BAND;
const dim = 8, zero = Array(dim).fill(0);
const dot = (a,b) => a.reduce((s,x,j) => s+x*b[j],0);
const mv = (A,x) => A.map(row => dot(row,x));
const unit = i => zero.map((_,j) => Number(j===i));
const clamp = (x,a,b) => Math.max(a,Math.min(x,b));
function add(x,d,s) { for (let j=0; j<dim; j++) x[j]+=s*d[j]; }

// J(p)=p' G p = integral (g')^2 dx. Integrate the products of the
// quartic derivatives in the local cell coordinate exactly as polynomials.
function gradientGram() {
  const G = zero.map(()=>zero.slice());
  for (let i=0; i<dim; i++) {
    const D = zero.map((_,j)=>{
      const y=[0,...unit(j)];
      const b=i ? (y[i+1]-y[i-1])/2 : 0;
      const c=i ? (y[i+1]-2*y[i]+y[i-1])/2 : 0;
      const q=y[i+1]-y[i]-b-c;
      const r=(i<7 ? (y[i+2]-y[i])/2 : 0)-b-2*c;
      const s=(i<7 ? y[i+2]-2*y[i+1]+y[i] : 0)-2*c;
      return [b,2*c,3*(10*q-4*r+s/2),4*(-15*q+7*r-s),5*(6*q-3*r+s/2)];
    });
    for (let a=0;a<dim;a++) for (let b=0;b<dim;b++)
      for (let m=0;m<5;m++) for (let n=0;n<5;n++)
        G[a][b]+=D[a][m]*D[b][n]*self.KERNEL.star**2/(5*(1+m+n));
  }
  return G;
}
const G=gradientGram();
const cost = p => dot(p,mv(G,p));

// Invert the positive definite local metric (effort plus a proximal term).
function inverseMetric(lambda) {
  const A=G.map((row,i)=>row.map((x,j)=>i===j?x+lambda:x));
  const H=zero.map((_,i)=>unit(i));
  for (let i=0;i<dim;i++) {
    const v=1/A[i][i];
    A[i]=A[i].map(x=>v*x); H[i]=H[i].map(x=>v*x);
    for (let j=0;j<dim;j++) if (i!==j) {
      const s=-A[j][i]; add(A[j],A[i],s); add(H[j],H[i],s);
    }
  }
  return H;
}

// Approximate quadratic subproblem: keep every chosen linearized
// transmission above a floor, restrict the step, reduce effort. A bounded
// number of dual coordinate sweeps is enough for a search direction; even
// an inconsistent linearization is harmless because all trials are rescored.
function step(p,rows,floor,lambda,radius,lower,upper) {
  const H=inverseMetric(lambda);
  const x=mv(H,p).map(v=>v*lambda);
  const constraints=[];
  function cut(g,c) {
    const d=mv(H,g), s=dot(g,d);
    if (s>1e-16) constraints.push({g,c,d,s,u:0});
  }
  for (const {g,t} of rows) cut(g,floor-t+dot(g,p));
  for (let j=0;j<dim;j++) {
    cut(unit(j),Math.max(lower,p[j]-radius));
    cut(unit(j).map(x=>-x),-Math.min(upper,p[j]+radius));
  }
  for (let iter=0;iter<60;iter++) {
    let change=0;
    for (const q of constraints) {
      const du=Math.max(-q.u,(q.c-dot(q.g,x))/q.s);
      if (du===0) continue;
      q.u+=du;
      change=Math.max(change,Math.abs(du)*Math.sqrt(q.s));
      add(x,q.d,du);
    }
    if (change<1e-9) break;
  }
  return x.map((v,j)=>clamp(v-p[j],-radius,radius));
}

function search({lo,hi,target,tol}) {
  if (!Number.isInteger(lo)||!Number.isInteger(hi)||lo<0||hi>=k.length||lo>=hi ||
      !Number.isFinite(target)||target<.96||target>.9999 ||
      !Number.isFinite(tol)||tol<0||tol>.03) throw Error('Invalid search settings.');
  const lower=-.5+tol,upper=1.5-tol;
  // Search with a small buffer of at most 0.009 percentage points, capped
  // at 99.99%. This is a heuristic, not an intersample guarantee. We pass
  // raw fractions back so the UI uses the user's unmodified target.
  const goal=Math.min(.9999,target+.00009);
  let count=0;
  function calculate(p) { count++; return solve(p); }
  function minimum(T) {
    let m=Infinity;
    for(let i=lo;i<=hi;i++) m=Math.min(m,T[i]);
    return m;
  }
  function report(q,phase,progress,done=false) {
    self.postMessage({type:done?'done':'progress',phase,progress,count,p:q.p,
      T:q.T,stress:q.stress,effort:q.effort,checks:q.runs.size-1});
  }

  // Bit j selects +tol instead of -tol at knot j+1. These inexpensive
  // probes include both uniform shifts and patterns seen at earlier dips.
  const masks = new Set(tol>0 ? [0,255,7,120,99,153,115,51,102,128,199,156] : []);
  function shifted(p,mask) {
    return mask<0?p:p.map((v,j)=>v+((mask>>j)&1?tol:-tol));
  }
  function candidate(x) {
    const p=x.map(v=>clamp(v,lower,upper));
    const T=calculate(p);
    return {p,T,effort:cost(p),stress:T.slice(),floor:minimum(T),runs:new Map([[-1,T]])};
  }
  function probe(q,mask) {
    if(q.runs.has(mask)) return;
    const T=calculate(shifted(q.p,mask));
    q.runs.set(mask,T);
    for (let i=0;i<T.length;i++) if(T[i]<q.stress[i]) q.stress[i]=T[i];
    q.floor=Math.min(q.floor,minimum(T));
  }
  function score(q) { for (const mask of masks) probe(q,mask); return q; }
  function better(a,b) {
    if (!b) return true;
    if ((a.floor>=goal)!==(b.floor>=goal)) return a.floor>=goal;
    if (a.floor<goal) return a.floor>b.floor;
    return a.effort<b.effort;
  }
  function choose(pool) {
    let winner;
    for (const q of pool) if (better(score(q),winner)) winner=q;
    return winner;
  }

  // At each iteration linearize actual stressed spectra for up to three
  // adverse patterns. New gradient signs can add cuts to the common pool.
  function linearize(q) {
    const modes=[...q.runs].sort((a,b)=>minimum(a[1])-minimum(b[1]));
    const rows=[],selected=[];
    for (const [mask,T] of modes) {
      let active=false;
      for (let i=lo;i<=hi;i++) {
        if (T[i]===q.stress[i] && T[i]<q.floor+.004 &&
            (i===lo||T[i]<=q.stress[i-1])&&(i===hi||T[i]<=q.stress[i+1])) active=true;
      }
      if(active) selected.push(mask);
      if(selected.length===3) break;
    }
    for (const mask of selected) {
      const p=shifted(q.p,mask), T=q.runs.get(mask), eps=1e-5;
      const derivatives=p.map((v,j)=>{
        const x=p.slice(); x[j]+=eps;
        return calculate(x).map((t,i)=>(t-T[i])/eps);
      });
      for (let i=lo;i<=hi;i++) {
        const g=derivatives.map(d=>d[i]);
        rows.push({g,t:T[i]});
        if (tol>0 && T[i]===q.stress[i] && T[i]<=q.floor+.001 &&
            masks.size<24 && (i===lo||T[i]<=q.stress[i-1])&&(i===hi||T[i]<=q.stress[i+1])) {
          masks.add(g.reduce((n,d,j)=>d<0?n|(1<<j):n,0));
        }
      }
    }
    return rows;
  }

  const seeds=[zero,simple,simple.map(v=>v*.738738),best,self.KERNEL.locked,...self.SEEDS];
  const pool=[];
  let q;
  for (const p of seeds) {
    const s=score(candidate(p));
    pool.push(s);
    if (better(s,q)) q=s;
    report(q,'search',.15*pool.length/seeds.length);
  }
  const rounds=8;
  let radius=.12;
  for (let iter=0;iter<rounds && q.effort>0;iter++) {
    const rows=linearize(q);
    score(q);
    const passing=q.floor>=goal;
    const margin=passing?Math.min(.00012,radius**2*.04):Math.min(.001,radius*.01);
    const floor=Math.min(.99999,passing ? goal+margin : Math.min(goal+.00002,q.floor+margin));
    const d=step(q.p,rows,floor,passing ? .001 : .15,radius,lower,upper);
    const start=q;
    for (const scale of [1,.5,.25]) {
      const x=start.p.map((v,i)=>v+scale*d[i]);
      const trial=score(candidate(x));
      pool.push(trial);
      if (better(trial,q)) { q=trial; break; }
    }
    q=choose(pool);
    radius=q===start ? radius*.5 : Math.min(.12,radius*1.1);
    report(q,'search',.15+.46*(iter+1)/rounds);
  }

  // Validate the winner on every corner. If a missed error knocks the
  // score down, add it to the search set and check a runner-up as well.
  function check(q,start,end) {
    for(let mask=0;tol>0 && mask<256;mask++) {
      probe(q,mask);
      if((mask+1)%16===0) report(q,'check',start+(end-start)*(mask+1)/256);
    }
    for (const [mask,T] of q.runs) if(mask>=0 && minimum(T)===q.floor) masks.add(mask);
  }
  const before=q.floor;
  check(q,.61,.88);
  if (q.floor<goal && q.floor<before) {
    const alternate=choose(pool);
    if (q!==alternate) {
      check(alternate,.88,1);
      if(better(alternate,q)) q=alternate;
    }
  }
  report(q,'check',1,true);
}

self.onmessage=({data})=>{
  try { search(data); }
  catch (err) { self.postMessage({type:'error',message:err.message}); }
};
