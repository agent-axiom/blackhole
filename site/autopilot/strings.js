// Show Re[u exp(-i phase)] at a fixed visual period, with a common scale.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = $('chainPlot'), ctx = canvas.getContext('2d');
  const slider = $('chainK'), motion = $('chainMotion');
  const colors = ['#a6efc9','#f9cd89','#96c6fd'];
  let p = window.KERNEL?.best, model, peak, massPeak, linkPeak, phase=1.8, width, height;
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible=false, last=0, frame=0;
  function draw() {
    if (!model || !width) return;
    ctx.clearRect(0,0,width,height);
    const left = width>500 ? 58 : 36, right = width-(width>500?38:20);
    const dx = (right-left)/160, gap=(height-36)/3;
    const x = n => left+n*dx;
    const center = j => 9+gap*(j+.5);
    const re = Math.cos(phase), im = Math.sin(phase);
    const y = (n,j) => center(j)+.365*gap*(model.u[n][j][0]*re+model.u[n][j][1]*im)/peak;
    ctx.lineWidth=1;
    ctx.font='11px ui-monospace, monospace';
    ctx.textAlign='center';
    for (let i=0;i<=160;i+=20) {
      ctx.fillStyle='#a1bfb3';ctx.strokeStyle='#93c5ae1c';
      ctx.beginPath();ctx.moveTo(x(i),12);ctx.lineTo(x(i),height-27);ctx.stroke();
      if(width>550 || i%40===0) ctx.fillText(String(i/4-20),x(i),height-10);
    }
    ctx.fillText('x−1',left*.48,height-10);
    const step=width>800?5:10;
    for (let i=0;i<=160;i+=step) for (let j=0;j<2;j++) {
      const start=y(i,j), end=y(i,j+1);
      const ratio=Math.sqrt(model.links[i][j]/linkPeak);
      ctx.strokeStyle='rgba(173,223,201,'+(.17+.45*ratio)+')';
      ctx.beginPath();ctx.moveTo(x(i),start);
      ctx.lineTo(x(i),start+(end-start)*.32);
      for(let a=0;a<8;a++)ctx.lineTo(x(i)+(a%2?1:-1)*(1.4+1.9*ratio),start+(end-start)*(.36+a*.04));
      ctx.lineTo(x(i),start+(end-start)*.68);ctx.lineTo(x(i),end);ctx.stroke();
    }
    for(let j=0;j<3;j++) {
      ctx.fillStyle=colors[j];ctx.fillText('0'+(j+1),left*.48,center(j)+3);
      ctx.lineWidth=1;ctx.strokeStyle=colors[j]+'44';
      ctx.setLineDash([2,5]);ctx.beginPath();ctx.moveTo(left,center(j));ctx.lineTo(right,center(j));ctx.stroke();ctx.setLineDash([]);
      ctx.strokeStyle=colors[j];ctx.lineWidth=1.8;
      ctx.beginPath();
      for(let i=0;i<=160;i++)ctx.lineTo(x(i),y(i,j));
      ctx.shadowBlur=9;ctx.shadowColor=colors[j];ctx.stroke();ctx.shadowBlur=0;
      for(let i=0;i<=160;i+=step) {
        const radius=1.3+2.35*Math.sqrt(model.mass[i][j]/massPeak);
        ctx.beginPath();ctx.arc(x(i),y(i,j),radius,0,2*Math.PI);ctx.fill();
      }
    }
  }
  function loop(t) {
    frame=0;
    if(!playing || !visible || document.hidden || !model){last=0;return;}
    if(last) phase=(phase+Math.min(60,t-last)*.0018)%(2*Math.PI);
    last=t;draw();frame=requestAnimationFrame(loop);
  }
  function schedule(){
    motion.textContent=playing?'Pause motion':'Play motion';
    if(visible && !frame && playing && model && !document.hidden)frame=requestAnimationFrame(loop);
  }
  function resize() {
    const dpr=Math.min(2,window.devicePixelRatio||1);
    width=canvas.clientWidth;height=canvas.clientHeight;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);draw();
  }
  function compute(){
    if(!p || !window.CHAIN || !window.BAND) return;
    const i=Number(slider.value);
    const k=window.BAND.k[i];
    $('chainLabel').textContent='k = '+k.toFixed(3);
    slider.setAttribute('aria-valuetext','k = '+k.toFixed(3));
    try {
      model=window.CHAIN.solve(p,i);
      const ref=window.BAND.solve(p)[i];
      peak=Math.max(...model.u.flat().map(v=>Math.hypot(...v)),1e-12);
      massPeak=Math.max(...model.mass.flat());
      linkPeak=Math.max(...model.links.flat());
      $('chainValue').textContent=(model.T*100).toFixed(5)+'%';
      $('fieldValue').textContent=(ref*100).toFixed(5)+'%';
      $('chainDiff').textContent=Math.abs(ref-model.T).toExponential(2);
      $('chainRatio').textContent=(model.rho[160]/model.rho[0]).toFixed(4);
      draw(); schedule();
    }catch(e){
      model=null;ctx.clearRect(0,0,width,height);
      for(const id of ['chainValue','fieldValue','chainDiff','chainRatio'])$(id).textContent='—';
      $('chainHelp').textContent='The chain calculation could not be evaluated for this profile.';
      console.error(e);
    }
  }
  window.addEventListener('designchange',e=>{p=e.detail.p;compute();});
  slider.addEventListener('input',compute);
  $('chainExport').addEventListener('click',()=>{
    if(!model) return;
    const rows=[['xi','k','rho','P1','P2','P3','c12','c23','Re_u1','Im_u1','Re_u2','Im_u2','Re_u3','Im_u3']];
    model.u.forEach((u,i)=>rows.push([i/4-20,window.BAND.k[+slider.value],model.rho[i],
      ...model.mass[i],...model.links[i],...u.flat()]));
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
    link.download='string-response.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1200);
  });
  motion.addEventListener('click',()=>{playing=!playing;schedule();});
  document.addEventListener('visibilitychange',schedule);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();}).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  resize(); compute(); schedule();
})();
