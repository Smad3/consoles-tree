(function () {
  'use strict';

  const MON = ['січ', 'лют', 'бер', 'кві', 'тра', 'чер', 'лип', 'сер', 'вер', 'жов', 'лис', 'гру'];
  const TYPE_ICON = { home: '🏠', handheld: '🎮', hybrid: '🔀' };
  const STORE_KEY = 'console-tree-collection-v1';
  const VIEW_KEY = 'console-tree-view-v1';
  const NS = 'http://www.w3.org/2000/svg';
  const mq = window.matchMedia('(max-width: 700px)');

  const $ = (s, r) => (r || document).querySelector(s);
  function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function svgEl(tag, attrs) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; }
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  // ---------- дані ----------
  const byId = {}; CONSOLES.forEach(c => { byId[c.id] = c; });
  const laneOf = {}; LANES.forEach(l => { laneOf[l.id] = l; });
  const groupOf = {}; GROUPS.forEach(g => { groupOf[g.id] = g; });
  const makerKey = c => groupOf[laneOf[c.lane].group].maker;
  const colorOf = c => MAKERS[makerKey(c)].color;
  const EDGES = []
    .concat(SUCC.map(([a, b]) => ({ type: 'succ', a, b })))
    .concat(ORIG.map(([a, b, note]) => ({ type: 'orig', a, b, note })))
    .concat(COMP.map(([a, b]) => ({ type: 'comp', a, b })));

  // ---------- збереження (localStorage; усе в try/catch) ----------
  let collection = {}, storageOk = true;
  try { collection = JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; } catch (e) { storageOk = false; collection = {}; }
  function saveCollection() { try { localStorage.setItem(STORE_KEY, JSON.stringify(collection)); } catch (e) { storageOk = false; } }
  function loadView() {
    const v = { mode: 'compact', wide: true, zoom: 100, frames: 'all' };
    try {
      const s = JSON.parse(localStorage.getItem(VIEW_KEY) || '{}') || {};
      if (s.mode === 'exact' || s.mode === 'compact') v.mode = s.mode;
      if (typeof s.wide === 'boolean') v.wide = s.wide;
      if (s.frames === 'all' || s.frames === 'sel') v.frames = s.frames;
      if (typeof s.zoom === 'number' && s.zoom >= 70 && s.zoom <= 150) v.zoom = s.zoom;
    } catch (e) { /* ignore */ }
    return v;
  }
  function saveView() { try { localStorage.setItem(VIEW_KEY, JSON.stringify(state.view)); } catch (e) { /* ignore */ } }

  // ---------- стан ----------
  function freshFilters() {
    return {
      makers: new Set(Object.keys(MAKERS)), types: new Set(Object.keys(TYPES)),
      from: 1972, to: 2026, coll: 'all',
      rel: { succ: true, orig: true, comp: true, frames: true },
      frames: new Set(FRAMES.map(f => f.id))
    };
  }
  const state = Object.assign(freshFilters(), { sel: null, view: loadView() });

  const stage = $('#stage'), viewport = $('#viewport'), panel = $('#panel');
  let nodeEls = {}, frameEls = [], edgeEls = [], L = null, visSet = new Set(), headH = 0;

  function passes(c) {
    if (!state.makers.has(makerKey(c)) || !state.types.has(c.type)) return false;
    if (c.year < state.from || c.year > state.to) return false;
    return state.coll === 'all' || (state.coll === 'none' ? !collection[c.id] : collection[c.id] === state.coll);
  }

  // ---------- іконки ----------
  function mediaIcon(kind, col, size, withTitle) {
    const s = svgEl('svg', { viewBox: '0 0 24 24', width: size, height: size });
    if (withTitle) {
      const t = svgEl('title', {}); t.textContent = 'Носій: ' + (MEDIA_NAMES[kind] || kind); s.append(t);
      s.append(svgEl('rect', { x: 0, y: 0, width: 24, height: 24, fill: 'transparent' }));
    }
    const A = (tag, a) => s.append(svgEl(tag, Object.assign({ fill: 'none', stroke: col, 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, a)));
    switch (kind) {
      case 'cd': A('circle', { cx: 12, cy: 12, r: 9.5 }); A('circle', { cx: 12, cy: 12, r: 2.6 }); break;
      case 'dvd': A('circle', { cx: 12, cy: 12, r: 9.5 }); A('circle', { cx: 12, cy: 12, r: 5.6, 'stroke-width': 1.2 }); A('circle', { cx: 12, cy: 12, r: 1.8 }); break;
      case 'bluray': A('circle', { cx: 12, cy: 12, r: 9.5 }); A('circle', { cx: 12, cy: 12, r: 2.4 }); A('path', { d: 'M12 2.5 A9.5 9.5 0 0 1 21.5 12', 'stroke-width': 4 }); break;
      case 'minidisc': A('circle', { cx: 12, cy: 12, r: 6.8 }); A('circle', { cx: 12, cy: 12, r: 2 }); break;
      case 'umd': A('rect', { x: 3.5, y: 3.5, width: 17, height: 17, rx: 3.5 }); A('circle', { cx: 12, cy: 13, r: 4.2 }); A('path', { d: 'M8 3.5 V7 H16 V3.5', 'stroke-width': 1.4 }); break;
      case 'cart': A('rect', { x: 5, y: 3, width: 14, height: 18, rx: 2 }); A('path', { d: 'M5 8 H19' }); A('rect', { x: 8, y: 11, width: 8, height: 6, rx: 1, 'stroke-width': 1.4 }); break;
      case 'gbcart': A('path', { d: 'M5 3 H15.5 L19 6.5 V21 H5 Z' }); A('path', { d: 'M8 11 H16 M8 15 H16', 'stroke-width': 1.5 }); break;
      case 'card': A('path', { d: 'M7 3 H16 L18.5 5.5 V21 H7 Z' }); A('path', { d: 'M10 18 V16 M12.7 18 V16 M15.4 18 V16', 'stroke-width': 1.5 }); break;
      default: A('circle', { cx: 12, cy: 12, r: 9 });
    }
    return s;
  }

  // Контури simple-icons мають поля в квадраті 24×24: міряємо справжні межі й обрізаємо viewBox.
  const bboxCache = {};
  let measurer = null;
  function iconBox(slug) {
    if (bboxCache[slug]) return bboxCache[slug];
    let vb = '0 0 24 24';
    try {
      if (!measurer) {
        measurer = svgEl('svg', { width: 0, height: 0, 'aria-hidden': 'true' });
        measurer.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden';
        document.body.append(measurer);
      }
      const p = svgEl('path', { d: ICONS[slug].path }); measurer.append(p);
      const b = p.getBBox(); measurer.removeChild(p);
      if (b.width > 0 && b.height > 0) {
        const pad = Math.max(b.width, b.height) * 0.04;
        vb = `${(b.x - pad).toFixed(2)} ${(b.y - pad).toFixed(2)} ${(b.width + 2 * pad).toFixed(2)} ${(b.height + 2 * pad).toFixed(2)}`;
      }
    } catch (e) { /* залишаємо повний квадрат */ }
    return (bboxCache[slug] = vb);
  }
  function lighten(hex, t) {
    const n = parseInt(hex.slice(1), 16);
    const mix = c => Math.round(c + (255 - c) * t);
    return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(c => mix(c).toString(16).padStart(2, '0')).join('');
  }
  function iconSvg(slug, color, size) {
    const ic = ICONS[slug];
    const vb = iconBox(slug);
    let w = size || '100%';
    if (size) { const q = vb.split(' ').map(Number); w = Math.min(size * 3.2, Math.round(size * q[2] / q[3])); }
    const s = svgEl('svg', { viewBox: vb, width: w, height: size || '100%', role: 'img', 'aria-label': ic.title });
    const t = svgEl('title', {}); t.textContent = ic.title; s.append(t);
    s.append(svgEl('path', { d: ic.path, fill: lighten(color, 0.62) }));
    return s;
  }

  function genericThumb(type, color) {
    const s = svgEl('svg', { viewBox: '0 0 48 32', width: '100%', height: '100%', 'aria-hidden': 'true' });
    const A = (tag, a) => s.append(svgEl(tag, Object.assign({ fill: color + '30', stroke: color, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, a)));
    if (type === 'handheld') {
      A('rect', { x: 4, y: 5, width: 40, height: 22, rx: 6 });
      A('rect', { x: 15, y: 9, width: 18, height: 13, rx: 1.5, fill: color + '55' });
      A('path', { d: 'M8 16 H13 M10.5 13.5 V18.5', fill: 'none' });
      A('circle', { cx: 38, cy: 14, r: 1.7, fill: color }); A('circle', { cx: 35, cy: 19, r: 1.7, fill: color });
    } else if (type === 'hybrid') {
      A('rect', { x: 12, y: 4, width: 24, height: 24, rx: 2.5, fill: color + '55' });
      A('rect', { x: 3.5, y: 5, width: 6.5, height: 22, rx: 3 });
      A('rect', { x: 38, y: 5, width: 6.5, height: 22, rx: 3 });
    } else {
      A('rect', { x: 3, y: 10, width: 42, height: 16, rx: 3 });
      A('path', { d: 'M9 17 H28', fill: 'none' });
      A('circle', { cx: 39, cy: 18, r: 1.8, fill: color });
    }
    return s;
  }

  function thumbEl(c, wrapClass) {
    const w = el('span', wrapClass || 'thumb');
    const gen = () => { w.innerHTML = ''; w.append(genericThumb(c.type, colorOf(c))); };
    if (IMAGES[c.id]) {
      const im = el('img'); im.src = IMAGES[c.id]; im.alt = c.name; im.loading = 'lazy';
      im.onerror = gen; w.append(im);
    } else if (c.icon && ICONS[c.icon]) w.append(iconSvg(c.icon, colorOf(c)));
    else gen();
    return w;
  }

  // ---------- побудова полотна ----------
  function build() {
    visSet = new Set(CONSOLES.filter(passes).map(c => c.id));
    if (state.sel && !visSet.has(state.sel)) { state.sel = null; panel.hidden = true; }
    const dims = mq.matches ? Layout.DIMS.mobile : Layout.DIMS.desktop;
    L = Layout.layout({ CONSOLES, LANES, GROUPS }, visSet, { mode: state.view.mode, wide: state.view.wide, dims, zoom: state.view.zoom });
    const d = L.d, W = L.W;
    const anyMulti = L.groups.some(g => g.multi);
    headH = 32 + (anyMulti ? 22 : 0) + 1;
    if (mq.matches) headH = 28 + (anyMulti ? 18 : 0) + 1;

    stage.innerHTML = '';
    stage.style.setProperty('--gut', d.GUT + 'px');
    stage.style.width = W + 'px'; stage.style.height = (L.H + headH) + 'px';
    nodeEls = {}; frameEls = []; edgeEls = [];

    // заголовки груп (бренди) і колонок
    const head = el('div', 'head');
    const r1 = el('div', 'head-row'); r1.append(el('div', 'corner'));
    L.groups.forEach(g => {
      const mk = MAKERS[g.group.maker];
      const h = el('div', 'grp-h'); h.style.width = g.w + 'px'; h.style.flex = 'none'; h.style.borderBottomColor = mk.color;
      if (mk.logo) { const im = el('img'); im.src = mk.logo; im.alt = ''; h.append(im); }
      else if (mk.icon && ICONS[mk.icon]) h.append(iconSvg(mk.icon, mk.color, mq.matches ? 14 : 18));
      h.append(document.createTextNode(g.group.name)); r1.append(h);
    });
    head.append(r1);
    if (anyMulti) {
      const r2 = el('div', 'head-row'); r2.append(el('div', 'corner'));
      L.lanes.forEach(l => {
        const g = L.groups.find(x => x.group.id === l.group);
        const h = el('div', 'lane-h', g && g.multi ? l.name : ''); h.style.width = d.LW + 'px'; h.style.flex = 'none'; r2.append(h);
      });
      head.append(r2);
    }
    stage.append(head);

    // шкала років
    const gut = el('div', 'gutter'); gut.style.width = d.GUT + 'px';
    const gbg = el('div', 'gutter-bg'); gbg.style.width = d.GUT + 'px'; gbg.style.height = L.H + 'px'; gut.append(gbg);
    const showAll = state.view.mode === 'compact' || d.PPY >= 44;
    L.marks.forEach(m => {
      if (!showAll && m.year % 5 !== 0) return;
      const dec = m.year % 10 === 0, five = m.year % 5 === 0;
      const lab = el('div', 'ylab' + (dec ? ' dec' : five ? ' five' : ''), String(m.year));
      lab.style.top = m.y + 'px'; lab.style.width = (d.GUT - 2) + 'px'; gut.append(lab);
      if (m.gap > 0) {
        const g = el('div', 'ygap', '⋮'); g.title = 'Пропущено років: ' + m.gap;
        g.style.top = (m.y - d.ROW / 2) + 'px'; g.style.width = (d.GUT - 2) + 'px'; gut.append(g);
      }
    });
    stage.append(gut);

    const canvas = el('div', 'canvas'); canvas.style.top = headH + 'px'; canvas.style.width = W + 'px'; canvas.style.height = L.H + 'px';
    const svg = svgEl('svg', { width: W, height: L.H });
    const defs = svgEl('defs', {});
    [['m-succ', '#e2e8f0'], ['m-orig', '#c084fc']].forEach(([id, col]) => {
      const m = svgEl('marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 8, markerHeight: 8, markerUnits: 'userSpaceOnUse', orient: 'auto' });
      m.append(svgEl('path', { d: 'M0 1 L10 5 L0 9 z', fill: col })); defs.append(m);
    });
    svg.append(defs);

    // сітка
    L.marks.forEach(m => {
      const dec = m.year % 10 === 0, five = m.year % 5 === 0;
      const col = state.view.mode === 'compact' ? (dec ? '#2a3560' : '#18203f') : (dec ? '#2f3a68' : five ? '#222c52' : '#141b36');
      svg.append(svgEl('line', { x1: d.GUT, x2: W, y1: m.y, y2: m.y, stroke: col, 'stroke-width': 1 }));
    });
    for (let i = 0; i <= L.lanes.length; i++) {
      svg.append(svgEl('line', { x1: d.GUT + i * d.LW, x2: d.GUT + i * d.LW, y1: 0, y2: L.H, stroke: '#141b36', 'stroke-width': 1 }));
    }

    // рамки сумісності
    FRAMES.forEach(f => {
      const r = Layout.frameRect(f, L.pos, L.pads);
      if (!r) return;
      const g = svgEl('g', { class: 'frame', 'data-id': f.id });
      const tt = svgEl('title', {}); tt.textContent = f.title || f.label; g.append(tt);
      g.append(svgEl('rect', { x: r.x, y: r.y, width: r.w, height: r.h, rx: 14, fill: f.color, stroke: f.color }));
      const ic = mediaIcon(f.media, f.color, 12, true); ic.setAttribute('x', r.x + 8); ic.setAttribute('y', r.y + 1); ic.setAttribute('class', 'mic'); g.append(ic);
      const t = svgEl('text', { x: r.x + 22, y: r.y + 11, fill: f.color }); t.textContent = f.label; g.append(t);
      svg.append(g); frameEls.push({ f, g });
    });

    // лінії
    const pos = L.pos;
    const ve = EDGES.filter(e => pos[e.a] && pos[e.b]).map(e => Object.assign({}, e));
    const outs = {}, ins = {};
    ve.filter(e => e.type !== 'comp').forEach(e => { (outs[e.a] = outs[e.a] || []).push(e); (ins[e.b] = ins[e.b] || []).push(e); });
    function spread(list, key, other) {
      Object.keys(list).forEach(id => {
        const arr = list[id].slice().sort((p, q) => pos[p[other]].x - pos[q[other]].x);
        const n = arr.length, step = n > 1 ? Math.min(20, (pos[id].w - 36) / (n - 1)) : 0;
        arr.forEach((e, i) => { e[key] = pos[id].x + (i - (n - 1) / 2) * step; });
      });
    }
    spread(outs, 'ax', 'b'); spread(ins, 'bx', 'a');
    const sides = {};
    ve.filter(e => e.type === 'comp').forEach(e => {
      const pa = pos[e.a], pb = pos[e.b];
      if (Math.abs(pa.x - pb.x) < (pa.w + pb.w) / 2) { e.skip = true; return; }
      const left = pa.x < pb.x ? e.a : e.b, right = left === e.a ? e.b : e.a;
      e.L = left; e.R = right;
      (sides[left + ':R'] = sides[left + ':R'] || []).push({ e, k: 'ly', other: right });
      (sides[right + ':L'] = sides[right + ':L'] || []).push({ e, k: 'ry', other: left });
    });
    Object.keys(sides).forEach(key => {
      const id = key.split(':')[0];
      const arr = sides[key].slice().sort((p, q) => pos[p.other].y - pos[q.other].y);
      const n = arr.length, step = n > 1 ? Math.min(9, (d.NH - 18) / (n - 1)) : 0;
      arr.forEach((it, i) => { it.e[it.k] = pos[id].y + (i - (n - 1) / 2) * step; });
    });
    ve.forEach(e => {
      let dd;
      if (e.type === 'comp') {
        if (e.skip) return;
        const x1 = pos[e.L].x + pos[e.L].w / 2, x2 = pos[e.R].x - pos[e.R].w / 2, y1 = e.ly, y2 = e.ry, cx = Math.max(30, (x2 - x1) / 2);
        dd = `M${x1} ${y1} C${x1 + cx} ${y1} ${x2 - cx} ${y2} ${x2} ${y2}`;
      } else {
        const ay = pos[e.a].y + d.NH / 2, by = pos[e.b].y - d.NH / 2, ax = e.ax, bx = e.bx, my = (ay + by) / 2;
        dd = ax === bx ? `M${ax} ${ay} L${bx} ${by}` : `M${ax} ${ay} C${ax} ${my} ${bx} ${my} ${bx} ${by}`;
      }
      e.el = svgEl('path', { d: dd, class: 'edge e-' + e.type });
      svg.append(e.el); edgeEls.push(e);
    });
    canvas.append(svg);

    // вузли
    CONSOLES.forEach(c => {
      const p = pos[c.id]; if (!p) return;
      const b = el('button', 'node' + (p.w > d.NW + 1 ? ' wide' : '')); b.type = 'button'; b.dataset.id = c.id;
      b.style.left = (p.x - p.w / 2) + 'px'; b.style.top = (p.y - d.NH / 2) + 'px';
      b.style.width = p.w + 'px'; b.style.height = d.NH + 'px';
      b.style.setProperty('--c', colorOf(c));
      b.title = `${c.name} · ${MON[c.month - 1]} ${c.year}`;
      const txt = el('span', 'n-txt');
      txt.append(el('span', 'n-name', c.short || c.name), el('span', 'n-meta', `${TYPE_ICON[c.type]} ${c.year}`));
      b.append(thumbEl(c), txt, el('span', 'n-badge'));
      b.addEventListener('click', ev => { ev.stopPropagation(); select(state.sel === c.id ? null : c.id); });
      canvas.append(b); nodeEls[c.id] = b;
    });
    if (!visSet.size) { canvas.append(el('div', 'empty', 'За цими фільтрами консолей немає.')); }
    stage.append(canvas);
  }

  // ---------- виділення, колекція, лічильники ----------
  function applyState() {
    $('#count').textContent = `Показано ${visSet.size} з ${CONSOLES.length}`;
    const owned = CONSOLES.filter(c => collection[c.id] === 'own').length;
    const wanted = CONSOLES.filter(c => collection[c.id] === 'want').length;
    $('#progress').textContent = `Колекція: ${owned} з ${CONSOLES.length}` + (wanted ? ` · хочу: ${wanted}` : '');

    const sel = state.sel, rel = new Set();
    if (sel) {
      rel.add(sel);
      edgeEls.forEach(e => { if (!state.rel[e.type]) return; if (e.a === sel) rel.add(e.b); if (e.b === sel) rel.add(e.a); });
      frameEls.forEach(({ f }) => { if (state.rel.frames && state.frames.has(f.id) && f.members.includes(sel)) f.members.forEach(m => rel.add(m)); });
    }
    Object.keys(nodeEls).forEach(id => {
      const nd = nodeEls[id];
      nd.classList.toggle('sdim', !!sel && !rel.has(id));
      nd.classList.toggle('sel', id === sel);
      nd.classList.toggle('own', collection[id] === 'own');
      nd.classList.toggle('want', collection[id] === 'want');
    });
    edgeEls.forEach(e => {
      e.el.style.display = state.rel[e.type] ? '' : 'none';
      e.el.classList.toggle('dim', !!sel && e.a !== sel && e.b !== sel);
      e.el.classList.toggle('hl', !!sel && (e.a === sel || e.b === sel));
    });
    frameEls.forEach(({ f, g }) => {
      const has = !!sel && f.members.includes(sel);
      const allowed = state.view.frames === 'all' || has;
      g.style.display = state.rel.frames && state.frames.has(f.id) && allowed ? '' : 'none';
      g.classList.toggle('dim', !!sel && !has);
      g.classList.toggle('hl', has);
    });
  }

  function refresh() {
    const top = viewport.scrollTop, left = viewport.scrollLeft;
    build(); applyState();
    viewport.scrollTop = top; viewport.scrollLeft = left;
  }

  function setOwn(id, val) {
    if (collection[id] === val || !val) delete collection[id]; else collection[id] = val;
    saveCollection();
    if (state.coll !== 'all') refresh(); else applyState();
    if (state.sel === id) renderPanel(id);
  }

  // ---------- панель деталей ----------
  const link = id => `<a data-go="${id}">${esc(byId[id].name)}</a>`;
  function section(title, items) { return items.length ? `<h3>${title}</h3><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>` : ''; }

  function renderPanel(id) {
    const c = byId[id];
    const pi = $('#panel-img'); pi.innerHTML = ''; pi.append(thumbEl(c, 'pthumb'));
    const pt = pi.firstChild; pt.style.cssText = 'display:flex;align-items:center;justify-content:center;width:100%;height:100%';
    $('#panel-title').textContent = c.name;
    $('#panel-meta').textContent = `${c.company} · ${MON[c.month - 1]} ${c.year} · ${TYPES[c.type]} · покоління ${c.gen}`;
    $('#panel-desc').textContent = c.desc;

    const own = $('#panel-own'); own.innerHTML = '';
    [['own', '✓ Є в колекції', 'own-y'], ['want', '★ Хочу', 'own-w']].forEach(([val, label, cls]) => {
      const b = el('button', 'chip ' + cls + (collection[id] === val ? ' on' : ''), label); b.type = 'button';
      b.onclick = () => setOwn(id, val); own.append(b);
    });

    const prev = EDGES.filter(e => e.type === 'succ' && e.b === id).map(e => link(e.a));
    const next = EDGES.filter(e => e.type === 'succ' && e.a === id).map(e => link(e.b));
    const orig = EDGES.filter(e => e.type === 'orig' && (e.a === id || e.b === id)).map(e => `${link(e.a === id ? e.b : e.a)} — ${esc(e.note)}`);
    const comp = EDGES.filter(e => e.type === 'comp' && (e.a === id || e.b === id)).map(e => link(e.a === id ? e.b : e.a));
    const compat = FRAMES.filter(f => f.members.includes(id)).map(f => {
      const src = f.members[0], rest = f.members.slice(1);
      const note = m => f.notes && f.notes[m] ? ` (${esc(f.notes[m])})` : '';
      return id === src
        ? `Її ігри запускають: ${rest.map(m => link(m) + note(m)).join(', ')}`
        : `Запускає ігри ${link(src)}${note(id) ? ' —' + note(id).replace(/[()]/g, '') : ''}`;
    });
    const variants = (c.variants || []).map(v => `<b>${esc(v[0])}</b> <span class="vy">· ${esc(v[1])}</span>${v[2] ? ' — ' + esc(v[2]) : ''}`);
    const ebay = `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(c.ebay || c.name)}&LH_Sold=1&LH_Complete=1`;
    const price = c.price
      ? `<div class="price"><b>Ціна на старті:</b> ${esc(c.price)}<small>Орієнтовно. Сучасні ціни на вживані: <a href="${ebay}" target="_blank" rel="noopener">продані лоти на eBay ↗</a></small></div>`
      : `<div class="price"><small><a href="${ebay}" target="_blank" rel="noopener">Ціни на вживані: продані лоти на eBay ↗</a></small></div>`;
    $('#panel-body').innerHTML = price +
      section('Варіації', variants) + section('Попередник', prev) + section('Наступник', next) +
      section('Спільне походження', orig) + section('Конкуренти покоління', comp) + section('Зворотна сумісність', compat);
  }

  function scrollToNode(id, smooth) {
    const p = L.pos[id]; if (!p) return;
    const mobile = mq.matches, open = !panel.hidden;
    const cw = viewport.clientWidth, ch = viewport.clientHeight;
    const visW = (!mobile && open) ? cw - 340 : cw;
    const targetY = mobile && open ? ch * 0.22 : ch * 0.45;
    viewport.scrollTo({ left: Math.max(0, p.x - visW / 2), top: Math.max(0, p.y + headH - targetY), behavior: smooth ? 'smooth' : 'auto' });
  }

  function select(id, scroll) {
    state.sel = id;
    if (id) { renderPanel(id); panel.hidden = false; } else panel.hidden = true;
    try { history.replaceState(null, '', id ? '#' + id : location.pathname + location.search); } catch (e) { /* ignore */ }
    applyState();
    if (id && scroll) {
      scrollToNode(id, true);
      const nd = nodeEls[id]; if (nd) { nd.classList.remove('flash'); void nd.offsetWidth; nd.classList.add('flash'); setTimeout(() => nd.classList.remove('flash'), 1500); }
    }
  }
  panel.addEventListener('click', e => {
    const g = e.target.dataset && e.target.dataset.go;
    if (g) goTo(g);
  });
  // перехід до консолі; якщо її сховали фільтри — скидаємо фільтри
  function goTo(id) {
    if (!visSet.has(id)) { Object.assign(state, freshFilters()); buildFilters(); build(); }
    select(id, true);
  }
  $('#panel-close').onclick = () => select(null);
  stage.addEventListener('click', () => { if (state.sel) select(null); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && state.sel && document.activeElement !== $('#q')) select(null); });

  // ---------- пошук з підказками ----------
  const q = $('#q'), sug = $('#suggest');
  let sugItems = [], sugAct = -1;
  function score(c, t) {
    const hay = [c.name, c.short || '', c.company].concat(c.aka || []);
    let best = 0;
    hay.forEach(h => {
      const s = h.toLowerCase();
      if (s === t) best = Math.max(best, 100);
      else if (s.startsWith(t)) best = Math.max(best, 80);
      else if (s.split(/[\s/–·-]+/).some(w => w.startsWith(t))) best = Math.max(best, 60);
      else if (s.includes(t)) best = Math.max(best, 40);
    });
    return best;
  }
  function renderSuggest() {
    const t = q.value.trim().toLowerCase();
    if (!t) { closeSuggest(); return; }
    sugItems = CONSOLES.map(c => ({ c, s: score(c, t) })).filter(x => x.s > 0)
      .sort((a, b) => b.s - a.s || (a.c.year + a.c.month / 12) - (b.c.year + b.c.month / 12)).slice(0, 8).map(x => x.c);
    sug.innerHTML = '';
    if (!sugItems.length) { sug.append(el('li', 'none', 'Нічого не знайдено')); }
    sugItems.forEach((c, i) => {
      const li = el('li'); li.setAttribute('role', 'option'); li.dataset.i = i;
      const th = thumbEl(c); th.style.cssText = 'width:36px;height:24px;display:flex;flex:none';
      const tx = el('span', 's-txt'); tx.append(el('span', 's-name', c.name), el('span', 's-sub', `${c.company} · ${c.year}`));
      li.append(th, tx);
      if (!visSet.has(c.id)) li.append(el('span', 's-tag', 'сховано фільтрами'));
      li.addEventListener('mousedown', ev => { ev.preventDefault(); pick(c.id); });
      sug.append(li);
    });
    sugAct = sugItems.length ? 0 : -1; markAct();
    sug.hidden = false; q.setAttribute('aria-expanded', 'true');
  }
  function markAct() { Array.from(sug.children).forEach((li, i) => li.classList.toggle('act', i === sugAct)); const a = sug.children[sugAct]; if (a && a.scrollIntoView) a.scrollIntoView({ block: 'nearest' }); }
  function closeSuggest() { sug.hidden = true; q.setAttribute('aria-expanded', 'false'); sugAct = -1; }
  function pick(id) { closeSuggest(); q.value = ''; q.blur(); goTo(id); }
  q.addEventListener('input', renderSuggest);
  q.addEventListener('focus', renderSuggest);
  q.addEventListener('blur', () => setTimeout(closeSuggest, 120));
  q.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (sug.hidden) renderSuggest();
      if (!sugItems.length) return;
      e.preventDefault(); sugAct = (sugAct + (e.key === 'ArrowDown' ? 1 : -1) + sugItems.length) % sugItems.length; markAct();
    } else if (e.key === 'Enter') {
      if (sugItems[sugAct]) { e.preventDefault(); pick(sugItems[sugAct].id); }
    } else if (e.key === 'Escape') { closeSuggest(); q.value = ''; q.blur(); }
  });

  // ---------- фільтри ----------
  function group(title) { const root = el('div', 'grp'); root.append(el('h4', null, title)); const body = el('div', 'row'); root.append(body); return { root, body }; }
  function chip(label, color, on, cb, icon) {
    const b = el('button', 'chip' + (on ? ' on' : '')); b.type = 'button';
    if (icon) b.append(icon);
    else if (color) { const d = el('i', 'dot'); d.style.background = color; b.append(d); }
    b.append(document.createTextNode(label)); b.onclick = () => cb(b); return b;
  }
  function toggleSet(set, key, b) { set.has(key) ? set.delete(key) : set.add(key); b.classList.toggle('on', set.has(key)); refresh(); }
  function radio(body, items, current, cb) {
    items.forEach(([k, name]) => {
      const b = chip(name, null, current === k, () => { body.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); cb(k); });
      body.append(b);
    });
  }

  function buildFilters() {
    const f = $('#filters'); f.innerHTML = '';

    let g = group('Виробники');
    Object.entries(MAKERS).forEach(([k, m]) => g.body.append(chip(m.name, m.color, state.makers.has(k), b => toggleSet(state.makers, k, b))));
    f.append(g.root);

    g = group('Тип');
    Object.entries(TYPES).forEach(([k, name]) => g.body.append(chip(TYPE_ICON[k] + ' ' + name, null, state.types.has(k), b => toggleSet(state.types, k, b))));
    f.append(g.root);

    g = group('Колекція');
    radio(g.body, [['all', 'Усі'], ['own', '✓ Є'], ['want', '★ Хочу'], ['none', 'Немає']], state.coll, k => { state.coll = k; refresh(); });
    const exp = el('button', 'btn small', 'Експорт'); exp.type = 'button'; exp.onclick = exportCollection;
    const imp = el('button', 'btn small', 'Імпорт'); imp.type = 'button'; imp.onclick = () => $('#import-file').click();
    g.body.append(exp, imp);
    f.append(g.root);

    g = group('Роки випуску');
    const rg = el('div', 'range'); const lab = el('span', null, `${state.from} – ${state.to}`);
    const r1 = el('input'); r1.type = 'range'; r1.min = 1972; r1.max = 2026; r1.value = state.from;
    const r2 = el('input'); r2.type = 'range'; r2.min = 1972; r2.max = 2026; r2.value = state.to;
    const upd = () => {
      if (+r1.value > +r2.value) { if (document.activeElement === r1) r2.value = r1.value; else r1.value = r2.value; }
      state.from = +r1.value; state.to = +r2.value; lab.textContent = `${state.from} – ${state.to}`; refresh();
    };
    r1.oninput = upd; r2.oninput = upd; rg.append(r1, r2, lab); g.body.append(rg);
    f.append(g.root);

    g = group('Зв’язки');
    [['succ', 'Наступник', '#e2e8f0'], ['orig', 'Спільне походження', '#c084fc'], ['comp', 'Конкуренти', '#f87171'], ['frames', 'Рамки сумісності', '#818cf8']]
      .forEach(([k, name, col]) => g.body.append(chip(name, col, state.rel[k], b => { state.rel[k] = !state.rel[k]; b.classList.toggle('on', state.rel[k]); applyState(); })));
    f.append(g.root);

    g = group('Показ рамок');
    radio(g.body, [['all', 'Усі'], ['sel', 'Лише для вибраної консолі']], state.view.frames, k => { state.view.frames = k; saveView(); applyState(); });
    f.append(g.root);

    g = group('Рамки сумісності');
    const det = el('details'); det.append(el('summary', null, 'Вибрати рамки'));
    const fr = el('div', 'row');
    const all = el('button', 'btn small', 'Усі'); all.type = 'button';
    const none = el('button', 'btn small', 'Жодної'); none.type = 'button';
    const chips = [];
    FRAMES.forEach(fm => {
      const c = chip(fm.label, fm.color, state.frames.has(fm.id), b => { state.frames.has(fm.id) ? state.frames.delete(fm.id) : state.frames.add(fm.id); b.classList.toggle('on', state.frames.has(fm.id)); applyState(); }, mediaIcon(fm.media, fm.color, 14));
      c.title = fm.title; chips.push([fm, c]); fr.append(c);
    });
    all.onclick = () => { chips.forEach(([fm, c]) => { state.frames.add(fm.id); c.classList.add('on'); }); applyState(); };
    none.onclick = () => { chips.forEach(([fm, c]) => { state.frames.delete(fm.id); c.classList.remove('on'); }); applyState(); };
    fr.prepend(all, none); det.append(fr); g.body.append(det); g.body.classList.remove('row');
    f.append(g.root);

    g = group('Шкала часу');
    radio(g.body, [['compact', 'Компактна (без порожніх років)'], ['exact', 'Точна за датами']], state.view.mode, k => { state.view.mode = k; saveView(); refresh(); });
    f.append(g.root);

    g = group('Гібриди (Switch)');
    radio(g.body, [['wide', 'Широкий блок на дві колонки'], ['narrow', 'У колонці домашніх']], state.view.wide ? 'wide' : 'narrow', k => { state.view.wide = k === 'wide'; saveView(); refresh(); });
    f.append(g.root);

    g = group('Вигляд');
    const zoom = el('div', 'range'); const zr = el('input'); zr.type = 'range'; zr.min = 70; zr.max = 150; zr.step = 10; zr.value = state.view.zoom;
    zr.oninput = () => { state.view.zoom = +zr.value; saveView(); refresh(); };
    zoom.append(el('span', null, 'Масштаб'), zr); g.body.append(zoom);
    const reset = el('button', 'btn small', 'Скинути фільтри'); reset.type = 'button';
    reset.onclick = () => { Object.assign(state, freshFilters()); buildFilters(); refresh(); };
    g.body.append(reset);
    f.append(g.root);
  }

  // ---------- легенда ----------
  const lg = $('#legend'), lgBtn = $('#legend-btn');
  function buildLegend() {
    lg.innerHTML = '';
    const sec = (t) => { const h = el('h4', null, t); lg.append(h); };
    sec('Іконки носіїв у рамках');
    Object.keys(MEDIA_NAMES).forEach(k => {
      const used = FRAMES.filter(f => f.media === k).map(f => f.label);
      const row = el('div', 'lg-row');
      row.append(mediaIcon(k, '#cbd5e1', 20));
      const tx = el('span', 'lg-txt'); tx.append(el('b', null, MEDIA_NAMES[k]), el('small', null, used.join(', ')));
      row.append(tx); lg.append(row);
    });
    sec('Лінії');
    [['#e2e8f0', '', 'Прямий наступник'], ['#c084fc', '2 5', 'Спільне походження'], ['#f87171', '6 5', 'Конкуренти покоління']].forEach(([col, dash, name]) => {
      const row = el('div', 'lg-row');
      const sv = svgEl('svg', { width: 34, height: 14, viewBox: '0 0 34 14' });
      sv.append(svgEl('line', { x1: 2, y1: 7, x2: 32, y2: 7, stroke: col, 'stroke-width': 2, 'stroke-dasharray': dash, 'stroke-linecap': 'round' }));
      row.append(sv, el('span', 'lg-txt', name)); lg.append(row);
    });
    sec('Рамки');
    lg.append(el('p', 'lg-note', 'Рамка обводить консолі, які запускають ігри тієї консолі, що вказана в підписі. Вкладені рамки мають більший відступ. Наведіть курсор на іконку, щоб побачити носій.'));
  }
  function toggleLegend(show) {
    const on = show === undefined ? lg.hidden : show;
    lg.hidden = !on; lgBtn.setAttribute('aria-expanded', String(on));
  }
  lgBtn.addEventListener('click', ev => { ev.stopPropagation(); toggleLegend(); });
  document.addEventListener('click', ev => { if (!lg.hidden && !lg.contains(ev.target) && ev.target !== lgBtn) toggleLegend(false); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !lg.hidden) toggleLegend(false); });

  // ---------- експорт / імпорт колекції ----------
  function exportCollection() {
    const blob = new Blob([JSON.stringify({ version: 1, collection }, null, 2)], { type: 'application/json' });
    const a = el('a'); a.href = URL.createObjectURL(blob); a.download = 'console-collection.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  $('#import-file').addEventListener('change', ev => {
    const file = ev.target.files[0]; if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result), src = data.collection || data, next = {};
        Object.keys(src).forEach(k => { if (byId[k] && (src[k] === 'own' || src[k] === 'want')) next[k] = src[k]; });
        collection = next; saveCollection(); refresh(); if (state.sel) renderPanel(state.sel);
      } catch (e) { alert('Не вдалося прочитати файл колекції.'); }
      ev.target.value = '';
    };
    r.readAsText(file);
  });

  // ---------- старт ----------
  const tf = $('#toggle-filters'), fl = $('#filters');
  tf.onclick = () => { fl.classList.toggle('closed'); tf.setAttribute('aria-expanded', !fl.classList.contains('closed')); };
  if (window.innerWidth < 800) { fl.classList.add('closed'); tf.setAttribute('aria-expanded', 'false'); }
  const onMq = () => { refresh(); if (state.sel) scrollToNode(state.sel, false); };
  if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);

  buildFilters(); buildLegend(); build(); applyState();
  const h = location.hash.slice(1);
  if (byId[h]) setTimeout(() => select(h, true), 0);
  window.addEventListener('hashchange', () => { const x = location.hash.slice(1); if (byId[x] && x !== state.sel) goTo(x); });
  if (!storageOk) console.warn('localStorage недоступний: колекція не зберігатиметься між сеансами.');
})();
