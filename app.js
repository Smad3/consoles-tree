(function () {
  'use strict';

  // ---------- розміри ----------
  const NW = 132, NH = 50, LW = 176, GUT = 62, HEAD = 46, TOPPAD = 44, Y0 = 1971, END = 2027.3;
  const MON = ['січ', 'лют', 'бер', 'кві', 'тра', 'чер', 'лип', 'сер', 'вер', 'жов', 'лис', 'гру'];
  const TYPE_ICON = { home: '🏠', handheld: '🎮', hybrid: '🔀' };
  const STORE_KEY = 'console-tree-collection-v1';

  const $ = (s, r) => (r || document).querySelector(s);
  function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function svgEl(tag, attrs) { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; }

  // ---------- дані ----------
  const laneIdx = {}; LANES.forEach((l, i) => laneIdx[l.id] = i);
  const byId = {}; CONSOLES.forEach(c => byId[c.id] = c);
  const makerOf = c => LANES[laneIdx[c.lane]].maker;
  const dateNum = c => c.year + (c.month - 1) / 12;
  const EDGES = []
    .concat(SUCC.map(([a, b]) => ({ type: 'succ', a, b })))
    .concat(ORIG.map(([a, b, note]) => ({ type: 'orig', a, b, note })))
    .concat(COMP.map(([a, b]) => ({ type: 'comp', a, b })));

  // ---------- колекція (localStorage) ----------
  let collection = {};
  let storageOk = true;
  try { collection = JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; } catch (e) { storageOk = false; collection = {}; }
  function saveCollection() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(collection)); } catch (e) { storageOk = false; }
  }
  function setOwn(id, val) {
    if (collection[id] === val || !val) delete collection[id]; else collection[id] = val;
    saveCollection(); applyState(); if (state.sel === id) renderPanel(id);
  }

  // ---------- стан ----------
  function freshState() {
    return {
      ppy: 80,
      makers: new Set(Object.keys(MAKERS)),
      types: new Set(Object.keys(TYPES)),
      from: 1972, to: 2026, q: '', hide: false, coll: 'all',
      rel: { succ: true, orig: true, comp: true, frames: true },
      frames: new Set(FRAMES.map(f => f.id)),
      sel: null
    };
  }
  let state = freshState();

  const stage = $('#stage'), viewport = $('#viewport');
  let nodeEls = {}, frameEls = [], pos = {};

  const yOf = c => TOPPAD + (dateNum(c) - Y0) * state.ppy;
  const xOf = c => GUT + laneIdx[c.lane] * LW + LW / 2;

  // ---------- побудова полотна ----------
  function build() {
    const W = GUT + LANES.length * LW + 24;
    const H = TOPPAD + (END - Y0) * state.ppy + 20;
    stage.innerHTML = ''; stage.style.width = W + 'px'; stage.style.height = (H + HEAD) + 'px';
    nodeEls = {}; frameEls = []; pos = {};
    CONSOLES.forEach(c => pos[c.id] = { x: xOf(c), y: yOf(c) });

    // заголовки колонок
    const head = el('div', 'head'); head.style.height = HEAD + 'px';
    head.append(el('div', 'corner'));
    LANES.forEach(l => { const h = el('div', 'lane-h', l.name); h.style.borderBottomColor = MAKERS[l.maker].color; head.append(h); });
    stage.append(head);

    // шкала років
    const gut = el('div', 'gutter'); const gbg = el('div', 'gutter-bg'); gbg.style.height = H + 'px'; gut.append(gbg);
    for (let y = 1972; y <= 2027; y++) {
      const yy = TOPPAD + (y - Y0) * state.ppy;
      const dec = y % 10 === 0, five = y % 5 === 0;
      if (!dec && !five && state.ppy < 70) continue;
      const l = el('div', 'ylab' + (dec ? ' dec' : five ? ' five' : ''), String(y)); l.style.top = yy + 'px'; gut.append(l);
    }
    stage.append(gut);

    const canvas = el('div', 'canvas'); canvas.style.top = HEAD + 'px'; canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    const svg = svgEl('svg', { width: W, height: H });
    const defs = svgEl('defs', {});
    [['m-succ', '#e2e8f0'], ['m-orig', '#c084fc']].forEach(([id, col]) => {
      const m = svgEl('marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 8, markerHeight: 8, markerUnits: 'userSpaceOnUse', orient: 'auto' });
      m.append(svgEl('path', { d: 'M0 1 L10 5 L0 9 z', fill: col })); defs.append(m);
    });
    svg.append(defs);

    // сітка
    for (let y = 1972; y <= 2027; y++) {
      const yy = TOPPAD + (y - Y0) * state.ppy;
      const col = y % 10 === 0 ? '#2f3a68' : y % 5 === 0 ? '#222c52' : '#141b36';
      svg.append(svgEl('line', { x1: GUT, x2: W, y1: yy, y2: yy, stroke: col, 'stroke-width': 1 }));
    }
    for (let i = 0; i <= LANES.length; i++) {
      svg.append(svgEl('line', { x1: GUT + i * LW, x2: GUT + i * LW, y1: 0, y2: H, stroke: '#141b36', 'stroke-width': 1 }));
    }

    // рамки сумісності
    FRAMES.forEach(f => {
      const rs = f.members.map(id => pos[id]);
      const pad = f.pad || 8;
      const minX = Math.min(...rs.map(p => p.x - NW / 2)), maxX = Math.max(...rs.map(p => p.x + NW / 2));
      const minY = Math.min(...rs.map(p => p.y - NH / 2)), maxY = Math.max(...rs.map(p => p.y + NH / 2));
      const x = minX - pad, y = minY - pad - 16, w = maxX - minX + 2 * pad, h = maxY - y + pad;
      const g = svgEl('g', { class: 'frame', 'data-id': f.id });
      g.append(svgEl('rect', { x, y, width: w, height: h, rx: 14, fill: f.color, stroke: f.color }));
      const t = svgEl('text', { x: x + 9, y: y + 13, fill: f.color }); t.textContent = f.label; g.append(t);
      svg.append(g); frameEls.push({ f, g });
    });

    // лінії
    const outs = {}, ins = {};
    EDGES.filter(e => e.type !== 'comp').forEach(e => { (outs[e.a] = outs[e.a] || []).push(e); (ins[e.b] = ins[e.b] || []).push(e); });
    function spread(list, key, other) {
      Object.keys(list).forEach(id => {
        const arr = list[id].slice().sort((p, q) => pos[p[other]].x - pos[q[other]].x);
        const n = arr.length, step = n > 1 ? Math.min(20, (NW - 36) / (n - 1)) : 0;
        arr.forEach((e, i) => e[key] = pos[id].x + (i - (n - 1) / 2) * step);
      });
    }
    spread(outs, 'ax', 'b'); spread(ins, 'bx', 'a');
    const sides = {};
    EDGES.filter(e => e.type === 'comp').forEach(e => {
      let A = e.a, B = e.b;
      if (laneIdx[byId[A].lane] === laneIdx[byId[B].lane]) { e.skip = true; return; }
      if (laneIdx[byId[A].lane] > laneIdx[byId[B].lane]) { const t = A; A = B; B = t; }
      e.L = A; e.R = B;
      (sides[A + ':R'] = sides[A + ':R'] || []).push({ e, k: 'ly', other: B });
      (sides[B + ':L'] = sides[B + ':L'] || []).push({ e, k: 'ry', other: A });
    });
    Object.keys(sides).forEach(key => {
      const id = key.split(':')[0];
      const arr = sides[key].slice().sort((p, q) => pos[p.other].y - pos[q.other].y);
      const n = arr.length, step = n > 1 ? Math.min(9, (NH - 18) / (n - 1)) : 0;
      arr.forEach((it, i) => it.e[it.k] = pos[id].y + (i - (n - 1) / 2) * step);
    });

    EDGES.forEach(e => {
      let d;
      if (e.type === 'comp') {
        if (e.skip) return;
        const x1 = pos[e.L].x + NW / 2, x2 = pos[e.R].x - NW / 2, y1 = e.ly, y2 = e.ry, cx = Math.max(30, (x2 - x1) / 2);
        d = `M${x1} ${y1} C${x1 + cx} ${y1} ${x2 - cx} ${y2} ${x2} ${y2}`;
      } else {
        const ay = pos[e.a].y + NH / 2, by = pos[e.b].y - NH / 2, ax = e.ax, bx = e.bx, my = (ay + by) / 2;
        d = ax === bx ? `M${ax} ${ay} L${bx} ${by}` : `M${ax} ${ay} C${ax} ${my} ${bx} ${my} ${bx} ${by}`;
      }
      e.el = svgEl('path', { d, class: 'edge e-' + e.type });
      svg.append(e.el);
    });
    canvas.append(svg);

    // вузли
    CONSOLES.forEach(c => {
      const b = el('button', 'node'); b.type = 'button'; b.dataset.id = c.id;
      b.style.left = (pos[c.id].x - NW / 2) + 'px'; b.style.top = (pos[c.id].y - NH / 2) + 'px';
      b.style.width = NW + 'px'; b.style.height = NH + 'px';
      b.style.setProperty('--c', MAKERS[makerOf(c)].color);
      b.title = `${c.name} · ${MON[c.month - 1]} ${c.year}`;
      b.append(el('span', 'n-name', c.name), el('span', 'n-meta', `${TYPE_ICON[c.type]} ${c.year}`), el('span', 'n-badge'));
      b.addEventListener('click', ev => { ev.stopPropagation(); select(state.sel === c.id ? null : c.id); });
      canvas.append(b); nodeEls[c.id] = b;
    });
    stage.append(canvas);
  }

  // ---------- застосування стану ----------
  const matchColl = c => state.coll === 'all' || (state.coll === 'none' ? !collection[c.id] : collection[c.id] === state.coll);
  function match(c) {
    if (!state.makers.has(makerOf(c)) || !state.types.has(c.type)) return false;
    if (c.year < state.from || c.year > state.to) return false;
    if (!matchColl(c)) return false;
    const q = state.q.trim().toLowerCase();
    return !q || (c.name + ' ' + c.company).toLowerCase().includes(q);
  }

  function applyState() {
    const vis = {}; let n = 0;
    CONSOLES.forEach(c => { vis[c.id] = match(c); if (vis[c.id]) n++; });
    $('#count').textContent = `Показано ${n} з ${CONSOLES.length}`;
    const owned = CONSOLES.filter(c => collection[c.id] === 'own').length;
    const wanted = CONSOLES.filter(c => collection[c.id] === 'want').length;
    $('#progress').textContent = `Колекція: ${owned} з ${CONSOLES.length}` + (wanted ? ` · хочу: ${wanted}` : '');

    const sel = state.sel, rel = new Set();
    if (sel) {
      rel.add(sel);
      EDGES.forEach(e => { if (!state.rel[e.type]) return; if (e.a === sel) rel.add(e.b); if (e.b === sel) rel.add(e.a); });
      FRAMES.forEach(f => { if (state.rel.frames && state.frames.has(f.id) && f.members.includes(sel)) f.members.forEach(m => rel.add(m)); });
    }
    CONSOLES.forEach(c => {
      const nd = nodeEls[c.id];
      nd.style.display = (state.hide && !vis[c.id]) ? 'none' : '';
      nd.classList.toggle('fdim', !vis[c.id] && !state.hide);
      nd.classList.toggle('sdim', !!sel && !rel.has(c.id));
      nd.classList.toggle('sel', c.id === sel);
      nd.classList.toggle('own', collection[c.id] === 'own');
      nd.classList.toggle('want', collection[c.id] === 'want');
    });
    EDGES.forEach(e => {
      if (!e.el) return;
      const show = state.rel[e.type] && (!state.hide || (vis[e.a] && vis[e.b]));
      e.el.style.display = show ? '' : 'none';
      e.el.classList.toggle('dim', !vis[e.a] || !vis[e.b] || (!!sel && e.a !== sel && e.b !== sel));
      e.el.classList.toggle('hl', !!sel && (e.a === sel || e.b === sel));
    });
    frameEls.forEach(({ f, g }) => {
      const on = state.rel.frames && state.frames.has(f.id) && (!state.hide || f.members.every(m => vis[m]));
      g.style.display = on ? '' : 'none';
      const has = !!sel && f.members.includes(sel);
      g.classList.toggle('dim', (!!sel && !has) || f.members.every(m => !vis[m]));
      g.classList.toggle('hl', has);
    });
  }

  // ---------- вибір і панель ----------
  const panel = $('#panel');
  const L = id => `<a data-go="${id}">${byId[id].name}</a>`;
  function section(title, items) { return items.length ? `<h3>${title}</h3><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>` : ''; }

  function renderPanel(id) {
    const c = byId[id];
    $('#panel-title').textContent = c.name;
    $('#panel-meta').textContent = `${c.company} · ${MON[c.month - 1]} ${c.year} · ${TYPES[c.type]} · покоління ${c.gen}`;
    $('#panel-desc').textContent = c.desc;

    const own = $('#panel-own'); own.innerHTML = '';
    [['own', '✓ Є в колекції', 'own-y'], ['want', '★ Хочу', 'own-w']].forEach(([val, label, cls]) => {
      const b = el('button', 'chip ' + cls + (collection[id] === val ? ' on' : ''), label); b.type = 'button';
      b.onclick = () => setOwn(id, val); own.append(b);
    });

    const prev = EDGES.filter(e => e.type === 'succ' && e.b === id).map(e => L(e.a));
    const next = EDGES.filter(e => e.type === 'succ' && e.a === id).map(e => L(e.b));
    const orig = EDGES.filter(e => e.type === 'orig' && (e.a === id || e.b === id))
      .map(e => `${L(e.a === id ? e.b : e.a)} — ${e.note}`);
    const comp = EDGES.filter(e => e.type === 'comp' && (e.a === id || e.b === id)).map(e => L(e.a === id ? e.b : e.a));
    const compat = FRAMES.filter(f => f.members.includes(id)).map(f => {
      const src = f.members[0], rest = f.members.slice(1);
      const note = m => f.notes && f.notes[m] ? ` (${f.notes[m]})` : '';
      return id === src
        ? `Її ігри запускають: ${rest.map(m => L(m) + note(m)).join(', ')}`
        : `Запускає ігри ${L(src)}${note(id) ? ' —' + note(id).replace(/[()]/g, '') : ''}`;
    });
    $('#panel-body').innerHTML =
      section('Попередник', prev) + section('Наступник', next) + section('Спільне походження', orig) +
      section('Конкуренти покоління', comp) + section('Зворотна сумісність', compat);
  }

  function select(id, scroll) {
    state.sel = id;
    if (id) { renderPanel(id); panel.hidden = false; } else panel.hidden = true;
    try { history.replaceState(null, '', id ? '#' + id : location.pathname + location.search); } catch (e) { /* ignore */ }
    applyState();
    if (id && scroll) nodeEls[id].scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' });
  }
  panel.addEventListener('click', e => { const g = e.target.dataset && e.target.dataset.go; if (g) select(g, true); });
  $('#panel-close').onclick = () => select(null);
  stage.addEventListener('click', () => { if (state.sel) select(null); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && state.sel) select(null); });

  // ---------- фільтри ----------
  function group(title) { const root = el('div', 'grp'); root.append(el('h4', null, title)); const body = el('div', 'row'); root.append(body); return { root, body }; }
  function chip(label, color, on, cb) {
    const b = el('button', 'chip' + (on ? ' on' : '')); b.type = 'button';
    if (color) { const d = el('i', 'dot'); d.style.background = color; b.append(d); }
    b.append(document.createTextNode(label)); b.onclick = () => cb(b); return b;
  }
  function toggleSet(set, key, b) { set.has(key) ? set.delete(key) : set.add(key); b.classList.toggle('on', set.has(key)); applyState(); }

  function buildFilters() {
    const f = $('#filters'); f.innerHTML = '';
    $('#q').value = state.q;

    let g = group('Виробники');
    Object.entries(MAKERS).forEach(([k, m]) => g.body.append(chip(m.name, m.color, state.makers.has(k), b => toggleSet(state.makers, k, b))));
    f.append(g.root);

    g = group('Тип');
    Object.entries(TYPES).forEach(([k, name]) => g.body.append(chip(TYPE_ICON[k] + ' ' + name, null, state.types.has(k), b => toggleSet(state.types, k, b))));
    f.append(g.root);

    g = group('Колекція');
    [['all', 'Усі'], ['own', '✓ Є'], ['want', '★ Хочу'], ['none', 'Немає']].forEach(([k, name]) => {
      const b = chip(name, null, state.coll === k, () => {
        state.coll = k; g.body.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); applyState();
      });
      g.body.append(b);
    });
    const exp = el('button', 'btn small', 'Експорт'); exp.type = 'button'; exp.onclick = exportCollection;
    const imp = el('button', 'btn small', 'Імпорт'); imp.type = 'button'; imp.onclick = () => $('#import-file').click();
    g.body.append(exp, imp);
    f.append(g.root);

    g = group('Роки випуску');
    const rg = el('div', 'range'); const lab = el('span', null, `${state.from} – ${state.to}`);
    const r1 = el('input'); r1.type = 'range'; r1.min = 1972; r1.max = 2026; r1.value = state.from;
    const r2 = el('input'); r2.type = 'range'; r2.min = 1972; r2.max = 2026; r2.value = state.to;
    const upd = () => { if (+r1.value > +r2.value) { if (document.activeElement === r1) r2.value = r1.value; else r1.value = r2.value; } state.from = +r1.value; state.to = +r2.value; lab.textContent = `${state.from} – ${state.to}`; applyState(); };
    r1.oninput = upd; r2.oninput = upd; rg.append(r1, r2, lab); g.body.append(rg);
    f.append(g.root);

    g = group('Зв\'язки');
    [['succ', 'Наступник', '#e2e8f0'], ['orig', 'Спільне походження', '#c084fc'], ['comp', 'Конкуренти', '#f87171'], ['frames', 'Рамки сумісності', '#818cf8']]
      .forEach(([k, name, col]) => g.body.append(chip(name, col, state.rel[k], b => { state.rel[k] = !state.rel[k]; b.classList.toggle('on', state.rel[k]); applyState(); })));
    f.append(g.root);

    g = group('Рамки сумісності');
    const det = el('details'); det.append(el('summary', null, 'Вибрати рамки'));
    const fr = el('div', 'row');
    const all = el('button', 'btn small', 'Усі'); all.type = 'button';
    const none = el('button', 'btn small', 'Жодної'); none.type = 'button';
    const chips = [];
    FRAMES.forEach(fm => { const c = chip(fm.label, fm.color, state.frames.has(fm.id), b => toggleSet(state.frames, fm.id, b)); chips.push([fm, c]); fr.append(c); });
    all.onclick = () => { chips.forEach(([fm, c]) => { state.frames.add(fm.id); c.classList.add('on'); }); applyState(); };
    none.onclick = () => { chips.forEach(([fm, c]) => { state.frames.delete(fm.id); c.classList.remove('on'); }); applyState(); };
    fr.prepend(all, none); det.append(fr); g.body.append(det); g.body.classList.remove('row');
    f.append(g.root);

    g = group('Вигляд');
    const zoom = el('div', 'range'); const zr = el('input'); zr.type = 'range'; zr.min = 60; zr.max = 140; zr.step = 10; zr.value = state.ppy;
    zr.oninput = () => {
      const centerYear = Y0 + (viewport.scrollTop + viewport.clientHeight / 2 - HEAD - TOPPAD) / state.ppy;
      state.ppy = +zr.value; build(); applyState();
      viewport.scrollTop = HEAD + TOPPAD + (centerYear - Y0) * state.ppy - viewport.clientHeight / 2;
    };
    zoom.append(el('span', null, 'Масштаб'), zr); g.body.append(zoom);
    g.body.append(chip('Ховати невідповідні', null, state.hide, b => { state.hide = !state.hide; b.classList.toggle('on', state.hide); applyState(); }));
    const reset = el('button', 'btn small', 'Скинути фільтри'); reset.type = 'button';
    reset.onclick = () => { const s = state.sel; state = freshState(); state.sel = s; buildFilters(); build(); applyState(); };
    g.body.append(reset);
    f.append(g.root);
  }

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
        collection = next; saveCollection(); applyState(); if (state.sel) renderPanel(state.sel);
      } catch (e) { alert('Не вдалося прочитати файл колекції.'); }
      ev.target.value = '';
    };
    r.readAsText(file);
  });

  // ---------- старт ----------
  $('#q').addEventListener('input', e => { state.q = e.target.value; applyState(); });
  const tf = $('#toggle-filters'), fl = $('#filters');
  tf.onclick = () => { fl.classList.toggle('closed'); tf.setAttribute('aria-expanded', !fl.classList.contains('closed')); };
  if (window.innerWidth < 800) { fl.classList.add('closed'); tf.setAttribute('aria-expanded', 'false'); }

  buildFilters(); build(); applyState();
  const h = location.hash.slice(1);
  if (byId[h]) select(h, true);
  window.addEventListener('hashchange', () => { const x = location.hash.slice(1); if (byId[x] && x !== state.sel) select(x, true); });
  if (!storageOk) console.warn('localStorage недоступний: колекція не зберігатиметься між сеансами.');
})();
