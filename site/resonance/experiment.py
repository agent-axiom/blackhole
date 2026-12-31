"""Recreate the website arrays, packet diagnostics and the scattering sweep."""
import csv
import json
from pathlib import Path
from propagate import np, solve, XS, STAR

HERE = Path(__file__).resolve().parent
GAINS = [-1,0,.5,1,1.5,2]
CENTERS = [.04,.08]
SIGMA = .015
MODES = [i/200 for i in range(1,31)]
FREQ = sorted(set([.0001,.0002,.0005,.001,.002,.003,.004]+MODES+[i/100 for i in range(16,31)]))
HEADER = 'gain,k,width,extent,refine,Tnn,R,T,r_real,r_imag,t_real,t_imag,flux_defect,current_defect,conversion,nodes'.split(',')


def write(fname,header,rows):
    with (HERE/fname).open('w',newline='') as f:
        w = csv.writer(f,lineterminator='\n')
        w.writerow(header)
        w.writerows(rows)


def packet(ks,matrix,center):
    k = np.array(ks)
    weights = k**2*np.exp(-((k-center)/SIGMA)**2)
    return (weights/weights.sum()) @ np.array(matrix)


def run():
    results,packets,spectra,coeff,pulseT = [],[],[],[],[]
    with (HERE/'design.csv').open() as src:
        chosen = [float(row['gain']) for row in csv.DictReader(src) if row['stage']=='confirm']
    assert len(chosen)==2
    for gain in GAINS+chosen:
        band,fields,spectrum = [],[],[]
        for k in FREQ:
            row,wave = solve(k,gain,field=k in MODES)
            results.append(row)
            spectrum.append(row[5:8])
            if wave is not None:
                fields.append(wave)
                band.append(row[5:8])
        spectra.append(spectrum)
        for center in CENTERS:
            packets.append([gain,center,*packet(MODES,band,center)])
        pulseT.append([p[2] for p in packets[-len(CENTERS):]])
        # Quantize only the animation, never the scientific observables.
        z = np.array(fields)
        coeff.append(np.rint(np.stack((z.real,z.imag),axis=-1)*100000).astype(int).tolist())
        print(gain, pulseT[-1],flush=True)
    write('spectra.csv',HEADER,results)
    write('packets.csv',['gain','center','Tnn','R','T'],packets)
    dataset = dict(star=STAR,strengths=GAINS+chosen,k=FREQ,spectra=spectra,centers=CENTERS,
                   sigma=SIGMA,x=XS.tolist(),time=list(range(-260,261,4)),pulseT=pulseT)
    render = """
// Reconstruct the signed projection by summing the archived complex modes.
// A pulse is periodic in time; the displayed interval is less than one period.
const D=window.LAB;
D.waves=C.map(bank=>D.centers.map(center=>{
    const weights=bank.map((_,j)=>Math.exp(-0.5*(((j+1)/200-center)/D.sigma)**2));
    const norm=100000*weights.reduce((a,b)=>a+b,0);
    return D.time.map(t=>{
        const signal=Array(D.x.length).fill(0);
        for(let j=0;j<bank.length;j++){
            const phase=(j+1)*t/200, a=weights[j]*Math.cos(phase)/norm, b=weights[j]*Math.sin(phase)/norm;
            for(let p=0;p<signal.length;p++) signal[p]+=a*bank[j][p][0]+b*bank[j][p][1];
        }
        return signal;
    });
}));
})();
"""
    compact = lambda d: json.dumps(d,allow_nan=False,separators=(',',':'))
    (HERE/'data.js').write_text('(()=>{\nwindow.LAB='+compact(dataset)+';\nconst C='+compact(coeff)+';\n'+render)


if __name__=='__main__':
    run()
