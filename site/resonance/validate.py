"""Out-of-sample packet checks, independent barriers and small-k leakage."""
import csv
import math
from multiprocessing import Pool
from experiment import HERE, write, solve, packet, CENTERS, np


def finer(gain):
    ks = [i/400 for i in range(1,69)]
    refined = [solve(k,gain,extent=96.,refine=1.6)[0][5:8] for k in ks]
    return [[gain,center,*packet(ks,refined,center)] for center in CENTERS]


def barrier(k):
    rows = []
    # P is normalized by int u_g^T P u_g dx = 1.
    for rho in [0,.25,.5,1,2,4]:
        tau = 412*k*rho
        row,_ = solve(k,1,extent=90.,refine=2,tau=tau)
        rows.append(['scaled',k,rho,tau,row[5],1/(1+rho**2),row[12]])
    tau = .0412
    row,_ = solve(k,1,extent=90.,refine=2,tau=tau)
    rows.append(['fixed',k,tau/(412*k),tau,row[5],'',row[12]])
    return rows


def leakage(h):
    rows = []
    for refine in [1,2,3]:
        last = None
        for k in [1e-3,1e-4,1e-5,1e-6]:
            row,_ = solve(k,1,width=h,extent=90.,refine=refine)
            ratio = row[9]/k
            slope = (ratio-last)/math.log(10) if last is not None else ''
            # Avoid subtracting a nearly unit transmitted fraction from one.
            loss = row[8]**2+row[9]**2+row[14]
            rows.append([h,refine,k,ratio,slope,loss,loss/(k*math.log(1/k))**2,row[12]])
            last=ratio
    return rows


def main():
    with (HERE/'design.csv').open() as f:
        candidates = [float(r['gain']) for r in csv.DictReader(f) if r['stage']=='confirm']
    assert len(candidates)==2
    with Pool(3) as p:
        tests = p.map(barrier,[1e-2,1e-3,1e-4,1e-5,1e-6])
        write('detuning.csv',['barrier','k','rho','tau','Tnn','limit','flux_defect'],sum(tests,[]))
        leak = p.map(leakage,[5,10,20])
        write('leakage.csv',['width','refine','k','Im_r_over_k','decade_slope','loss','ratio','flux_defect'],sum(leak,[]))
        holdout = p.map(finer,[0,1,*candidates])
        write('refined.csv',['gain','center','Tnn','R','T'],sum(holdout,[]))
    for j in range(2):
        assert holdout[j+2][j][2] > holdout[1][j][2] > holdout[0][j][2]
    # Independently assembled BVP on an adaptive grid. For opposite incidence
    # reciprocity concerns Tnn, not the total transmission with conversion.
    def rows(filename):
        with (HERE/filename).open() as fp:
            return list(csv.DictReader(fp))
    spec = rows('spectra.csv')
    look = {(float(r['gain']),float(r['k'])):float(r['Tnn']) for r in spec}
    diff = {}
    for r in rows('checks.csv'):
        if float(r['width'])!=10: continue
        key = (float(r['gain']),float(r['k']))
        if key not in look: continue
        group = (r['side'],r['extent'])
        diff.setdefault(group,[]).append(abs(float(r['Tnn'])-look[key]))
    for key,values in diff.items():
        print(key,len(values),'Tnn: max abs difference',max(values))
        assert max(values)<5e-5
    for metric in ['flux_defect','current_defect']:
        error = max(abs(float(r[metric])) for r in spec)
        print(len(spec),metric,error)
        assert error<1e-8


if __name__=='__main__':
    main()
