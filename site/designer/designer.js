/* Resonance Designer — a profile is the only input to the live spectrum. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const buttons = Array.from(document.querySelectorAll('[data-start]'));
  const editor = $('editor'), spectrum = $('spectrum'), probe = $('probe');
  const controls = $('point'), height = $('height');
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const pct = value => (100 * value).toFixed(3) + '%';
  const freq = v => v.toFixed(3);
  const attrs = (el, data) => {
    for (const [key, val] of Object.entries(data)) el.setAttribute(key, val);
  };
  function unavailable(error) {
    $('notice').hidden = false;
    $('studio').inert = true;
    $('summary').textContent = 'Calculation unavailable.';
    if (error) console.error(error);
  }
  if (!window.BAND) return unavailable();

  const { k, best, simple, solve, curve } = window.BAND;
  const presets = { bare: Array(8).fill(0), simple, best, locked:window.KERNEL.locked };
  const names = { bare:'No control', simple:'Simple', best:'Broadband', locked:'Matched band', current:'Current' };
  const detailColumns = ['bare','simple','best','current'];
  const positions = best.map((_, i) => -15 + 5 * i);
  const undo = [], results = {};
  const same = (a,b) => a.every((v,i) => v === b[i]);
  const start = new URL(location.href).searchParams.get('p');
  const shared = start && start.split(',').map(s => s.trim() ? Number(s) : NaN);
  const valid = shared && shared.length === 8 && shared.every(v => v >= -.5 && v <= 1.5);
  let p = valid ? shared : best.slice();
  let focus = 3, zoom = false, autoProbe = true, frame, drag, profile, plot;
  const details = $('rows').closest('details');
  const knobs = positions.map((xi, i) => {
    controls.add(new Option(xi, i));
    const knob = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    attrs(knob, { class:'knob', r:6, tabindex:0, role:'slider', 'aria-label':'Height at x minus 1 = ' + xi,
      'aria-orientation':'vertical', 'aria-valuemin':-.5, 'aria-valuemax':1.5 });
    knob.addEventListener('focus', () => select(i));
    knob.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        knobs[clamp(i + (e.key === 'ArrowLeft' ? -1 : 1), 0, 7)].focus();
      } else adjust(e);
    });
    $('handles').appendChild(knob);
    return knob;
  });

  function evaluate(settings) {
    const values = solve(settings);
    const min = Math.min(...values);
    if (!Number.isFinite(min) || values.length !== k.length) throw Error('Invalid transmission data');
    return { values, min, at:values.indexOf(min), hits:values.filter(v => v > .99).length };
  }
  function select(index) {
    focus = index;
    controls.value = index;
    height.value = +p[index].toFixed(6);
    knobs.forEach((knob,i) => knob.classList.toggle('selected', i === focus));
    if (profile) attrs($('ring'), { cx:profile.x(positions[index]), cy:profile.y(p[index]) });
  }
  function remember(before) {
    if (undo.length === 40) undo.shift();
    undo.push(before.slice());
    $('undo').disabled = false;
  }
  function change(values) {
    if (same(values,p)) return;
    remember(p);
    p = values.slice();
    update();
  }
  function setHeight(value) {
    const next = p.slice();
    next[focus] = +clamp(value, -.5, 1.5).toFixed(6);
    change(next);
    select(focus);
  }
  function adjust(e) {
    const step = e.shiftKey ? .1 : .01;
    const target = { ArrowUp:p[focus] + step, ArrowDown:p[focus] - step, Home:-.5, End:1.5 };
    if (Object.hasOwn(target,e.key)) {
      e.preventDefault();
      setHeight(target[e.key]);
    }
  }

  // Draw at the rendered pixel size to keep axis labels readable on small screens.
  function axes(el, group, xTicks, yTicks, xLabel, yLabel, x0, x1, y0, y1, left) {
    const { width, height } = el.getBoundingClientRect();
    const right = width - 18, top = 14, bottom = height - 26;
    const sx = (right - left) / (x1 - x0), sy = (bottom - top) / (y1 - y0);
    const x = t => left + sx * (t - x0), y = t => bottom - sy * (t - y0);
    el.setAttribute('viewBox', `0 0 ${width} ${height}`);
    $(group).innerHTML =
      xTicks.map(t => `<path class="axis" d="M${x(t)} ${top}V${bottom}"/>
        <text x="${x(t)}" y="${bottom+20}" text-anchor="middle">${xLabel(t)}</text>`).join('') +
      yTicks.map(t => `<path class="axis ${t === 0 ? 'zero' : ''}" d="M${left} ${y(t)}H${right}"/>
        <text x="${left-8}" y="${y(t)+4}" text-anchor="end">${yLabel(t)}</text>`).join('');
    return { x,y,sx,sy,left,right,top,bottom,y0 };
  }
  function drawProfile() {
    // Hermite interpolation may overshoot the [-0.5, 1.5] knot range.
    profile = axes(editor, 'editGrid', editor.clientWidth < 355 ? [-20,-10,0,10,20] : [-20,...positions],
      [-.5,0,.5,1,1.5], String, String, -20,20,-.8,1.8,39);
    const { x,y } = profile;
    const line = Array.from({length:241}, (_,i) => {
      const t = i/6-20;
      return `${i ? 'L' : 'M'}${x(t).toFixed(2)} ${y(curve(p,t)).toFixed(2)}`;
    }).join('');
    $('shape').setAttribute('d',line);
    $('fill').setAttribute('d',line + `V${y(0)}H${x(-20)}Z`);
    attrs($('anchor'),{ x:x(-20)-3, y:y(0)-3 });
    knobs.forEach((knob,i) => attrs(knob,{cx:x(positions[i]), cy:y(p[i]), 'aria-valuenow':p[i]}));
    select(focus);
  }
  function drawSpectrum() {
    const { current, bare } = results;
    const loss = 100 * (1 - Math.min(current.min, bare.min));
    const span = zoom ? 2 : Math.min(100, Math.ceil(loss * 1.05 / 4) * 4);
    const ticks = Array.from({length:5}, (_,i) => 100 - span * i/4);
    plot = axes(spectrum, 'spectrumGrid', [.01,.045,.08,.115,.15], ticks,
      t => String(t), t => t + '%', k[0], k[k.length-1], 100-span, 100, zoom ? 51 : 42);
    const { x,y,left,right,top,bottom } = plot;
    attrs($('clip'),{x:left,y:top-2,width:right-left,height:bottom-top+2});
    $('spectrumGrid').insertAdjacentHTML('beforeend',
      `<path fill="#a5c5fc" fill-opacity=".08" d="M${left} ${top}H${right}V${y(99)}H${left}Z"/>
       <path fill="none" stroke="#a5c5fc" stroke-width="1.6" stroke-dasharray="2 4" d="M${left} ${y(99)}H${right}"/>`);
    const line = ({values}) => values.map((v,i) => `${i ? 'L' : 'M'}${x(k[i]).toFixed(2)} ${y(v*100).toFixed(2)}`).join('');
    $('original').setAttribute('d',line(bare));
    $('response').setAttribute('d',line(current));
    const tooLow = current.min*100 < plot.y0;
    $('worstMark').innerHTML = tooLow ? '' :
      `<path d="M${x(k[current.at])} ${y(current.min*100)-7}l7 7-7 7-7-7Z" stroke="#aaefce" stroke-width="2" fill="#081d1a"/>`;
    $('zoomNote').textContent = zoom
      ? 'Values below 98% are outside the plot. The readout still shows both profiles.'
      : 'The diamond marks the minimum. Move the cursor or the slider to inspect a frequency.';
    showProbe(autoProbe ? current.at : +probe.value);
  }
  function showProbe(i) {
    probe.value = i;
    const a = results.current.values[i], b = results.bare.values[i];
    $('freq').textContent = freq(k[i]);
    $('current').textContent = pct(a);
    $('reference').textContent = pct(b);
    probe.setAttribute('aria-valuetext',`k = ${freq(k[i])}, current ${pct(a)}, baseline ${pct(b)}`);
    const { x,y,top,bottom,y0 } = plot;
    $('probeLine').setAttribute('d',`M${x(k[i])} ${top}V${bottom}`);
    const dot = (v,color) => v*100 < y0 ? '' :
      `<circle cx="${x(k[i])}" cy="${y(v*100)}" r="3.5" fill="${color}" stroke="#081d1a"/>`;
    $('pick').innerHTML = dot(b,'#ffcc87') + dot(a,'#aaefce');
  }
  function inspect(e) {
    const px = e.clientX - spectrum.getBoundingClientRect().left;
    const t = k[0] + (px - plot.left) / plot.sx;
    const i = k.reduce((j,v,i) => Math.abs(v-t) < Math.abs(k[j]-t) ? i : j, 0);
    autoProbe = false;
    showProbe(i);
  }

  function rows() {
    if (!details.open) return;
    $('rows').innerHTML = k.map((v,i) =>
      `<tr class="${results.current.at === i ? 'selected' : ''}"><th scope="row">${freq(v)}</th>` +
      detailColumns.map(key => `<td>${pct(results[key].values[i])}</td>`).join('') + '</tr>'
    ).join('');
  }
  function report() {
    const { min, at, hits } = results.current;
    const gain = (min - results.bare.min) * 100;
    $('minimum').textContent = pct(min);
    $('minimum').classList.toggle('warn', min <= .99);
    $('worst').innerHTML = `<small>k =</small> ${freq(k[at])}`;
    $('hits').innerHTML = `${hits} <small>/ ${k.length}</small>`;
    $('gain').innerHTML = `${gain > 0 ? '+' : ''}${gain.toFixed(2)} <small>pp</small>`;
    const limit = 1 / Math.cosh(window.KERNEL.star * (p[7]-1)) ** 2;
    const count = k.length - hits;
    $('summary').textContent = (count === 0 ? 'All samples exceed 99%.' :
      `${count} sample${count === 1 ? '' : 's'} at or below 99%.`) +
      ` As k → 0, transmission tends to ${pct(limit)}.`;
    $('comparison').innerHTML = Object.entries(names).map(([key,name]) => {
      const row = results[key];
      return `<tr class="${key === 'current' ? 'selected' : ''}"><th scope="row">${name}</th>
        <td>${pct(row.min)}</td><td>${freq(k[row.at])}</td><td>${row.hits} / ${k.length}</td></tr>`;
    }).join('');
    rows();
  }
  function update() {
    $('manual').hidden = true;
    const choice = Object.keys(presets).find(key => same(p,presets[key]));
    buttons.forEach(el => el.setAttribute('aria-pressed',el.dataset.start === choice));
    $('profileLabel').textContent = names[choice] || 'Custom';
    drawProfile();
    if (!frame) frame = requestAnimationFrame(calculate);
  }
  function calculate() {
    frame = null;
    try {
      const choice = Object.keys(presets).find(key => same(p,presets[key]));
      results.current = choice ? results[choice] : evaluate(p);
      drawSpectrum();
      report();
    } catch (error) {
      unavailable(error);
    }
  }

  // Starting close to a dot locks x; elsewhere a stroke edits all crossed knots.
  // Interpolate missed pointer events so even a fast swipe draws a continuous line.
  function pointer(e) {
    const bounds = editor.getBoundingClientRect();
    const x = e.clientX - bounds.left, y = e.clientY - bounds.top;
    const i = clamp(Math.round((x-profile.left)/(5*profile.sx))-1,0,7);
    return { x,y,i };
  }
  function paint(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const { i,y } = pointer(e);
    const end = drag.locked ? drag.index : i;
    const value = drag.locked ? drag.before[end] + (drag.y-y)/profile.sy : (profile.y(0)-y)/profile.sy;
    const distance = Math.abs(end-drag.last);
    const target = clamp(value,-.5,1.5);
    for (let step = distance ? 1 : 0; step <= distance; step++) {
      const index = drag.last + Math.sign(end-drag.last)*step;
      p[index] = +(distance ? drag.value+(target-drag.value)*step/distance : target).toFixed(5);
    }
    drag.last = focus = end;
    drag.value = target;
    update();
  }
  editor.addEventListener('pointerdown', e => {
    if (e.button !== 0 || drag) return;
    const { i,x,y } = pointer(e);
    if (x < profile.left+profile.sx*2.5 || x > profile.right+13 || y > profile.bottom+5) return;
    const locked = Math.hypot(x-profile.x(positions[i]), y-profile.y(p[i])) < 16;
    editor.setPointerCapture(e.pointerId);
    select(i);
    drag = { id:e.pointerId, before:p.slice(), index:i, last:i, y, locked };
    if (!locked) paint(e);
  });
  editor.addEventListener('pointermove',paint);
  editor.addEventListener('lostpointercapture', e => {
    if (!drag || drag.id !== e.pointerId) return;
    if (!same(p,drag.before)) remember(drag.before);
    drag = null;
  });

  controls.addEventListener('change', () => select(+controls.value));
  height.addEventListener('change', () => {
    if (Number.isFinite(height.valueAsNumber)) setHeight(height.valueAsNumber);
    else select(focus);
  });
  height.addEventListener('keydown', e => {
    if (e.key === 'Enter') height.blur();
    else if (e.key === 'Escape') select(focus);
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') adjust(e);
  });
  $('up').onclick = () => setHeight(p[focus]+.01);
  $('down').onclick = () => setHeight(p[focus]-.01);
  buttons.forEach(el => { el.onclick = () => change(presets[el.dataset.start]); });
  $('undo').onclick = () => {
    if (!undo.length) return;
    p = undo.pop();
    $('undo').disabled = !undo.length;
    update();
  };
  $('reset').onclick = () => change(best);
  probe.max = k.length-1;
  probe.oninput = () => { autoProbe = false; showProbe(+probe.value); };
  $('jump').onclick = () => { autoProbe = true; showProbe(results.current.at); };
  spectrum.addEventListener('pointerdown',inspect);
  spectrum.addEventListener('pointermove',inspect);
  $('zoom').onclick = () => {
    zoom = !zoom;
    $('zoom').setAttribute('aria-pressed',zoom);
    $('zoom').textContent = zoom ? 'Show full range' : 'Zoom 98–100%';
    drawSpectrum();
  };
  details.addEventListener('toggle',rows);
  window.addEventListener('resize', () => { drawProfile(); drawSpectrum(); });

  $('share').onclick = async () => {
    const url = new URL(location.href);
    url.search = '';
    url.searchParams.set('p',p.join(','));
    url.hash = 'studio';
    try {
      await navigator.clipboard.writeText(url.href);
      $('share').textContent = 'Link copied';
      setTimeout(() => { $('share').textContent = 'Copy design link'; },1800);
    } catch {
      $('manual').hidden = false;
      $('url').value = url.href;
      $('url').select();
    }
  };
  $('csv').onclick = () => {
    if (frame) { cancelAnimationFrame(frame); calculate(); }
    const headings = ['k','Tnn_bare','Tnn_simple','Tnn_broadband','Tnn_matched_band','Tnn_current',
      ...positions.map(x => 'g_over_star_at_' + x)];
    const rows = k.map((v,i) => [v, ...Object.keys(names).map(key => results[key].values[i]), ...p]);
    const csv = [headings,...rows].map(row => row.join(',')).join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    link.download = 'resonance-design.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href),1000);
  };

  try {
    $('count').textContent = `Neutral transmission at ${k.length} equally spaced frequencies`;
    for (const [key, values] of Object.entries(presets)) results[key] = evaluate(values);
    update();
    cancelAnimationFrame(frame);
    calculate();
  } catch (error) {
    unavailable(error);
  }
})();
