/* One worker per run. Progress, charts, history and export all refer to
   the same candidate; preview values are not scored as a completed run. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const form=$('setup'), lo=$('lo'), hi=$('hi'), target=$('target'), tol=$('tol');
  const number = (v,digits=3) => v.toFixed(digits);
  const pct = (v,digits=4) => number(v*100,digits)+'%';
  const cost = v => v===0 ? '0' : v.toPrecision(5);
  const vector = (a,n) => a && a.length===n && a.every(Number.isFinite);
  let worker, result, reference, settings, frame, serial=0, active=0;
  const recent=[];
  function lock(running) {
    $('settings').disabled=$('reset').disabled=running;
    $('run').hidden=running;
    $('stop').hidden=!running;
    $('progress').hidden=!running;
    $('export').disabled=running || !result;
    $('rows').querySelectorAll('button').forEach(b => b.disabled=running);
    if (running) $('inspect').setAttribute('aria-disabled','true');
    else $('inspect').removeAttribute('aria-disabled');
  }
  function terminate() {
    if (worker) worker.terminate();
    worker=null;
    lock(false);
  }
  function failed() {
    terminate();
    $('notice').textContent='The calculation stopped unexpectedly. Reload the page to retry or download the experiment below.';
    $('notice').hidden=false;
    $('run').disabled=!reference;
    if (!reference) {
      $('settings').disabled=$('reset').disabled=true;
      $('inspect').href='../designer/';
    }
    if (result) show('failed');
  }

  if (!window.BAND) { failed(); return; }
  const {k,solve,curve,best}=window.BAND;
  const defaults={lo:0,hi:k.length-1,target:.99,tol:.01};
  function configure(config) {
    lo.value=config.lo; hi.value=config.hi;
    target.value=number(100*config.target,2);
    tol.value=config.tol;
    settings={...config};
    const {lo:l,hi:h,tol:e,target:t}=settings;
    $('goal').textContent=pct(t,2);
    $('error').textContent=e ? '±'+number(e) : 'Off';
    tol.setAttribute('aria-valuetext',e?'Plus or minus '+number(e):'Off');
    target.setAttribute('aria-valuetext',pct(t,2));
    $('sampleCount').textContent=(h-l+1)+' frequencies · Δk = 0.002';
    $('testPlan').textContent=e ? 'Test both error signs at each of the eight points: 256 combinations.'
      : 'Point errors are off. Only the nominal profile will be tested.';
  }
  function preview(event) {
    if (worker) return;
    let l=+lo.value,h=+hi.value;
    if (l>=h) {
      if (event.target===lo) h=l+1;
      else l=h-1;
    }
    configure({lo:l,hi:h,target:Math.round(100*Number(target.value))/10000,tol:+tol.value});
    result=reference;
    active=0;
    updateRows();
    show('preview');
  }
  function minimum(a,s=settings) {
    let index=s.lo;
    for (let i=s.lo+1; i<=s.hi; i++) if (a[i]<a[index]) index=i;
    return {at:index,value:a[index]};
  }
  function status(label,kind,message) {
    $('badge').className='badge '+kind;
    $('badge').textContent=label;
    if ($('message').textContent!==message) $('message').textContent=message;
  }
  function show(mode) {
    const {stress,T,checks,effort,count,phase,p}=result;
    const {tol:e,target:t,lo:l,hi:h}=settings;
    const low=minimum(stress), nominal=minimum(T);
    const checked=checks>0;
    const delta=100*(1-effort/reference.effort);
    $('nominal').textContent=pct(nominal.value);
    $('nominal').classList.toggle('warn',nominal.value<t);
    $('stressed').textContent=checked ? pct(low.value) : e ? 'Not tested' : 'Off';
    $('stressed').className=!checked?'pending':low.value<t?'warn':'';
    $('effort').textContent=cost(effort);
    $('profileCaption').textContent=mode==='preview' ? 'Position x − 1. Start with the reference from Designer.'
      : 'Position x − 1. '+(Math.abs(delta)<.05 ? 'Same slope cost as Broadband (within 0.05%).'
        : number(Math.abs(delta),1)+'% '+(delta>0?'less':'more')+' slope cost than Broadband.');
    $('spectrumCaption').textContent='Weakest k = '+number(k[low.at])+
      (checked ? ' across the nominal curve and '+checks+' error patterns.' : ' on the nominal curve.');
    $('stressLegend').hidden=!checked;
    $('count').textContent=mode==='preview' ? (h-l+1)+' samples · nominal only'
      : count.toLocaleString('en-US')+' solves'+(e ? ' · '+checks+'/256 errors' : ' · nominal only');
    $('progress').value=result.progress || 0;
    if (mode==='preview') status('Broadband preview','neutral','Run the search to find a lower slope cost for your settings.');
    if (mode==='running') {
      if (phase==='check' && e)
        status('Checking errors','working','Checking the leading profile against every combination of signs.');
      else status('Searching','working','Trying different shapes. The current candidate may still change.');
    }
    if (mode==='stopped') status('Stopped','neutral','Showing the last candidate. The search did not finish.');
    if (mode==='failed') status('Interrupted','missed','No completed result. Try running the search again.');
    if (mode==='done') {
      const success=low.value>=t;
      status(success?'Target met':'Target missed',success?'':'missed',success
        ? (e ? 'The nominal profile and all 256 error patterns met the target at every selected sample.'
          : 'The nominal profile met the target at every selected sample. Errors were off.')
        : 'The search did not find a passing profile. Try a lower target or a narrower band.');
    }
    if (!worker) {
      const url=new URL('../designer/',location.href);
      url.searchParams.set('p',p.join(','));
      url.hash='studio';
      $('inspect').href=url.href;
    } else $('inspect').removeAttribute('href');
    $('runLabel').textContent=mode==='preview' ? 'Run search' : 'Run again';
    schedulePlots();
  }

  // Recompute SVG geometry at the rendered pixel size. The spectrum shows
  // only the requested samples, including the two-point case.
  const xy=(x,y) => number(x,2)+' '+number(y,2);
  function axes(id,left,xticks,yticks,xLabel,yLabel) {
    const el=$(id), {width:w,height:h}=el.getBoundingClientRect();
    const top=12,bottom=h-24,right=w-19;
    const x=v=>left+(v-xticks[0])*(right-left)/(xticks.at(-1)-xticks[0]);
    const y=v=>bottom-(v-yticks[0])*(bottom-top)/(yticks.at(-1)-yticks[0]);
    el.setAttribute('viewBox','0 0 '+w+' '+h);
    $(id+'Axes').innerHTML=xticks.map(t=>
      '<path class="axis" d="M'+xy(x(t),top)+'V'+bottom+'"/><text x="'+x(t)+'" y="'+(h-5)+'" text-anchor="middle">'+xLabel(t)+'</text>').join('')+
      yticks.map(t=>'<path class="axis '+(t===0?'zero':'')+'" d="M'+xy(left,y(t))+'H'+right+'"/><text x="'+(left-7)+'" y="'+(y(t)+4)+'" text-anchor="end">'+yLabel(t)+'</text>').join('');
    return {x,y,left,right};
  }
  function drawProfile() {
    const {p}=result, parent=$('profile');
    const positions=Array.from({length:9},(_,i)=>5*i-20);
    const shape=Array.from({length:201},(_,i)=>curve(p,i/5-20));
    const extended=Math.min(...shape)<-.4 || Math.max(...shape)>1.4;
    const {x,y,left}=axes('profile',36,parent.clientWidth>350 ? positions : positions.filter((_,i)=>!(i%2)),
      extended?[-1,0,1,2]:[-.5,0,.5,1,1.5],String,String);
    const path=a=>a.map((v,i)=>(i?'L':'M')+xy(x(i/5-20),y(v))).join('');
    const line=path(shape);
    $('shape').setAttribute('d',line);
    $('fill').setAttribute('d',line+'V'+y(0)+'H'+left+'Z');
    $('originalShape').setAttribute('d',path(shape.map((_,i)=>curve(best,i/5-20))));
    $('knots').innerHTML='<rect width="5" height="5" x="'+(left-2.5)+'" y="'+(y(0)-2.5)+'"/>'+
      p.map((v,i)=>'<circle cx="'+x(positions[i+1])+'" cy="'+y(v)+'" r="3.5"/>').join('');
    parent.setAttribute('aria-label','Profile g in matching units at positions −20 to 20 in steps of 5: 0, '+p.map(v=>number(v,4)).join(', '));
  }
  function drawSpectrum() {
    const {lo:l,hi:h,target:t}=settings, {T,stress,checks}=result;
    const low=minimum(stress), parent=$('spectrum');
    const divisions=Math.min(h-l,Math.max(1,Math.min(5,Math.floor((parent.clientWidth-81)/51))));
    const xt=Array.from({length:divisions+1},(_,i)=>l+Math.round(i*(h-l)/divisions));
    const range=100*(1-Math.min(t,low.value));
    const step=[.005,.01,.025,.05,.1,.2,.25,.5,1,2,3,5,10,20,25,30].find(d=>4*d>=range*1.03) || 30;
    const yt=Array.from({length:5},(_,i)=>100-(4-i)*step);
    const {x,y,left,right}=axes('spectrum',52,xt,yt,i=>number(k[i]),v=>+number(v,3)+'%');
    const line=values=>Array.from({length:h-l+1},(_,j)=>xy(x(j+l),y(100*values[j+l])));
    const a=line(T), b=line(stress);
    $('threshold').setAttribute('d','M'+xy(left,y(100*t))+'H'+right);
    $('nominalLine').setAttribute('d','M'+a.join('L'));
    $('stressLine').setAttribute('d',checks?'M'+b.join('L'):'');
    $('range').setAttribute('d',checks?'M'+a.join('L')+'L'+b.reverse().join('L')+'Z':'');
    $('diamond').setAttribute('transform','translate('+xy(x(low.at),y(low.value*100))+')');
    $('diamond').classList.toggle('amber',checks>0);
    parent.setAttribute('aria-label','Transmission between k = '+number(k[l])+' and '+number(k[h])+
      '. Lowest value '+pct(low.value)+' at k = '+number(k[low.at])+'. Target '+pct(t,2)+'.');
  }
  function schedulePlots() {
    if (!frame) frame=requestAnimationFrame(()=>{
      frame=0;
      drawProfile(); drawSpectrum();
      window.dispatchEvent(new CustomEvent('designchange',{detail:{p:result.p.slice()}}));
    });
  }

  function updateRows() {
    $('saved').hidden=!recent.length;
    $('empty').hidden=!!recent.length;
    $('rows').innerHTML='';
    for (const {id,config:s,data} of recent) {
      const row=$('rows').insertRow();
      row.classList.toggle('selected',active===id);
      const lowest=minimum(data.stress,s).value, ok=lowest>=s.target;
      const button=document.createElement('button');
      button.type='button'; button.textContent='View #'+id;
      button.setAttribute('aria-label','Restore run '+id);
      button.onclick=()=>{
        if (worker) return;
        active=id; result=data;
        configure(s);
        updateRows(); show('done');
        $('studio').focus({preventScroll:true});
        $('studio').scrollIntoView({block:'start'});
      };
      row.insertCell().appendChild(button);
      const cells=[
        ['Band k',number(k[s.lo])+' – '+number(k[s.hi])], ['Target',pct(s.target,2)],
        ['Error',s.tol?'±'+number(s.tol):'Off'],['Lowest',pct(lowest)],['Cost',cost(data.effort)],
        ['Result',ok?'Met':'Missed']
      ];
      for (const [label,value] of cells) {
        const td=row.insertCell();
        td.dataset.label=label;
        td.textContent=value;
        if (label==='Result' && !ok) td.classList.add('missed');
      }
    }
  }
  function start(event) {
    event.preventDefault();
    if (worker||!reference) return;
    $('notice').hidden=true;
    result=reference;
    active=0;
    updateRows();
    try {
      const task=new Worker('worker.js');
      worker=task;
      lock(true);
      show('running');
      $('stop').focus({preventScroll:true});
      task.onerror=task.onmessageerror=()=>{if (task===worker) failed();};
      task.onmessage=({data})=>{
        if (task!==worker) return;
        if (!data || !['progress','done'].includes(data.type) ||
          !vector(data.T,k.length)||!vector(data.stress,k.length)||!vector(data.p,8)||
          !Number.isFinite(data.effort)||!Number.isInteger(data.checks)||
          (data.type==='done' && data.checks!==(settings.tol?256:0))) { failed(); return; }
        result=data;
        if (data.type==='progress') { show('running'); return; }
        const moveFocus=document.activeElement===$('stop');
        terminate();
        active=++serial;
        recent.unshift({id:active,data,config:{...settings}});
        if (recent.length>5) recent.pop();
        updateRows();
        show('done');
        if (moveFocus) $('run').focus({preventScroll:true});
      };
      task.postMessage(settings);
    } catch { failed(); }
  }
  $('stop').onclick=()=>{
    terminate();
    show('stopped');
    $('run').focus({preventScroll:true});
  };
  $('reset').onclick=()=>{
    if (worker) return;
    configure(defaults);
    preview();
  };
  $('export').onclick=()=>{
    if (worker||!result) return;
    const {p,T,stress,checks,effort}=result;
    const {lo:l,hi:h,target:t,tol:e}=settings;
    const header=['k','Tnn_nominal','Tnn_lowest_tested','target_fraction','point_error','error_patterns',
      'slope_cost','state',...p.map((_,i)=>'g_over_star_at_'+(i*5-15))];
    const state=active?'complete':result===reference?'preview':'partial';
    const rows=Array.from({length:h-l+1},(_,i)=>[k[l+i],T[l+i],stress[l+i],t,e,checks,effort,state,...p]);
    const csv=[header,...rows].map(row=>row.join(',')).join('\r\n');
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    link.download='resonance-autopilot-'+(active||state)+'.csv';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  };
  try {
    const T=solve(best);
    if (!vector(T,k.length)) throw Error('Invalid preview.');
    reference={p:best,T,stress:T,effort:.013961958010974763,checks:0,count:0,progress:0};
    k.forEach((v,i)=>{
      if (i<k.length-1) lo.add(new Option(number(v),i));
      if (i>0) hi.add(new Option(number(v),i));
    });
    form.onsubmit=start;
    lo.onchange=hi.onchange=target.oninput=tol.oninput=preview;
    $('run').disabled=false;
    $('reset').onclick();
    lock(false);
    window.addEventListener('resize',schedulePlots);
  } catch { failed(); }
})();
