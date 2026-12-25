(function () {
  'use strict';

  const MON = ['січ', 'лют', 'бер', 'кві', 'тра', 'чер', 'лип', 'сер', 'вер', 'жов', 'лис', 'гру'];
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
  CONSOLES.forEach(c => (c.works || []).forEach(w => EDGES.push({ type: 'with', a: c.id, b: w })));
  const KIDS = {}; CONSOLES.forEach(c => { KIDS[c.id] = Layout.children({ ACC }, c); });
  const ITEMS = {}, PSEUDO = {};
  CONSOLES.forEach(c => KIDS[c.id].forEach(k => {
    ITEMS[k.id] = k;
    PSEUDO[k.id] = Object.assign({}, c, { id: k.id, name: k.name, short: null, aka: [], type: k.kind === 'a' ? 'accessory' : c.type, year: parseInt(k.year, 10) || c.year, month: 6, company: c.name + ' · ' + (k.kind === 'a' ? 'аксесуар' : 'варіація') });
  }));
  const TOTAL = CONSOLES.length + Object.keys(ITEMS).length;
  const nameOf = id => (byId[id] || ITEMS[id]).name;
  const topOf = id => ITEMS[id] ? ITEMS[id].parent : id;
  const imgOf = id => { const it0 = ITEMS[id], p0 = it0 && byId[it0.parent]; const v = IMAGES[id] || (it0 && (IMAGES[it0.parent + '|' + it0.name] || (it0.kind === 'v' && (it0.name === p0.name || it0.name === p0.short) && IMAGES[it0.parent]))); return v ? (typeof v === 'string' ? { src: v } : v) : null; };

  // ---------- збереження (localStorage; усе в try/catch) ----------
  let collection = {}, storageOk = true;
  try { collection = JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; } catch (e) { storageOk = false; collection = {}; }
  // позначка з піддерева «підіймається» на основну консоль: є вдома (own) сильніше за «хочу» (want)
  function derived(id) {
    const ks = (typeof KIDS !== 'undefined' && KIDS[id]) || []; let r = null;
    for (const k of ks) { if (collection[k.id] === 'own') return 'own'; if (collection[k.id] === 'want') r = 'want'; }
    return r;
  }
  function saveCollection() { try { localStorage.setItem(STORE_KEY, JSON.stringify(collection)); } catch (e) { storageOk = false; } }
  function loadView() {
    const v = { mode: 'compact', wide: true, zoom: 100, frames: 'all', frameStyle: 'boxes' };
    try {
      const s = JSON.parse(localStorage.getItem(VIEW_KEY) || '{}') || {};
      if (s.mode === 'exact' || s.mode === 'compact') v.mode = s.mode;
      if (typeof s.wide === 'boolean') v.wide = s.wide;
      if (s.frames === 'all' || s.frames === 'sel') v.frames = s.frames;
      if (s.frameStyle === 'boxes' || s.frameStyle === 'rails') v.frameStyle = s.frameStyle;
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
      rel: { succ: true, orig: true, comp: true, with: true, frames: true },
      frames: new Set(FRAMES.map(f => f.id))
    };
  }
  const state = Object.assign(freshFilters(), { sel: null, exp: new Set(), view: loadView() });

  const stage = $('#stage'), viewport = $('#viewport'), panel = $('#panel');
  let nodeEls = {}, subEls = {}, frameEls = [], edgeEls = [], L = null, visSet = new Set(), headH = 0;

  function passes(c) {
    if (!state.makers.has(makerKey(c)) || !state.types.has(c.type)) return false;
    if (c.year < state.from || c.year > state.to) return false;
    return state.coll === 'all' || (state.coll === 'none' ? !collection[c.id] && !derived(c.id) : collection[c.id] === state.coll || derived(c.id) === state.coll);
  }

  // ---------- іконки ----------
  // Іконки видів пристроїв (за аналогією до іконок носіїв): домашня, портативна, гібрид, аксесуар
  const TYPE_NOTE = {
    home: 'підключається до телевізора', handheld: 'з власним екраном', hybrid: 'і портативна, і домашня (док)', accessory: 'контролер, камера, VR тощо'
  };
  function typeIcon(kind, col, size, withTitle) {
    const s = svgEl('svg', { viewBox: '0 0 24 24', width: size, height: size, class: 'ticon' });
    if (withTitle) { const t = svgEl('title', {}); t.textContent = 'Тип: ' + (TYPES[kind] || kind); s.append(t); }
    const A = (tag, a) => s.append(svgEl(tag, Object.assign({ fill: 'none', stroke: col, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, a)));
    switch (kind) {
      case 'home': A('rect', { x: 2.5, y: 8, width: 19, height: 9, rx: 2 }); A('path', { d: 'M6 12.5 H13' }); A('circle', { cx: 18, cy: 12.5, r: 1, fill: col }); A('path', { d: 'M8 17 V19 M16 17 V19', 'stroke-width': 1.5 }); break;
      case 'handheld': A('rect', { x: 6, y: 2.5, width: 12, height: 19, rx: 2.5 }); A('rect', { x: 8, y: 5, width: 8, height: 7, rx: 1, 'stroke-width': 1.4 }); A('path', { d: 'M9 17 H12 M10.5 15.5 V18.5', 'stroke-width': 1.4 }); A('circle', { cx: 15, cy: 17, r: 1, fill: col, 'stroke-width': 0 }); break;
      case 'hybrid': A('rect', { x: 7, y: 4.5, width: 10, height: 15, rx: 1.5 }); A('path', { d: 'M5 6 Q3 6 3 8 V16 Q3 18 5 18', 'stroke-width': 1.8 }); A('path', { d: 'M19 6 Q21 6 21 8 V16 Q21 18 19 18', 'stroke-width': 1.8 }); A('path', { d: 'M10 9 H14', 'stroke-width': 1.4 }); break;
      case 'accessory': A('path', { d: 'M7 7 H17 Q21.5 7 21 12 L20 16.5 Q19.4 18.5 17.6 17.4 L15 15 H9 L6.4 17.4 Q4.6 18.5 4 16.5 L3 12 Q2.5 7 7 7 Z' }); A('path', { d: 'M8 10 V13 M6.5 11.5 H9.5', 'stroke-width': 1.4 }); A('circle', { cx: 15.5, cy: 10.5, r: 0.9, fill: col }); A('circle', { cx: 17.8, cy: 12.5, r: 0.9, fill: col }); break;
      default: A('circle', { cx: 12, cy: 12, r: 8 });
    }
    return s;
  }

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
  function iconSvg(slug, color, size, raw) {
    const ic = ICONS[slug];
    const vb = iconBox(slug);
    let w = size || '100%';
    if (size) { const q = vb.split(' ').map(Number); w = Math.min(size * 3.2, Math.round(size * q[2] / q[3])); }
    const s = svgEl('svg', { viewBox: vb, width: w, height: size || '100%', role: 'img', 'aria-label': ic.title });
    const t = svgEl('title', {}); t.textContent = ic.title; s.append(t);
    s.append(svgEl('path', { d: ic.path, fill: raw ? color : lighten(color, 0.62) }));
    return s;
  }

  function genericThumb(type, color) {
    const s = svgEl('svg', { viewBox: '0 0 48 32', width: '100%', height: '100%', 'aria-hidden': 'true' });
    const A = (tag, a) => s.append(svgEl(tag, Object.assign({ fill: color + '30', stroke: color, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, a)));
    if (type === 'accessory') {
      A('path', { d: 'M10 8 H38 Q45 8 44 17 L42 25 Q41 28 38 27 L33 22 H15 L10 27 Q7 28 6 25 L4 17 Q3 8 10 8 Z' });
      A('path', { d: 'M12 14 H18 M15 11 V17', fill: 'none' });
      A('circle', { cx: 34, cy: 13, r: 1.7, fill: color }); A('circle', { cx: 38, cy: 16.5, r: 1.7, fill: color });
    } else if (type === 'handheld') {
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

  // прибирає майже білий фон, що торкається країв картинки (заливка від країв), з м'яким краєм
  const cutCache = {};
  function cutout(im, key) {
    if (cutCache[key]) { if (im.src !== cutCache[key]) im.src = cutCache[key]; return; }
    try {
      const W = im.naturalWidth, H = im.naturalHeight; if (!W || !H) return;
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const cx = cv.getContext('2d'); cx.drawImage(im, 0, 0);
      const data = cx.getImageData(0, 0, W, H), px = data.data;
      // колір фону беремо з самого краю картинки (середнє по периметру); прибираємо лише те, що з ним майже збігається
      let sr = 0, sg = 0, sb2 = 0, sn = 0;
      const edge = (x, y) => { const i = (y * W + x) * 4; sr += px[i]; sg += px[i + 1]; sb2 += px[i + 2]; sn++; };
      for (let x = 0; x < W; x++) { edge(x, 0); edge(x, H - 1); }
      for (let y = 0; y < H; y++) { edge(0, y); edge(W - 1, y); }
      const br = sr / sn, bgc = sg / sn, bb = sb2 / sn;
      const dist = i => Math.max(Math.abs(px[i] - br), Math.abs(px[i + 1] - bgc), Math.abs(px[i + 2] - bb));
      const TOL = 6;
      const bg = i => px[i + 3] < 24 || dist(i) <= TOL;
      const seen = new Uint8Array(W * H), stack = [];
      const push = (x, y) => { const k = y * W + x; if (!seen[k] && bg(k * 4)) { seen[k] = 1; stack.push(k); } };
      for (let x = 0; x < W; x++) { push(x, 0); push(x, H - 1); }
      for (let y = 0; y < H; y++) { push(0, y); push(W - 1, y); }
      while (stack.length) {
        const k = stack.pop(), x = k % W, y = (k - x) / W;
        if (x > 0) push(x - 1, y); if (x < W - 1) push(x + 1, y); if (y > 0) push(x, y - 1); if (y < H - 1) push(x, y + 1);
      }
      for (let k = 0; k < W * H; k++) if (seen[k]) px[k * 4 + 3] = 0;
      // гладкий край: піксель, що межує з фоном, стає напівпрозорим тим більше, чим ближчий до кольору фону
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const k = y * W + x; if (seen[k]) continue;
        if (seen[k - 1] || seen[k + 1] || seen[k - W] || seen[k + W]) { const i = k * 4, t = Math.min(1, dist(i) / 60); px[i + 3] = Math.round(255 * (0.25 + 0.75 * t)); }
      }
      cx.putImageData(data, 0, 0);
      cutCache[key] = cv.toDataURL('image/png');
      im.src = cutCache[key];
    } catch (e) { /* canvas «заборонений» без CORS: лишаємо оригінал */ }
  }

  function thumbEl(c, wrapClass) {
    const w = el('span', wrapClass || 'thumb');
    const gen = () => { w.innerHTML = ''; w.append(genericThumb(c.type, colorOf(c))); };
    const ph = imgOf(c.id);
    if (ph) {
      const im = el('img'); im.alt = c.name; im.loading = 'lazy';
      // спершу з CORS (щоб прибрати білий фон через canvas); якщо не вдалося — показуємо як є
      if (!/^img\//.test(ph.src)) im.crossOrigin = 'anonymous';
      if (ph.plate) w.classList.add('plate');
      im.onload = () => { im.onload = null; w.classList.add('photo'); if (!ph.plate && !/^img\//.test(ph.src)) cutout(im, ph.src); };
      im.onerror = () => {
        if (im.crossOrigin) { im.crossOrigin = null; im.removeAttribute('crossorigin'); im.onload = () => w.classList.add('photo'); im.onerror = gen; im.src = ph.src; } else gen();
      };
      im.src = cutCache[ph.src] || ph.src; w.append(im);
    } else if (c.icon && ICONS[c.icon]) w.append(iconSvg(c.icon, colorOf(c)));
    else gen();
    return w;
  }

  // ---------- побудова полотна ----------
  function build() {
    visSet = new Set(CONSOLES.filter(passes).map(c => c.id));
    if (state.sel && !visSet.has(topOf(state.sel))) { state.sel = null; panel.hidden = true; }
    const dims = mq.matches ? Layout.DIMS.mobile : Layout.DIMS.desktop;
    L = Layout.layout({ CONSOLES, LANES, GROUPS, FRAMES, ACC }, visSet, { mode: state.view.mode, wide: state.view.wide, dims, zoom: state.view.zoom, exp: state.exp });
    const d = L.d, W = L.W;
    const anyMulti = L.groups.some(g => g.multi);
    headH = 32 + (anyMulti ? 22 : 0) + 1;
    if (mq.matches) headH = 28 + (anyMulti ? 18 : 0) + 1;

    stage.innerHTML = '';
    stage.style.setProperty('--gut', d.GUT + 'px');
    stage.style.width = W + 'px'; stage.style.height = (L.H + headH) + 'px';
    nodeEls = {}; subEls = {}; frameEls = []; edgeEls = [];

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
        const h = el('div', 'lane-h', g && g.multi ? l.name : ''); h.style.width = l.w + 'px'; h.style.flex = 'none'; r2.append(h);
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
      const lx = i < L.lanes.length ? L.lanes[i].left : L.lanes[i - 1].left + L.lanes[i - 1].w;
      svg.append(svgEl('line', { x1: lx, x2: lx, y1: 0, y2: L.H, stroke: '#141b36', 'stroke-width': 1 }));
    }

    // рамки сумісності: прямокутники (boxes) або рейки зліва від колонок (rails)
    const rail = state.view.frameStyle === 'rails';
    const gmap = {};
    if (rail) {
      L.rails.segs.forEach(sg => {
        const f = sg.frame, g = gmap[f.id] || (gmap[f.id] = svgEl('g', { class: 'frame', 'data-id': f.id }));
        if (!g.firstChild) { const tt = svgEl('title', {}); tt.textContent = f.title || f.label; g.append(tt); svg.append(g); frameEls.push({ f, g }); }
        if (sg.y2 > sg.y1) g.append(svgEl('line', { x1: sg.x, x2: sg.x, y1: sg.y1, y2: sg.y2, stroke: f.color, class: 'rail' }));
        sg.dots.forEach(dt => g.append(svgEl('circle', { cx: sg.x, cy: dt.y, r: dt.src ? 4 : 2.8, fill: f.color, class: dt.src ? 'rdot src' : 'rdot' })));
      });
    } else {
      FRAMES.forEach(f => {
        const r = Layout.frameRect(f, L.pos, L.pads);
        if (!r) return;
        const g = svgEl('g', { class: 'frame', 'data-id': f.id });
        const tt = svgEl('title', {}); tt.textContent = f.title || f.label; g.append(tt);
        g.append(svgEl('rect', { x: r.x, y: r.y, width: r.w, height: r.h, rx: 14, fill: f.color, stroke: f.color, class: 'bx' }));
        const cw = Layout.chipW(f.label);
        g.append(svgEl('rect', { x: r.x + 7, y: r.y + 1, width: cw, height: 14, rx: 7, stroke: f.color, class: 'chip-bg' }));
        const ic = mediaIcon(f.media, f.color, 11, true); ic.setAttribute('x', r.x + 12); ic.setAttribute('y', r.y + 2.5); ic.setAttribute('class', 'mic'); g.append(ic);
        const t = svgEl('text', { x: r.x + 26, y: r.y + 11.5, fill: f.color }); t.textContent = f.label; g.append(t);
        hitChip(g, f);
        svg.append(g); frameEls.push({ f, g });
      });
    }

    // лінії
    const pos = L.pos;
    const ve = EDGES.filter(e => pos[e.a] && pos[e.b]).map(e => Object.assign({}, e));
    const outs = {}, ins = {};
    ve.filter(e => e.type === 'succ' || e.type === 'orig').forEach(e => { (outs[e.a] = outs[e.a] || []).push(e); (ins[e.b] = ins[e.b] || []).push(e); });
    function spread(list, key, other) {
      Object.keys(list).forEach(id => {
        const arr = list[id].slice().sort((p, q) => pos[p[other]].x - pos[q[other]].x);
        const n = arr.length, step = n > 1 ? Math.min(20, (pos[id].w - 36) / (n - 1)) : 0;
        arr.forEach((e, i) => { e[key] = pos[id].x + (i - (n - 1) / 2) * step; });
      });
    }
    spread(outs, 'ax', 'b'); spread(ins, 'bx', 'a');
    const sides = {};
    const bot = id => pos[id].y + d.NH / 2 + (pos[id].ex || 0);
    ve.filter(e => e.type === 'with').forEach(e => {
      const pa = pos[e.a], pb = pos[e.b];
      if (Math.abs(pa.y - pb.y) < d.NH && Math.abs(pa.x - pb.x) >= (pa.w + pb.w) / 2) { e.side = true; return; }
      const up = pa.y <= pb.y ? e.a : e.b, lo = up === e.a ? e.b : e.a;
      e.up = up; e.lo = lo; e.y1 = bot(up); e.y2 = pos[lo].y - d.NH / 2;
      if (e.y2 - e.y1 < 6) { e.skip = true; return; }
      const ax = pos[up].x, bx = pos[lo].x, my = (e.y1 + e.y2) / 2;
      for (let t = 0.04; t < 1 && !e.skip; t += 0.04) {
        const u = 1 - t, x = u * u * u * ax + 3 * u * u * t * ax + 3 * u * t * t * bx + t * t * t * bx;
        const y = u * u * u * e.y1 + 3 * u * u * t * my + 3 * u * t * t * my + t * t * t * e.y2;
        Object.keys(pos).forEach(id => {
          if (id === e.a || id === e.b) return;
          const q = pos[id];
          if (x > q.x - q.w / 2 - 2 && x < q.x + q.w / 2 + 2 && y > q.y - d.NH / 2 - 2 && y < q.y + d.NH / 2 + (q.ex || 0) + 2) e.skip = true;
        });
      }
    });
    ve.filter(e => e.type === 'comp' || (e.type === 'with' && e.side)).forEach(e => {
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
      if (e.skip) return;
      if (e.type === 'with' && !e.side) {
        const ax = pos[e.up].x, bx = pos[e.lo].x, my = (e.y1 + e.y2) / 2;
        dd = ax === bx ? `M${ax} ${e.y1} L${bx} ${e.y2}` : `M${ax} ${e.y1} C${ax} ${my} ${bx} ${my} ${bx} ${e.y2}`;
      } else if (e.type === 'comp' || e.type === 'with') {
        const x1 = pos[e.L].x + pos[e.L].w / 2, x2 = pos[e.R].x - pos[e.R].w / 2, y1 = e.ly, y2 = e.ry, cx = Math.max(30, (x2 - x1) / 2);
        dd = `M${x1} ${y1} C${x1 + cx} ${y1} ${x2 - cx} ${y2} ${x2} ${y2}`;
      } else {
        const ay = bot(e.a), by = pos[e.b].y - d.NH / 2, ax = e.ax, bx = e.bx, my = (ay + by) / 2;
        dd = ax === bx ? `M${ax} ${ay} L${bx} ${by}` : `M${ax} ${ay} C${ax} ${my} ${bx} ${my} ${bx} ${by}`;
      }
      e.el = svgEl('path', { d: dd, class: 'edge e-' + e.type });
      svg.append(e.el); edgeEls.push(e);
    });
    // позначки рамок над «джерелом»; відсуваємо вправо, якщо лінія входить зверху
    (rail ? L.rails.chips : []).forEach(ch => {
      const f = ch.frame, p = pos[ch.id];
      const xs = ve.filter(e => !e.skip && e.b === ch.id && e.bx !== undefined).map(e => e.bx);
      ve.forEach(e => { if (e.type === 'with' && !e.skip && !e.side && e.lo === ch.id) xs.push(p.x); });
      const clash = x => xs.some(v => v > x - 5 && v < x + ch.w + 5);
      let x = ch.x;
      if (clash(x) && !clash(p.x + p.w / 2 - ch.w)) x = p.x + p.w / 2 - ch.w;
      const g = svgEl('g', { class: 'frame', 'data-id': f.id });
      const tt = svgEl('title', {}); tt.textContent = f.title || f.label; g.append(tt);
      g.append(svgEl('rect', { x, y: ch.y, width: ch.w, height: ch.h, rx: 7, stroke: f.color, class: 'chip-bg' }));
      const ic = mediaIcon(f.media, f.color, 11, true); ic.setAttribute('x', x + 5); ic.setAttribute('y', ch.y + 1.5); ic.setAttribute('class', 'mic'); g.append(ic);
      const t = svgEl('text', { x: x + 19, y: ch.y + 10.5, fill: f.color }); t.textContent = f.label; g.append(t);
      hitChip(g, f);
      svg.append(g); frameEls.push({ f, g });
    });
    canvas.append(svg);

    // вузли (+ дочірні картки під ними)
    const kidLines = [];
    CONSOLES.forEach(c => {
      const p = pos[c.id]; if (!p) return;
      const kids = KIDS[c.id], open = p.ex > 0;
      const b = el('div', 'node' + (p.w > d.NW + 1 ? ' wide' : '') + (c.type === 'accessory' ? ' acc' : '') + (open ? ' open' : '')); b.dataset.id = c.id;
      b.setAttribute('role', 'button'); b.tabIndex = 0;
      b.style.left = (p.x - p.w / 2) + 'px'; b.style.top = (p.y - d.NH / 2) + 'px';
      b.style.width = p.w + 'px'; b.style.height = d.NH + 'px';
      b.style.setProperty('--c', colorOf(c));
      b.title = `${c.name} · ${MON[c.month - 1]} ${c.year}`;
      const txt = el('span', 'n-txt');
      const meta = el('span', 'n-meta'); { const ys = el('span', 'n-year'); ys.append(typeIcon(c.type, '#8b95b0', 12, true), document.createTextNode(' ' + c.year)); meta.append(ys); }
      if (kids.length) {
        const t = el('button', 'n-tog', (open ? '▴ ' : '▾ ') + kids.length); t.type = 'button';
        t.title = open ? 'Згорнути піддерево' : 'Показати варіації та аксесуари'; t.setAttribute('aria-expanded', String(open));
        t.addEventListener('click', ev => { ev.stopPropagation(); toggleExp(c.id); });
        meta.append(t);
      }
      txt.append(el('span', 'n-name', c.short || c.name), meta);
      b.append(txt, thumbEl(c), el('span', 'n-badge'));
      const act = ev => { ev.stopPropagation(); select(state.sel === c.id ? null : c.id); };
      b.addEventListener('click', act);
      b.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target === b) { ev.preventDefault(); act(ev); } });
      canvas.append(b); nodeEls[c.id] = b;
      if (open) {
        const sb = el('div', 'sub'); sb.style.setProperty('--c', colorOf(c));
        const bd = p.band;
        sb.style.left = bd.left + 'px'; sb.style.top = bd.top + 'px'; sb.style.width = bd.w + 'px'; sb.style.height = bd.h + 'px';
        const lab = (txt, x, y, cls) => { const e = el('span', cls, txt); e.style.left = (x - bd.left) + 'px'; e.style.top = (y - bd.top) + 'px'; sb.append(e); };
        if (bd.colX.v != null) lab('Варіації', bd.colX.v, bd.hdrY, 'sub-h');
        if (bd.colX.a != null) lab('Аксесуари', bd.colX.a, bd.hdrY, 'sub-h');
        bd.years.forEach(y => lab(y.year, bd.yearX, (y.y0 + y.y1) / 2, 'sub-y'));
        const ax = el('span', 'sub-axis'); ax.style.left = (bd.yearX - bd.left + 4) + 'px'; ax.style.top = (bd.years[0].y0 - bd.top) + 'px'; ax.style.height = (bd.years[bd.years.length - 1].y1 - bd.years[0].y0) + 'px'; sb.append(ax);
        canvas.append(sb); subEls[c.id] = sb;
      }
    });
    // дочірні картки: окремі елементи дерева (варіації та аксесуари) із власною сторінкою
    Object.keys(L.kids).forEach(id => {
      const k = L.kids[id], it = ITEMS[id], par = byId[k.parent];
      const b = el('div', 'node kid' + (it.kind === 'a' ? ' acc' : '')); b.dataset.id = id;
      b.setAttribute('role', 'button'); b.tabIndex = 0;
      b.style.left = (k.x - k.w / 2) + 'px'; b.style.top = (k.y - k.h / 2) + 'px'; b.style.width = k.w + 'px'; b.style.height = k.h + 'px';
      b.style.setProperty('--c', colorOf(par));
      b.title = `${it.name} · ${it.year}${it.note ? ' — ' + it.note : ''}`;
      const txt = el('span', 'n-txt'), meta = el('span', 'n-meta');
      { const ys = el('span', 'n-year'); ys.append(typeIcon(it.kind === 'a' ? 'accessory' : par.type, '#8b95b0', 12, true), document.createTextNode(' ' + it.year)); meta.append(ys); }
      txt.append(el('span', 'n-name', it.name), meta);
      let th;
      if (imgOf(it.id)) th = thumbEl(PSEUDO[it.id]);
      else { th = el('span', 'thumb'); th.append(typeIcon(it.kind === 'a' ? 'accessory' : par.type, colorOf(par), 22, false)); } // без власного фото не підставляємо фото батьківської консолі
      b.append(txt, th, el('span', 'n-badge'));
      const act = ev => { ev.stopPropagation(); select(state.sel === id ? null : id); };
      b.addEventListener('click', act);
      b.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); act(ev); } });
      canvas.append(b); nodeEls[id] = b;
    });
    // з’єднувальні лінії від консолі до її дочірніх карток
    Object.keys(pos).forEach(cid => {
      const p = pos[cid]; if (!p.ex) return;
      const ids = KIDS[cid].map(k => k.id).filter(i => L.kids[i]); if (!ids.length) return;
      const x0 = p.x - p.w / 2 + 4; // коротка гілка від вузла до смуги з картками
      const dd = `M${x0} ${p.y + d.NH / 2} V${p.y + d.NH / 2 + 8}`;
      kidLines.push(svgEl('path', { d: dd, class: 'kidline', stroke: colorOf(byId[cid]) }));
    });
    kidLines.forEach(l => svg.append(l));
    if (!visSet.size) { canvas.append(el('div', 'empty', 'За цими фільтрами консолей немає.')); }
    stage.append(canvas);
  }

  // ---------- виділення, колекція, лічильники ----------
  function applyState() {
    $('#count').textContent = `Показано ${visSet.size} з ${CONSOLES.length}`;
    const valid = id => byId[id] || ITEMS[id];
    const owned = Object.keys(collection).filter(id => valid(id) && collection[id] === 'own').length;
    const wanted = Object.keys(collection).filter(id => valid(id) && collection[id] === 'want').length;
    $('#progress').textContent = `Колекція: ${owned} з ${TOTAL}` + (wanted ? ` · хочу: ${wanted}` : '');

    const sel = state.sel, rel = new Set();
    if (sel) {
      rel.add(sel);
      if (ITEMS[sel]) rel.add(ITEMS[sel].parent); else KIDS[sel].forEach(k => rel.add(k.id));
      edgeEls.forEach(e => { if (!state.rel[e.type]) return; if (e.a === topOf(sel)) rel.add(e.b); if (e.b === topOf(sel)) rel.add(e.a); });
      frameEls.forEach(({ f }) => { if (state.rel.frames && state.frames.has(f.id) && f.members.includes(topOf(sel))) f.members.forEach(m => rel.add(m)); });
    }
    Object.keys(nodeEls).forEach(id => {
      const nd = nodeEls[id];
      nd.classList.toggle('sdim', !!sel && !rel.has(id));
      nd.classList.toggle('sel', id === sel);
      nd.classList.toggle('own', collection[id] === 'own');
      nd.classList.toggle('want', collection[id] === 'want');
      const dv = !collection[id] && !id.includes('~') ? derived(id) : null;
      nd.classList.toggle('down', dv === 'own'); nd.classList.toggle('dwant', dv === 'want');
      const sb = subEls[id];
      if (sb) { sb.classList.toggle('sdim', !!sel && !rel.has(id)); sb.classList.toggle('sel', id === sel); }
    });
    edgeEls.forEach(e => {
      e.el.style.display = state.rel[e.type] ? '' : 'none';
      e.el.classList.toggle('dim', !!sel && e.a !== topOf(sel) && e.b !== topOf(sel));
      e.el.classList.toggle('hl', !!sel && (e.a === topOf(sel) || e.b === topOf(sel)));
    });
    frameEls.forEach(({ f, g }) => {
      const has = !!sel && f.members.includes(topOf(sel));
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

  function toggleExp(id) { state.exp.has(id) ? state.exp.delete(id) : state.exp.add(id); refresh(); }

  function setOwn(id, val) {
    if (collection[id] === val || !val) delete collection[id]; else collection[id] = val;
    saveCollection();
    if (state.coll !== 'all') refresh(); else applyState();
    if (state.sel === id) { const st = panel.scrollTop; renderPanel(id); panel.scrollTop = st; }
  }

  // ---------- панель деталей ----------
  const link = id => `<a data-go="${id}">${esc(nameOf(id))}</a>`;
  function section(title, items) { return items.length ? `<h3>${title}</h3><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>` : ''; }
  const money = n => '$' + (n >= 100 ? Math.round(n) : n.toFixed(0));
  const ebayUrl = q => `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(q)}&LH_Sold=1&LH_Complete=1`;

  // блок цін: оригінальна ціна + ринок зараз із порогами вигідності
  function priceHtml(c, id, mk, perModel) {
    const m = mk || MARKET[id];
    let h = c.price ? `<div class="price"><b>Оригінальна ціна:</b> ${esc(c.price)}</div>` : '';
    if (m) {
      const L0 = m.loose, t = [0.6, 0.85, 1.25].map(f => L0 * f);
      const d = m.date.split('-').reverse().join('.');
      h += `<div class="price market"><b>Зараз на вторинному ринку</b> <small>(${esc(m.what)}, без коробки, робоча)</small>
        <div class="mrange">${money(m.range[0])} – ${money(m.range[1])} <span>типова ${money(L0)}</span></div>
        <div class="tiers">
          <div class="t t1"><b>Дуже вигідно</b><span>до ${money(t[0])}</span></div>
          <div class="t t2"><b>Вигідно</b><span>${money(t[0])} – ${money(t[1])}</span></div>
          <div class="t t3"><b>Нормально</b><span>${money(t[1])} – ${money(t[2])}</span></div>
          <div class="t t4"><b>Задорого</b><span>від ${money(t[2])}</span></div>
        </div>
        <small>Станом на ${d} (дата найсвіжішого продажу). Джерело: <a href="${m.src}" target="_blank" rel="noopener">PriceCharting ↗</a> — продані лоти eBay, USD. Пороги — моя оцінка від типової ціни (60 / 85 / 125 %), не гарантія.</small></div>`;
    } else if (perModel) {
      h += '<div class="price"><small>Ціни окремо для кожної моделі: див. «Порівняння моделей» нижче.</small></div>';
    } else {
      h += `<div class="price"><small>Актуальні ціни для цього елемента ще не зібрано. <a href="${ebayUrl(c.ebay || c.name)}" target="_blank" rel="noopener">Продані лоти на eBay ↗</a></small></div>`;
    }
    return h;
  }
  const kidLi = k => `${link(k.id)} <span class="vy">· ${esc(k.year)}</span>${k.note ? ' — ' + esc(k.note) : ''}`;

  const prosCons = v => (v.pros || v.cons) ? `<div class="pc"><ul class="pro">${(v.pros || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul><ul class="con">${(v.cons || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
  const FIT = { yes: ['✓', 'fit-y', 'підходить'], no: ['✕', 'fit-n', 'не підходить'], partial: ['≈', 'fit-p', 'частково'] };
  const fitsHtml = v => v.fits ? `<ul class="fits">${v.fits.map(([m, st, n]) => { const f = FIT[st] || FIT.partial; return `<li class="${f[1]}"><b title="${f[2]}">${f[0]}</b> <span>${esc(m)}</span>${n ? `<small>${esc(n)}</small>` : ''}</li>`; }).join('')}</ul>` : '';
  const compatHtml = v => (v.compat || v.fits) ? `<h3>Compatibility</h3>${fitsHtml(v)}${v.compat ? `<dl class="compat">${v.compat.map(([k, t]) => `<dt>${esc(k)}</dt><dd>${esc(t)}</dd>`).join('')}</dl>` : ''}` : '';
  // для моделі: які аксесуари її консолі підходять / не підходять саме до неї
  function fitsOfModel(c, name) {
    const rows = [];
    KIDS[c.id].filter(k => k.kind === 'a').forEach(a => { const v = VARDATA[c.id + '|' + a.name]; const f = v && v.fits && v.fits.find(x => x[0] === name); if (f) rows.push([a, f]); });
    return rows.length ? `<h3>Сумісні аксесуари</h3><ul class="fits">${rows.map(([a, f]) => { const t = FIT[f[1]] || FIT.partial; return `<li class="${t[1]}"><b title="${t[2]}">${t[0]}</b> <span>${link(a.id)}</span>${f[2] ? `<small>${esc(f[2])}</small>` : ''}</li>`; }).join('')}</ul>` : '';
  }
  const srcHtml = v => v.src ? `<p class="srcs"><small>Джерела: ${v.src.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)} ↗</a>`).join(' · ')}</small></p>` : '';
  // порівняння моделей основної консолі: плюси/мінуси та ціна кожної версії
  // таблиця порівняння: моделі в колонках; рядки — рік, характеристики (якщо відомі), ціна
  function tableHtml(c) {
    const vs = KIDS[c.id].filter(k => k.kind === 'v');
    if (vs.length < 2) return '';
    const vd = k => VARDATA[c.id + '|' + k.name] || {};
    const keys = []; vs.forEach(k => Object.keys(vd(k).specs || {}).forEach(x => { if (!keys.includes(x)) keys.push(x); }));
    const row = (label, f) => `<tr><th>${esc(label)}</th>${vs.map(k => `<td>${f(k)}</td>`).join('')}</tr>`;
    let h = `<tr><th></th>${vs.map(k => `<th class="mh">${link(k.id)}</th>`).join('')}</tr>` + row('Рік', k => esc(k.year));
    if (!keys.length) h += row('Примітка', k => esc(k.note || '—'));
    keys.forEach(x => { h += row(x, k => esc((vd(k).specs || {})[x] || '—')); });
    if (vs.some(k => vd(k).market)) h += row('Типова ціна', k => vd(k).market ? money(vd(k).market.loose) : '—') + row('Діапазон', k => vd(k).market ? money(vd(k).market.range[0]) + ' – ' + money(vd(k).market.range[1]) : '—');
    return `<h3>Таблиця порівняння</h3><div class="cmp-t"><table>${h}</table></div>`;
  }
  function compareHtml(c) {
    const rows = KIDS[c.id].filter(k => k.kind === 'v' && VARDATA[c.id + '|' + k.name]);
    if (!rows.length) return tableHtml(c);
    return tableHtml(c) + '<h3>Плюси й мінуси моделей</h3>' + rows.map(k => {
      const v = VARDATA[c.id + '|' + k.name], m = v.market;
      return `<div class="cmp"><div class="cmp-h">${link(k.id)} <span class="vy">· ${esc(k.year)}</span></div>${v.spec ? `<small>${esc(v.spec)}</small>` : ''}${prosCons(v)}` +
        (m ? `<div class="cmp-p">${money(m.range[0])} – ${money(m.range[1])} <span>типова ${money(m.loose)} · ${m.date.split('-').reverse().join('.')}</span></div>` : '') + '</div>';
    }).join('') + '<p class="srcs"><small>Ціни по кожній моделі: PriceCharting (продані лоти eBay, USD); деталі й джерела фактів — у картці моделі.</small></p>';
  }


  function hitChip(g, f) {
    g.querySelectorAll('.chip-bg, .mic, text').forEach(n => { n.classList.add('chiphit'); n.addEventListener('click', ev => { ev.stopPropagation(); showFrame(f.id); }); });
  }

  function renderPanel(id) {
    const it = ITEMS[id], c = it ? byId[it.parent] : byId[id];
    const pi = $('#panel-img'); pi.innerHTML = '';
    pi.append(thumbEl(it ? PSEUDO[id] : c, 'pthumb'));
    const pt = pi.firstChild; pt.style.cssText = 'display:flex;align-items:center;justify-content:center;width:100%;height:100%';
    const ph = imgOf(id);
    if (ph && ph.credit) { const cr = el('small', 'credit'); cr.append(document.createTextNode('Фото: ')); if (ph.url) { const a = el('a', null, ph.credit); a.href = ph.url; a.target = '_blank'; a.rel = 'noopener'; cr.append(a); } else cr.append(document.createTextNode(ph.credit)); pi.append(cr); }
    $('#panel-title').textContent = it ? it.name : c.name;
    const lg = $('#panel-logo'); lg.innerHTML = ''; lg.classList.toggle('dk', !it && !!(LOGOS[id] && LOGOS[id].dark));
    if (!it && !LOGOS[id] && c.icon) { try { lg.append(iconSvg(c.icon, '#1f2937', 26, true)); } catch (e) { /* без логотипа */ } }
    if (!it && LOGOS[id]) { const im = el('img'); im.src = LOGOS[id].src; im.alt = 'Логотип ' + c.name; im.onerror = () => { lg.innerHTML = ''; }; lg.append(im); }
    $('#panel-meta').textContent = it
      ? [it.kind === 'a' ? 'Аксесуар' : 'Варіація', c.name, it.year].join(' · ')
      : [c.company, `${MON[c.month - 1]} ${c.year}`, TYPES[c.type], c.type === 'accessory' ? '' : 'покоління ' + c.gen].filter(Boolean).join(' · ');
    $('#panel-desc').textContent = it ? (it.note ? it.note[0].toUpperCase() + it.note.slice(1) + '.' : '') : c.desc;

    const own = $('#panel-own'); own.innerHTML = '';
    [['own', '✓ Є в колекції', 'own-y'], ['want', '★ Хочу', 'own-w']].forEach(([val, label, cls]) => {
      const b = el('button', 'chip ' + cls + (collection[id] === val ? ' on' : ''), label); b.type = 'button';
      b.onclick = () => setOwn(id, val); own.append(b);
    });

    if (it) {
      const sibs = KIDS[c.id].filter(k => k.id !== id && k.kind === it.kind).map(kidLi);
      const vd = VARDATA[c.id + '|' + it.name];
      if (vd) $('#panel-desc').textContent = vd.desc;
      $('#panel-body').innerHTML = (vd && vd.spec ? `<div class="price"><b>Характеристики:</b> ${esc(vd.spec)}</div>` : '') +
        colorsHtml(c.id + '|' + it.name) + (vd ? prosCons(vd) + compatHtml(vd) : '') + (it.kind === 'v' ? fitsOfModel(c, it.name) : '') +
        priceHtml({ ebay: c.name + ' ' + it.name, name: it.name }, id, vd && vd.market) +
        (vd ? srcHtml(vd) : '') +
        section('Належить', [link(c.id)]) + section(it.kind === 'a' ? 'Інші аксесуари' : 'Інші варіації', sibs);
      return;
    }
    const prev = EDGES.filter(e => e.type === 'succ' && e.b === id).map(e => link(e.a));
    const next = EDGES.filter(e => e.type === 'succ' && e.a === id).map(e => link(e.b));
    const orig = EDGES.filter(e => e.type === 'orig' && (e.a === id || e.b === id)).map(e => `${link(e.a === id ? e.b : e.a)} — ${esc(e.note)}`);
    const comp = EDGES.filter(e => e.type === 'comp' && (e.a === id || e.b === id)).map(e => link(e.a === id ? e.b : e.a));
    const compat = FRAMES.filter(f => f.members.includes(id)).map(f => {
      const src = f.members[0], rest = f.members.slice(1);
      const note = m => f.notes && f.notes[m] ? ` (${esc(f.notes[m])})` : '';
      const fl = ` · <a data-frame="${f.id}">профіль «${esc(f.label)}»</a>`;
      return fl && (id === src
        ? `Її ігри запускають: ${rest.map(m => link(m) + note(m)).join(', ')}`
        : `Запускає ігри ${link(src)}${note(id) ? ' —' + note(id).replace(/[()]/g, '') : ''}`) + fl;
    });
    const works = (c.works || []).map(w => link(w));
    const standalone = EDGES.filter(e => e.type === 'with' && e.b === id).map(e => link(e.a));
    $('#panel-body').innerHTML = priceHtml(c, id, null, KIDS[id].some(k => VARDATA[id + '|' + k.name] && VARDATA[id + '|' + k.name].market)) + compareHtml(c) + (c.variants || []).map(v => galHtml('Кольори: ' + v[0], GALLERY[c.id + '|' + v[0]])).join('') + (ACC[c.id] || []).map(v => galHtml('Кольори: ' + v[0], GALLERY[c.id + '|' + v[0]])).join('') +
      section('Варіації', KIDS[id].filter(k => k.kind === 'v').map(kidLi)) + section('Аксесуари', KIDS[id].filter(k => k.kind === 'a').map(kidLi)) +
      section('Окремі аксесуари', standalone) + section('Працює з', works) + section('Попередник', prev) + section('Наступник', next) +
      section('Спільне походження', orig) + section('Конкуренти покоління', comp) + section('Зворотна сумісність', compat);
  }


  // галерея кольорів / носіїв
  const galHtml = (title, arr) => arr && arr.length ? `<h3>${title}</h3><div class="gal">${arr.map(([lab, src]) => `<figure><img src="${esc(src)}" alt="${esc(lab)}" loading="lazy"><figcaption>${esc(lab)}</figcaption></figure>`).join('')}</div>` : '';
  const colorsHtml = key => galHtml('Кольори й версії', GALLERY[key]);

  // профіль рамки (носій + які консолі запускають ці ігри)
  function showFrame(fid) {
    const f = FRAMES.find(x => x.id === fid); if (!f) return;
    if (state.sel && !panel.hidden) panelScroll[state.sel] = panel.scrollTop;
    select(null);
    const pi = $('#panel-img'); pi.innerHTML = '';
    const car = MEDIA_IMG[f.id];
    if (car && car[0]) { const im = el('img'); im.src = car[0][1]; im.alt = car[0][0]; im.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain'; pi.append(im); }
    else { const w = el('div'); w.style.cssText = 'display:flex;align-items:center;justify-content:center;width:100%;height:100%'; w.append(mediaIcon(f.media, f.color, 64)); pi.append(w); }
    $('#panel-logo').innerHTML = '';
    $('#panel-title').textContent = f.title || f.label;
    $('#panel-meta').textContent = 'Носій: ' + (MEDIA_NAMES[f.media] || f.media);
    $('#panel-own').innerHTML = '';
    $('#panel-desc').textContent = (MEDIA_DESC[f.media] || '');
    const src = f.members[0];
    const mem = f.members.map((m, i) => link(m) + (i === 0 ? ' — рідна консоль' : (f.notes && f.notes[m] ? ' — ' + esc(f.notes[m]) : ' — запускає ці ігри')));
    const same = FRAMES.filter(x => x.media === f.media && x.id !== f.id).map(x => `<a data-frame="${x.id}">${esc(x.title || x.label)}</a>`);
    $('#panel-body').innerHTML = section('Консолі, що запускають ці ігри', mem) + galHtml('Як виглядає носій', car) + section('Інші ігри на такому ж носії', same);
    panel.hidden = false; panel.scrollTop = 0; state.sel = null;
  }

  function scrollToNode(id, smooth) {
    const p = L.pos[id] || L.kids[id]; if (!p) return;
    const mobile = mq.matches, open = !panel.hidden;
    const cw = viewport.clientWidth, ch = viewport.clientHeight;
    const visW = (!mobile && open) ? cw - 340 : cw;
    const targetY = mobile && open ? ch * 0.22 : ch * 0.45;
    viewport.scrollTo({ left: Math.max(0, p.x - visW / 2), top: Math.max(0, p.y + headH - targetY), behavior: smooth ? 'smooth' : 'auto' });
  }

  const panelScroll = {}; // позиція прокручування панелі для кожної консолі (в межах сесії)
  function select(id, scroll) {
    if (state.sel && !panel.hidden) panelScroll[state.sel] = panel.scrollTop;
    state.sel = id;
    if (id) { renderPanel(id); panel.hidden = false; panel.scrollTop = panelScroll[id] || 0; } else panel.hidden = true;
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
    const fr = e.target.dataset && e.target.dataset.frame;
    if (fr) showFrame(fr);
  });
  // перехід до консолі; якщо її сховали фільтри — скидаємо фільтри
  function goTo(id) {
    const par = topOf(id);
    let need = false;
    if (!visSet.has(par)) { Object.assign(state, freshFilters()); buildFilters(); need = true; }
    if (ITEMS[id] && !state.exp.has(par)) { state.exp.add(par); need = true; }
    if (need) build();
    select(id, true);
  }
  $('#panel-close').onclick = () => select(null);
  stage.addEventListener('click', () => { if (state.sel || !panel.hidden) select(null); });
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
    sugItems = CONSOLES.concat(Object.keys(PSEUDO).map(k => PSEUDO[k])).map(c => ({ c, s: score(c, t) })).filter(x => x.s > 0)
      .sort((a, b) => b.s - a.s || (a.c.year + a.c.month / 12) - (b.c.year + b.c.month / 12)).slice(0, 8).map(x => x.c);
    sug.innerHTML = '';
    if (!sugItems.length) { sug.append(el('li', 'none', 'Нічого не знайдено')); }
    sugItems.forEach((c, i) => {
      const li = el('li'); li.setAttribute('role', 'option'); li.dataset.i = i;
      const th = thumbEl(c); th.style.cssText = 'width:36px;height:24px;display:flex;flex:none';
      const tx = el('span', 's-txt'); tx.append(el('span', 's-name', c.name), el('span', 's-sub', `${c.company} · ${c.year}`));
      li.append(th, tx);
      if (!visSet.has(topOf(c.id))) li.append(el('span', 's-tag', 'сховано фільтрами'));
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
    Object.entries(TYPES).forEach(([k, name]) => g.body.append(chip(name, null, state.types.has(k), b => toggleSet(state.types, k, b), typeIcon(k, '#c7d2fe', 14))));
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
    [['succ', 'Наступник', '#e2e8f0'], ['orig', 'Спільне походження', '#c084fc'], ['comp', 'Конкуренти', '#f87171'], ['with', 'Аксесуар → консоль', '#2dd4bf'], ['frames', 'Рамки сумісності', '#818cf8']]
      .forEach(([k, name, col]) => g.body.append(chip(name, col, state.rel[k], b => { state.rel[k] = !state.rel[k]; b.classList.toggle('on', state.rel[k]); applyState(); })));
    f.append(g.root);

    g = group('Піддерева');
    const eAll = el('button', 'btn small', 'Розкрити всі'); eAll.type = 'button';
    eAll.onclick = () => { CONSOLES.forEach(c => { if (KIDS[c.id].length) state.exp.add(c.id); }); refresh(); };
    const eNone = el('button', 'btn small', 'Згорнути всі'); eNone.type = 'button';
    eNone.onclick = () => { state.exp.clear(); refresh(); };
    g.body.append(eAll, eNone); f.append(g.root);

    g = group('Стиль рамок');
    radio(g.body, [['boxes', 'Прямокутники'], ['rails', 'Лінії збоку']], state.view.frameStyle, k => { state.view.frameStyle = k; saveView(); refresh(); });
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
    sec('Іконки носіїв у рамках (натисніть овал у дереві, щоб відкрити профіль)');
    Object.keys(MEDIA_NAMES).forEach(k => {
      const used = FRAMES.filter(f => f.media === k).map(f => f.label);
      const row = el('div', 'lg-row');
      row.append(mediaIcon(k, '#cbd5e1', 20));
      const tx = el('span', 'lg-txt'); tx.append(el('b', null, MEDIA_NAMES[k]), el('small', null, used.join(', ')));
      row.append(tx); lg.append(row);
    });
    sec('Іконки типів пристроїв');
    Object.keys(TYPES).forEach(k => {
      const row = el('div', 'lg-row'); row.append(typeIcon(k, '#cbd5e1', 20));
      const tx = el('span', 'lg-txt'); tx.append(el('b', null, TYPES[k]), el('small', null, TYPE_NOTE[k])); row.append(tx); lg.append(row);
    });
    sec('Лінії');
    [['#e2e8f0', '', 'Прямий наступник'], ['#c084fc', '2 5', 'Спільне походження'], ['#f87171', '6 5', 'Конкуренти покоління'], ['#2dd4bf', '1 4', 'Аксесуар працює з консоллю']].forEach(([col, dash, name]) => {
      const row = el('div', 'lg-row');
      const sv = svgEl('svg', { width: 34, height: 14, viewBox: '0 0 34 14' });
      sv.append(svgEl('line', { x1: 2, y1: 7, x2: 32, y2: 7, stroke: col, 'stroke-width': 2, 'stroke-dasharray': dash, 'stroke-linecap': 'round' }));
      row.append(sv, el('span', 'lg-txt', name)); lg.append(row);
    });
    sec('Рамки');
    lg.append(el('p', 'lg-note', 'Рамка обводить консолі, що запускають ігри тієї, чия назва й іконка носія в її лівому верхньому куті. Частково накладені рамки (як GBC і GBA) неминуче перетинаються краями; у «Стилі рамок» є альтернатива — кольорові лінії збоку. Кнопка «▾ N» на картці розкриває варіації й аксесуари: кожен із них окремий елемент зі своєю сторінкою.'));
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
        Object.keys(src).forEach(k => { if ((byId[k] || ITEMS[k]) && (src[k] === 'own' || src[k] === 'want')) next[k] = src[k]; });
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
  if (byId[h] || ITEMS[h]) setTimeout(() => goTo(h), 0);
  window.addEventListener('hashchange', () => { const x = location.hash.slice(1); if ((byId[x] || ITEMS[x]) && x !== state.sel) goTo(x); });
  if (!storageOk) console.warn('localStorage недоступний: колекція не зберігатиметься між сеансами.');

  // світла / темна тема (світла — інверсія кольорів; фото повертаються до оригіналу)
  (function () {
    const root = document.documentElement, btn = $('#theme-btn');
    const set = t => { root.dataset.theme = t; try { localStorage.setItem('theme', t); } catch (e) {} };
    let t = 'dark'; try { t = localStorage.getItem('theme') || 'dark'; } catch (e) {}
    root.dataset.theme = t;
    btn.onclick = () => set(root.dataset.theme === 'light' ? 'dark' : 'light');
  })();
})();
