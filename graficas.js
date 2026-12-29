// Gráficas de los sistemas. Datos agregados en desarrollos/datos.js (window.DGO). Los colores salen del texto de cada franja.
{
  const NS = 'http://www.w3.org/2000/svg', CAP = 'Capital propio';
  const n = (v, d = 0) => v.toFixed(d).replace('.', ',').replace('-', '−');
  const sg = (v, d = 0) => (v > 0 ? '+' : '') + n(v, d);
  const el = (t, a, p, x) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (x != null) e.textContent = x; p.appendChild(e); return e; };
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const fecha = f => { const p = f.split('-'); return MES[+p[1] - 1] + ' de ' + p[0]; };
  const cif = k => `<div class="cif"><b class="num">${k[0]}</b><span>${k[1]}</span></div>`;
  const serie = d => d.uso === CAP ? d.curva : d.rcurva;

  // filas de la portada
  document.querySelectorAll('[data-filas]').forEach(g => {
    g.innerHTML = DGO.filter(d => d.uso === g.dataset.filas).map(d => {
      const v = serie(d).map(p => p[1]), hi = Math.max(...v), lo = Math.min(...v), Y = x => (75 - 72 * (x - lo) / (hi - lo)).toFixed(1);
      const P = v.map((x, i) => (i ? 'L' : 'M') + (400 * i / (v.length - 1)).toFixed(1) + ' ' + Y(x)).join('');
      const k = d.uso === CAP ? [[sg(d.total) + ' %', 'acumulado'], ['−' + n(d.dd, 1) + ' %', 'caída máxima'], [n(d.wr) + ' %', 'aciertos']]
        : [[n(d.wr) + ' %', 'aciertos'], [d.dias + ' %', 'días con operación'], [d.racha, 'peor racha de pérdidas']];
      return `<a href="desarrollos/index.html#${d.id}"><div><h3>${d.nombre}</h3><small>${d.mercado}, simulado${d.estado === 'En vivo' ? '.<br>Mismas operaciones que la cuenta real de mayo a diciembre de 2026' : ''}</small></div>
        <svg viewBox="0 0 400 78" preserveAspectRatio="none" aria-hidden="true"><path d="M0 ${Y(0)}H400" stroke="currentColor" stroke-opacity=".35" vector-effect="non-scaling-stroke"/><path d="${P}" fill="none" stroke="${d.uso === CAP ? '#15140f' : '#ddb748'}" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>${k.map(cif).join('')}</a>`;
    }).join('');
  });

  const paso = r => [5, 10, 20, 25, 50, 100].find(o => r / o <= 5) || 200;

  function curva(box, d) {
    box.querySelectorAll('svg,.tip').forEach(e => e.remove());
    const f = d.uso !== CAP, col = f ? '#ddb748' : '#15140f', W = box.clientWidth, H = innerWidth < 700 ? 240 : 320, L = 50, R = 8, T = 10, B = 28;
    const c = serie(d), ts = c.map(p => +new Date(p[0])), vs = c.map(p => p[1]), x0 = ts[0], x1 = ts[ts.length - 1];
    const st = paso(Math.max(...vs) - Math.min(...vs)), lo = Math.floor(Math.min(...vs) / st) * st, hi = Math.ceil(Math.max(...vs) / st) * st;
    const X = t => L + (W - L - R) * (t - x0) / (x1 - x0), Y = v => T + (H - T - B) * (hi - v) / (hi - lo);
    const s = el('svg', { height: H, viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `Resultado simulado de ${d.nombre}, de 2024 a 2026: ${f ? sg(d.rtot) + ' unidades de riesgo' : sg(d.total) + ' %'}` }, box);
    for (let v = lo; v <= hi; v += st) {
      el('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: 'currentColor', 'stroke-opacity': v ? .16 : .7 }, s);
      el('text', { x: L - 9, y: Y(v) + 4, 'text-anchor': 'end' }, s, n(v) + (f ? '' : ' %'));
    }
    for (const a of ['2024', '2025', '2026']) el('text', { x: X(Math.max(x0, +new Date(a + '-01-01'))), y: H - 6 }, s, a);
    el('path', { d: c.map((p, i) => (i ? 'L' : 'M') + X(ts[i]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(''), fill: 'none', stroke: col, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, s);
    const g = el('line', { y1: T, y2: H - B, stroke: 'currentColor', opacity: 0 }, s), o = el('circle', { r: 5, fill: col, stroke: f ? '#0d4552' : '#fff', 'stroke-width': 2, opacity: 0 }, s);
    const t = document.createElement('div'); t.className = 'tip'; box.appendChild(t);
    const mueve = e => {
      const r = s.getBoundingClientRect(), q = x0 + (e.clientX - r.left - L) / (W - L - R) * (x1 - x0); let i = 0;
      while (i < ts.length - 1 && Math.abs(ts[i + 1] - q) <= Math.abs(ts[i] - q)) i++;
      const x = X(ts[i]), y = Y(vs[i]);
      g.setAttribute('x1', x); g.setAttribute('x2', x); o.setAttribute('cx', x); o.setAttribute('cy', y); g.setAttribute('opacity', .5); o.setAttribute('opacity', 1);
      t.textContent = `${fecha(c[i][0])}: ${sg(vs[i], 1)}${f ? ' unidades' : ' %'}`; t.style.opacity = 1;
      t.style.left = Math.max(0, Math.min(W - t.offsetWidth, x - t.offsetWidth / 2)) + 'px';
      t.style.top = (r.top - box.getBoundingClientRect().top + y - t.offsetHeight - 12) + 'px';
    };
    s.addEventListener('pointermove', mueve); s.addEventListener('pointerdown', mueve);
    s.addEventListener('pointerleave', () => { g.setAttribute('opacity', 0); o.setAttribute('opacity', 0); t.style.opacity = 0; });
  }

  function barras(box, d) {
    box.querySelectorAll('svg').forEach(e => e.remove());
    const f = d.uso !== CAP, k = f ? d.wrsem : d.sem, W = box.clientWidth, H = innerWidth < 700 ? 240 : 320, T = 26, B = 46, w = W / k.length, bw = Math.min(58, w - 8);
    const vs = k.map(p => p[1]), hi = f ? 70 : Math.max(0, ...vs), lo = f ? 0 : Math.min(0, ...vs), low = lo < 0 ? 22 : 0;
    const Y = v => T + (H - T - B - low) * (hi - v) / (hi - lo);
    const s = el('svg', { height: H, viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': (f ? 'Aciertos' : 'Resultado') + ' por semestre: ' + k.map(p => p[0] + ' ' + n(p[1], 1) + ' %').join(', ') }, box);
    k.forEach((p, i) => {
      const v = p[1], y = Math.min(Y(0), Y(v)), h = Math.max(2, Math.abs(Y(v) - Y(0))), cx = i * w + w / 2, flojo = f ? v < 50 : v < 0;
      el('rect', { x: cx - bw / 2 + 1, y: y + 1, width: bw - 2, height: Math.max(1, h - 1), fill: flojo ? 'none' : (f ? '#ddb748' : '#15140f'), stroke: f ? '#ddb748' : '#15140f', 'stroke-width': 2 }, s);
      el('text', { x: cx, y: !f && v < 0 ? y + h + 18 : y - 7, 'text-anchor': 'middle', class: 'v' }, s, f ? n(v) : sg(v));
      el('text', { x: cx, y: H - 24, 'text-anchor': 'middle' }, s, p[0].slice(5) === 'S1' ? '1.º' : '2.º');
      if (i % 2 === 0) el('text', { x: cx + w / 2, y: H - 6, 'text-anchor': 'middle' }, s, p[0].slice(0, 4));
    });
    el('line', { x1: 0, x2: W, y1: Y(0), y2: Y(0), stroke: 'currentColor', 'stroke-opacity': .7 }, s);
    if (f) el('line', { x1: 0, x2: W, y1: Y(50), y2: Y(50), stroke: '#fff', 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, s);
  }

  // fichas completas
  document.querySelectorAll('[data-fichas]').forEach(g => {
    const L = DGO.filter(d => d.uso === g.dataset.fichas);
    document.querySelector(`[data-saltos="${g.dataset.fichas}"]`).innerHTML = L.map(d => `<a href="#${d.id}">${d.nombre}</a>`).join('');
    g.innerHTML = L.map(d => {
      const f = d.uso !== CAP;
      const k = f ? [[n(d.reto) + ' %', 'de las evaluaciones superadas, en simulación'], [n(d.wr) + ' %', 'operaciones ganadoras'], ['1 a 1', 'riesgo y objetivo iguales'], [d.dias + ' %', 'de los días con operación'], [d.racha, 'pérdidas seguidas en la peor racha'], ['−' + n(d.rdd), 'unidades de riesgo en la peor caída']]
        : [[sg(d.total) + ' %', 'acumulado de 2024 a 2026'], ['−' + n(d.dd, 1) + ' %', 'caída máxima'], [n(d.pf, 2), 'ganados por cada 1 perdido'], [n(d.wr) + ' %', 'operaciones ganadoras'], [d.ops, 'operaciones'], [d.racha, 'pérdidas seguidas en la peor racha']];
      return `<article class="ficha" id="${d.id}"><div class="f-cab"><div><h3>${d.nombre}</h3><small>${d.mercado}, ${d.estado === 'En vivo' ? 'en vivo en MQL5' : 'resultados simulados'}</small></div><div><p>${d.frase}</p>${d.estado === 'En vivo' ? '<a class="bot lleno" href="https://www.mql5.com/es/signals/2358536" target="_blank" rel="noopener">Ver la cuenta real en MQL5</a>' : ''}</div></div>
        <div class="cifras">${k.map(cif).join('')}</div>
        <div class="grafs"><div><h4>${f ? 'Resultado simulado, en unidades de riesgo' : 'Ganancia simulada acumulada'}</h4></div><div><h4>${f ? 'Aciertos por semestre, en %. La línea marca el 50' : 'Resultado de cada semestre, en %'}</h4></div></div></article>`;
    }).join('');
    const pinta = () => g.querySelectorAll('.grafs').forEach((x, i) => { curva(x.children[0], L[i]); barras(x.children[1], L[i]); });
    pinta();
    let ancho = g.clientWidth;
    new ResizeObserver(() => { if (g.clientWidth !== ancho) { ancho = g.clientWidth; pinta(); } }).observe(g);
    if (document.fonts) document.fonts.ready.then(pinta);
  });
  if (location.hash) { const h = document.getElementById(location.hash.slice(1)); if (h) h.scrollIntoView(); }
}
