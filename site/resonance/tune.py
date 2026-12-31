"""Design two settings on the pulse grid. Confirm each with fresh solves."""
import csv
from multiprocessing import Pool
from experiment import solve, write, packet, MODES, CENTERS, HERE, np


def score(gain):
    band = [solve(k,gain)[0][5:8] for k in MODES]
    scores = [packet(MODES,band,center)[0] for center in CENTERS]
    return [gain,*scores]


def run():
    gains = [i/10 for i in range(0,13)]
    with Pool(3) as pool:
        grid = np.array(pool.map(score,gains))
        candidates = []
        for j in [1,2]:
            idx = np.argmax(grid[:,j])
            assert 2<=idx<len(gains)-2
            sub = grid[idx-2:idx+3]
            fit = np.polynomial.Polynomial.fit(sub[:,0],sub[:,j],4)
            lo,hi = gains[idx-1],gains[idx+1]
            roots = [x.real for x in fit.deriv().roots() if abs(x.imag)<1e-8 and lo < x.real < hi
                     and fit.deriv(2)(x.real)<0]
            assert len(roots)==1
            candidates.append(round(float(roots[0]),4))
        measured = pool.map(score,candidates)
    print(measured,flush=True)
    for j in (1,2):
        assert measured[j-1][j] > grid[:,j].max()
    write('design.csv',['gain','Tnn_004','Tnn_008','stage'],
          [[*a,'scan'] for a in grid]+[[*a,'confirm'] for a in measured])


if __name__=='__main__':
    run()
