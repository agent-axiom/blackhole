"""Separate change of incidence from the finite endpoint error."""
from experiment import solve, write, HERE
import csv

with (HERE/'checks.csv').open() as src:
    checks = [r for r in csv.DictReader(src) if r['side']=='right']
rows = []
for rec in checks:
    k = float(rec['k'])
    t = [solve(k,1.,extent=L,refine=1.4)[0][5] for L in (60.,90.,150.)]
    right = float(rec['Tnn'])
    rows.append([k,*t,right,abs(t[1]-right)])
write('reciprocity.csv',['k','left_60','left_90','left_150','right_90','diff_90'],rows)
print(rows)
assert max(r[-1] for r in rows)<1e-7
