/* Axiom Spacetime · packet traces and spectra are sampled; the limit is analytic. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const D = window.LAB;
  if (!D || !D.waves || !D.spectra) {
    $('notice').hidden = false;
    document.querySelectorAll('main button,main input').forEach(el => el.disabled = true);
    return;
  }
  const {strengths, k, spectra, star, x, time, centers, pulseT, waves} = D;
  const base = strengths.indexOf(0);
  let design = strengths.indexOf(1), center = 0, frequency = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let pos = reduced.matches ? 0.93 : 0.12;
  let playing = !reduced.matches, visible = true, last = 0, raf = 0;
  const clamp = n => Math.max(0, Math.min(n,1));
  const fixed = (n,d) => n.toFixed(d).replace('-','−');
  const plus = (n,d) => (n>0?'+':'')+fixed(n,d);
  const pct = (n,d=2) => {
    if (n>0 && n*100 < 0.5*10**(-d)) return '<'+fixed(10**(-d),d)+'%';
    if (n<1 && (1-n)*100 < 0.5*10**(-d)) return '>'+fixed(100-10**(-d),d)+'%';
    return fixed(n*100,d)+'%';
  };
  const delta = (a,b,d) => {
    const change = (a-b)*100;
    if (change !== 0 && Math.abs(change)<0.5*10**(-d)) return (change<0?'−':'+')+'<'+fixed(10**(-d),d)+' pp';
    return plus(change,d)+' pp';
  };
  const ratio = n => (n<0?'−':'') + Number(Math.abs(n).toFixed(4))+'×';
  const pressed = (button,yes) => button.setAttribute('aria-pressed',String(yes));
  const text = (id,s) => $(id).textContent=s;
  const rangeLabel = (id,s) => $(id).setAttribute('aria-valuetext',s);

  function buttons(id,values,format,action) {
    const group = $(id);
    const items = values.map((value,i)=>{
      const button = document.createElement('button');
      button.type='button';
      button.textContent = format(value);
      button.onclick = () => action(i);
      group.append(button);
      return button;
    });
    return selected=>items.forEach((item,i)=>pressed(item,i===selected));
  }
  function select(i) {
    design = i;
    chooseStrength(i); chooseOther(i);
    text('strength','s = '+fixed(strengths[i]*star,4));
    text('spectrumLabel',ratio(strengths[i])+' control');
    updatePacket(); drawSpectrum(); readSpectrum();
    $('values').innerHTML = k.map((f,j) => {
      const [neutral,reflection,transmission] = spectra[design][j];
      return '<tr'+(j===frequency?' class="selected"':'')+'><th scope="row">'+f+'</th>'+
        [spectra[base][j][0],neutral,transmission,reflection].map(v=>'<td>'+fixed(v*100,5)+'</td>').join('')+'</tr>';
    }).join('');
  }
  const chooseStrength = buttons('strengths',strengths.slice(0,6),ratio,select);
  const chooseOther = buttons('other',strengths.slice(0,6),ratio,select);
  const chooseCenter = buttons('centers',centers,v=>'k₀ = '+v,i=>{center=i; if(design>=6) select(6+i); else updatePacket()});
  if(strengths.length>=6+centers.length){
    $('tune').hidden=$('tuneHint').hidden=false;
    $('tune').onclick=()=>select(6+center);
  }
  function updatePacket() {
    pressed($('tune'),design>=6);
    text('tuneHint',design>=6 ? 'Numerical fit: '+ratio(strengths[design])+' the matching strength.' : 'Use a numerical fit for the selected pulse.');
    chooseCenter(center);
    const value = pulseT[design][center], reference = pulseT[base][center];
    text('packetT',pct(value,2)); text('baseT',pct(reference,2));
    text('packetGain',delta(value,reference,2));
    $('packetGain').style.color=value<reference?'var(--gold)':'var(--mint)';
    paint();
  }

  // Two synchronized traces on a fixed, common scale. The fields are already
  // projected in the solver. Only linear interpolation between saved frames occurs here.
  const canvas = $('wave'), ctx = canvas.getContext('2d');
  let cw=0,ch=0,scale=1;
  let absoluteMax=1;
  for (const family of waves) for (const pack of family) for(const row of pack)
    for (const amplitude of row) absoluteMax=Math.max(absoluteMax,Math.abs(amplitude));
  function resize() {
    cw=canvas.clientWidth; ch=canvas.clientHeight;
    scale=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(cw*scale); canvas.height=Math.round(ch*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    paint();drawSpectrum();readSpectrum();drawLimit();
  }
  const mint='#a9efcf', gold='#ffcd86';
  function paint() {
    if (!cw || !ch) return;
    ctx.clearRect(0,0,cw,ch);
    const frame = pos*(time.length-1), j = Math.min(Math.floor(frame),time.length-2), a = frame-j;
    const t=time[j]*(1-a)+time[j+1]*a;
    const X = v => (v-x[0])/(x[x.length-1]-x[0])*cw;
    const top=28, bottom=ch-26, mid=(top+bottom)/2, rowHeight=(bottom-top)/2;
    const unit=(rowHeight-24)*0.48/absoluteMax;
    const font='ui-monospace,Consolas,monospace';
    function rule(x0,y0,x1,y1,color,width=1) {
      ctx.strokeStyle=color;ctx.lineWidth=width;
      ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();
    }
    ctx.font='11px '+font;
    ctx.textAlign='center';
    const glow=ctx.createLinearGradient(0,0,0,ch);
    glow.addColorStop(0,'#a9efcf05');glow.addColorStop(.5,'#a9efcf20');glow.addColorStop(1,'#a9efcf05');
    ctx.fillStyle=glow;ctx.fillRect(X(-9),top,X(11)-X(-9),bottom-top);
    for(const p of [-9,11])rule(X(p),top,X(p),bottom,'#9cc5b560');
    ctx.fillStyle='#b0c3b9';ctx.fillText('Control',X(1),18);
    const step=cw<470?150:100;
    for(let v=-300;v<=300;v+=step) {
      rule(X(v),top,X(v),bottom,'#93baae19');
      ctx.fillStyle='#96b3a8';ctx.fillText(v.toString().replace('-','−'),X(v),bottom+18);
    }
    ctx.fillText('x',cw-6,bottom+18);
    rule(0,mid,cw,mid,'#92c3ab38');
    function trace(index,yStart,color,label) {
      const y0=yStart+rowHeight/2+6;
      const r0=waves[index][center][j],r1=waves[index][center][j+1];
      ctx.textAlign='left';ctx.fillStyle=color;ctx.font='12px '+font;
      ctx.fillText(label,2,yStart+14);
      for(const tick of [-1,0,1])rule(0,y0+unit*tick,cw,y0+unit*tick,tick===0?'#90c6b35e':'#93baae12');
      ctx.textAlign='right';ctx.fillStyle='#9bb7ab';ctx.font='10px '+font;
      ctx.fillText('+1',cw-3,y0-unit-3);
      ctx.fillText('−1',cw-3,y0+unit-3);
      ctx.beginPath();
      for (let i=0;i<x.length;i++) {
        const y=y0-unit*((1-a)*r0[i]+a*r1[i]);
        if(!i) ctx.moveTo(X(x[i]),y);else ctx.lineTo(X(x[i]),y);
      }
      ctx.strokeStyle=color;ctx.lineWidth=2.1;ctx.lineJoin='round';
      ctx.shadowColor=color;ctx.shadowBlur=8;ctx.stroke();ctx.shadowBlur=0;
      ctx.lineTo(cw,y0);ctx.lineTo(0,y0);ctx.closePath();
      const fill = ctx.createLinearGradient(0,y0-unit,0,y0+unit);
      fill.addColorStop(0,color+'58');fill.addColorStop(.5,color+'0a');fill.addColorStop(1,color+'58');
      ctx.fillStyle=fill;ctx.fill();
    }
    trace(design,top,mint,'Control '+ratio(strengths[design]));
    trace(base,mid,gold,'Baseline');
    $('time').value=Math.round(pos*1000);
    text('clock','t = '+fixed(t,0));
    rangeLabel('time','Time '+Math.round(t));
  }
  function animate(stamp) {
    raf=0;
    if (!playing||document.hidden||!visible) return;
    if(last) pos+=Math.min(80,stamp-last)/11000;
    if(pos>1)pos=0;
    last=stamp;
    paint();
    raf=requestAnimationFrame(animate);
  }
  function schedule(){
    if(raf) cancelAnimationFrame(raf);
    raf=0;last=0;
    $('play').innerHTML=playing?'<span aria-hidden="true">Ⅱ</span> Pause':'<span aria-hidden="true">▶</span> Play';
    if(playing&&!document.hidden&&visible) raf=requestAnimationFrame(animate);
  }
  function seek(value,run=false){pos=clamp(value);playing=run;schedule();paint()}
  $('play').onclick=()=>seek(pos===1?0:pos,!playing);
  $('restart').onclick=()=>seek(0,true);
  $('time').oninput=e=>seek(Number(e.target.value)/1000);
  document.querySelectorAll('[data-time]').forEach(b=>b.onclick=()=>seek(+b.dataset.time));
  $('outgoing').onclick=()=>seek(.93);
  document.addEventListener('visibilitychange',schedule);
  if (reduced.addEventListener) reduced.addEventListener('change',e=>{if(e.matches)seek(pos)});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule()}).observe(canvas);
  }

  // Plot in CSS pixel coordinates, preserving label sizes on narrow screens.
  const green='#11664e', orange='#a54e18';
  const ln = (x0,y0,x1,y1,color,width=1,dash='') =>
    '<line x1="'+x0+'" y1="'+y0+'" x2="'+x1+'" y2="'+y1+'" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>';
  const dot = (x,y,r,color,edge='none') =>
    '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'" stroke="'+edge+'" stroke-width="1.7"/>';
  const label = (x,y,value,align='middle',color='#476457') =>
    '<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="'+color+'">'+value+'</text>';
  const series = (points,color,dashed=false) =>
    '<polyline fill="none" stroke="'+color+'" stroke-width="2.3" stroke-linejoin="round" stroke-dasharray="'+(dashed?'5 4':'')+'" points="'+points.map(p=>p.join(',')).join(' ')+'"/>';
  const bounds=el=>({l:35,r:el.clientWidth-17,t:15,b:el.clientHeight-31});
  function axes(el,yMin,step,xTicks,transform) {
    const {l,r,t,b}=bounds(el);
    el.setAttribute('viewBox','0 0 '+el.clientWidth+' '+el.clientHeight);
    const X=v=>l+(r-l)*transform(v);
    const Y=v=>b-(b-t)*(v-yMin)/(100-yMin);
    let grid='';
    for(let y=yMin;y<=100;y+=step)grid+=ln(l,Y(y),r,Y(y),'#d9e1d7')+label(l-8,Y(y)+4,y,'end');
    for(const x of xTicks)grid+=ln(X(x),b,X(x),b+5,'#a1b8ad')+label(X(x),b+21,String(x).replace('-','−'));
    return {X,Y,l,r,t,b,grid};
  }
  const fraction=k0=>Math.log(k0/k[0])/Math.log(k[k.length-1]/k[0]);
  const fpos=k.map(fraction);
  function drawSpectrum(){
    const svg=$('spectrum');
    const low=Math.min(...spectra[design].map(r=>r[0]),...spectra[base].map(r=>r[0]));
    const step=low>.84?3:10;
    const yMin=100-step*Math.max(4,Math.ceil((1-low)*100/step));
    const ticks=svg.clientWidth<400?[.0001,.01,.3]:[.0001,.001,.01,.1,.3];
    const {X,Y,grid}=axes(svg,yMin,step,ticks,fraction);
    const plot=(i,color,dash)=>{
      const pts=k.map((frequency,j)=>[X(frequency),Y(spectra[i][j][0]*100)]);
      return series(pts,color,dash)+pts.map(p=>dot(p[0],p[1],1.8,color)).join('');
    };
    svg.innerHTML=grid+plot(design,green,false)+plot(base,orange,true)+'<g id="probe"></g>';
  }
  function readSpectrum() {
    const [neutral,reflection,transmission]=spectra[design][frequency];
    const ref=spectra[base][frequency][0];
    const {l,r,t,b}=bounds($('spectrum'));
    const low=Math.min(...spectra[design].map(r=>r[0]),...spectra[base].map(r=>r[0]));
    const step=low>.84?3:10;
    const extent=step*Math.max(4,Math.ceil((1-low)*100/step));
    const px=l+(r-l)*fpos[frequency], py=v=>t+(b-t)*(1-v)*100/extent;
    $('probe').innerHTML=ln(px,t,px,b,'#275544',1,'3 3')+
      dot(px,py(ref),5.5,orange,'#fcfcf6')+dot(px,py(neutral),5.5,green,'#fcfcf6');
    $('frequencySlider').value=frequency;
    text('k',String(k[frequency]));rangeLabel('frequencySlider','Frequency '+k[frequency]);
    text('finite',pct(neutral,4));
    text('finiteDelta',delta(neutral,ref,4)+' vs. baseline');
    text('tn',pct(neutral,5));text('tc',pct(Math.max(0,transmission-neutral),5));text('r',pct(reflection,5));
    Array.from($('values').children).forEach((row,i)=>row.classList.toggle('selected',i===frequency));
  }
  const analytic=r=>1/Math.cosh(star*(r-1))**2;
  const band=Math.acosh(1/Math.sqrt(.99))/star;
  text('window',fixed(1-band,3)+'× to '+fixed(1+band,3)+'×');
  function drawLimit() {
    const svg=$('limit');
    const {X,Y,t,b,grid}=axes(svg,60,10,[-1,0,1,2,3],v=>(v+1)/4);
    const v=Number($('matchSlider').value), y=analytic(v);
    const points=Array.from({length:241},(_,j)=>{const x=j/60-1;return [X(x),Y(100*analytic(x))]});
    svg.innerHTML='<rect x="'+X(1-band)+'" y="'+t+'" width="'+(X(1+band)-X(1-band))+'" height="'+(b-t)+'" fill="#d6ebd9"/>'+
      grid+series(points,green)+ln(X(v),t,X(v),b,'#275544',1,'3 3')+
      dot(X(v),Y(y*100),12,'#13624722')+dot(X(v),Y(y*100),5.5,green,'#fcfcf6');
    document.querySelectorAll('[data-ratio]').forEach(button=>pressed(button,Number(button.dataset.ratio)===v));
    text('exact',pct(y,3));text('control',fixed(star*v,5));text('mismatch',plus(star*(v-1),5));
    text('match',ratio(v));rangeLabel('matchSlider',ratio(v)+' matching strength');
  }
  function draggable(el,selectValue) {
    function move(e) {
      const {l,r}=bounds(el);
      selectValue(clamp((e.clientX-el.getBoundingClientRect().left-l)/(r-l)));
    }
    el.onpointerdown=e=>{if(e.button===0){el.setPointerCapture(e.pointerId);move(e)}};
    el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))move(e)};
  }
  draggable($('spectrum'),v=>{
    frequency=fpos.reduce((best,current,i)=>Math.abs(current-v)<Math.abs(fpos[best]-v)?i:best,0);
    readSpectrum();
  });
  draggable($('limit'),v=>{$('matchSlider').value=(v*4-1).toFixed(2);drawLimit()});
  $('frequencySlider').max=k.length-1;
  $('frequencySlider').oninput=e=>{frequency=Number(e.target.value);readSpectrum()};
  $('matchSlider').oninput=drawLimit;
  document.querySelectorAll('[data-ratio]').forEach(b=>b.onclick=()=>{
    $('matchSlider').value=b.dataset.ratio;drawLimit();
  });
  // Subset of detuning.csv: k, no barrier, fixed strength, scaled strength.
  const barrierSamples=[[0.000001,0.999999999843016,0.00009990761391607483,0.49999096798411774],[0.00001,0.9999999893544238,0.009892445378514778,0.49992084617709104],[0.0001,0.9999993417533561,0.4993202301153374,0.4993202301153374],[0.001,0.9999649313793568,0.9889105125960194,0.49434022154776663],[0.01,0.9986106485438381,0.9978575235258228,0.45747953927240564]];
  function showBarrier(i) {
    const row=barrierSamples[i], kString=row[0].toFixed(6-i);
    $('barrierSlider').value=i;
    $('barrierSlider').setAttribute('aria-valuetext',kString);
    text('barrierK',kString);
    ['bare','fixed','scaled'].forEach((name,j)=>{
      const percent=row[j+1]*100;
      text(name+'Val', percent>=99.9995?'> 99.999%':percent.toFixed(3)+'%');
      $(name+'Bar').style.width=percent+'%';
    });
    document.querySelectorAll('[data-dec]').forEach(b=>pressed(b,Number(b.dataset.dec)===i));
    text('barrierHint',i===2 ? 'Both strengths are now 0.0412. The two calculations coincide. Move one step left to separate them.' : (i<2?'The fixed barrier is stronger here.':'The fixed barrier is weaker here.')+' All three operators remain nonnegative. Stability alone does not protect transmission.');
  }
  $('barrierSlider').oninput=e=>showBarrier(Number(e.target.value));
  document.querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>showBarrier(Number(b.dataset.dec)));
  showBarrier(1);
  select(design);
  resize();schedule();
  window.addEventListener('resize',resize);
})();
