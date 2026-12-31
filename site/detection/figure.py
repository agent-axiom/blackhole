"""Rebuild the note's two-panel vector graphic from the archived solves."""
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.ticker import StrMethodFormatter
from crossover import curve

here = Path(__file__).resolve().parent
def read(name):
    return np.genfromtxt(here / name, names=True, delimiter=',')
data = read('sweep.csv')
grid = read('crossover.csv')
cross = read('crossing.csv')
green, dark, rust = '#087867', '#173C43', '#B14C20'
plt.rcParams.update({'font.size': 9, 'text.color': dark, 'axes.labelcolor': dark,
 'xtick.color': dark, 'ytick.color': dark, 'axes.edgecolor': '#a0b7b2',
 'axes.spines.right': False, 'axes.spines.top': False, 'pdf.fonttype':42})
fig,(ax,bx) = plt.subplots(1,2,figsize=(7.1,2.8),layout='constrained')
for pane in (ax,bx):
    pane.grid(axis='y', lw=.55, color='#dbe6e3')
    pane.axhline(0,color=dark,lw=.7)
    pane.tick_params(length=2.5)
ax.set_title('A    Fixed deficit',loc='left',size=10,weight='bold')
cut = data[(data['R'] >= 17730) & (data['R'] <= 17810)]
ax.axvspan(17740,17800,color='#D8F1EB')
ax.plot(cut['R'],1e3*cut['scaled'],color=green,lw=1.6)
ax.axvline(15.9675/.0009,color=rust,lw=1.1,ls='--')
ax.plot(cross[-1]['R'],0,marker='o',ms=5,color=dark)
ax.annotate('17,783.41',xy=(cross[-1]['R'],0),xytext=(17774,6),
    arrowprops=dict(arrowstyle='->',color=dark,lw=.8),ha='center',fontsize=8)
ax.text(17744,-3,'Leading estimate',color=rust,fontsize=8)
ax.set(xticks=[17740,17760,17780,17800],xlim=(17730,17810),
      xlabel='Half-width  $R$',ylabel=r'$10^3\,R^2\lambda_R$')
ax.xaxis.set_major_formatter(StrMethodFormatter('{x:,.0f}'))
bx.set_title('B    Deficit scaled with the box',loc='left',size=10,weight='bold')
x=np.linspace(0,3,121)
bx.plot(x,[curve(xi) for xi in x],color=dark,label='Limit',lw=1.2)
for t,marker,c in [(6,'s',rust),(12,'o',green)]:
    pick=grid[(grid['q']==20)&(grid['order']==8)&(grid['T']==t)]
    bx.scatter(pick['gamma'],pick['scaled_energy'],marker=marker,
       facecolors='none' if t==6 else c,edgecolors=c,s=24,label=f'T = {t}',zorder=3)
bx.set(xlabel=r'Scaled deficit  $\gamma=Rd/C$',ylabel=r'$R^2\lambda_R$',xticks=[0,1,2,3])
bx.legend(frameon=False, loc='lower left',fontsize=8)
fig.savefig(here/'transition.pdf',metadata={'CreationDate':None})
