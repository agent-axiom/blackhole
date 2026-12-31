"""Rebuild the manuscript illustration directly from archived measurements."""
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
p = Path(__file__).parent
fig_color = '#133b39'
plt.rcParams.update({'font.size':9, 'font.family':'DejaVu Sans','axes.spines.top':False,
 'axes.spines.right':False,'axes.edgecolor':'#a6bbb4','xtick.color':fig_color,
 'ytick.color':fig_color,'text.color':fig_color,'axes.labelcolor':fig_color,'pdf.fonttype':42})
fig,(a,b)=plt.subplots(1,2,figsize=(7.15,2.93),layout='constrained')
for pane in (a,b):
    pane.grid(axis='y',lw=.55,color='#d6e4df')
    pane.tick_params(length=3)
    pane.set_ylim(None,100.5)
g,t,v,_ = np.genfromtxt(p/'design.csv',skip_header=1,delimiter=',').T
a.set_title('A    Tuning two pulses',loc='left',size=10,weight='bold')
green,brown = '#087567','#B64F26'
for idx,(series,shade,name) in enumerate([(t,green,'0.04'),(v,brown,'0.08')]):
    a.plot(g[:-2],100*series[:-2],color=shade,marker='.',ms=4,label='$k_c$ = '+name)
    i=idx-2
    a.scatter([g[i]],[100*series[i]],s=35,marker='D',facecolor=shade,edgecolors='white',lw=.8,zorder=4)
a.axvline(1,ls='--',color=fig_color,lw=.9)
a.set(xlabel='Step multiplier  $s/s_*$',ylabel='Neutral energy transmitted (%)',
      ylim=(93,100.3),xticks=[0,.3,.6,.9,1.2])
a.legend(frameon=False,fontsize=8,loc='lower center',ncol=2,handlelength=1)
b.set_title('B    A separate positive barrier',loc='left',size=10,weight='bold')
d=np.genfromtxt(p/'detuning.csv',names=True,delimiter=',',dtype=None,encoding='utf8')
for rows,c,label,marker in [(d[d['barrier']=='fixed'],brown,'Fixed strength','s'),
                         (d[(d['barrier']=='scaled')&(d['rho']==1)],green,'Strength = 412$k$','o')]:
    b.semilogx(rows['k'],100*rows['Tnn'],marker=marker,ms=4,color=c,label=label)
b.set(ylim=(-3,104),xlabel='Frequency  $k$',ylabel='Neutral transmission (%)',yticks=[0,25,50,75,100])
b.legend(frameon=False,fontsize=8,loc='upper left',handlelength=1)
fig.savefig(p/'response.pdf',metadata={'CreationDate':None})
