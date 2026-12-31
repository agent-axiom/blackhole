"""Independent adaptive collocation runs, including opposite incidence."""
import csv
from pathlib import Path
from multiprocessing import Pool
from scattering import match,scatter


def sample(opts):
    gain,k,width,extent,tol,side = opts
    rec,_ = scatter(2,100,k,extent,tol,incident_side=side,strength=gain*match(2,100),half_width=width)
    return [gain,k,width,extent,tol,side,rec['Tneutral'],rec['R'],rec['T'],*rec['r'][0],rec['flux_error'],rec['max_interior_flux_error']]


if __name__=='__main__':
    tasks = [(g,k,10,60,4e-7,'left') for g in [-1,0,.5,1,1.5,2] for k in [1e-4,.04,.08,.15,.30]]
    tasks += [(1,k,h,90,1e-7,'left') for h in (5,10,20) for k in (1e-5,1e-4,1e-3,.04,.08)]
    tasks += [(1,k,10,90,1e-7,'right') for k in (1e-4,.04,.08,.3)]
    with Pool(3) as p, Path(__file__).with_name('checks.csv').open('w',newline='') as out:
        w = csv.writer(out,lineterminator='\n')
        w.writerow('gain,k,width,extent,tol,side,Tnn,R,T,r_real,r_imag,flux_defect,current_defect'.split(','))
        for row in p.imap(sample,tasks):
            w.writerow(row)
            out.flush()
