// Перевірка даних і розкладки: node test.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const Layout = require('./layout.js');

const src = fs.readFileSync(path.join(__dirname, 'data.js'), 'utf8');
const D = vm.runInNewContext(src + ';({CONSOLES,LANES,GROUPS,FRAMES,SUCC,ORIG,COMP,MAKERS,TYPES,IMAGES,MEDIA_NAMES,ACC,LOGOS,MARKET,VARDATA})');
const ICONS = vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'icons.js'), 'utf8') + ';ICONS');
const { CONSOLES, LANES, GROUPS, FRAMES, SUCC, ORIG, COMP, MAKERS } = D;

let bad = 0;
const err = (...a) => { bad++; if (bad < 40) console.log('ПОМИЛКА', ...a); };
const dn = c => c.year + (c.month - 1) / 12;

// ---- дані ----
const by = {};
CONSOLES.forEach(c => { if (by[c.id]) err('дубль id', c.id); by[c.id] = c; });
const laneIds = new Set(LANES.map(l => l.id));
const groupIds = new Set(GROUPS.map(g => g.id));
LANES.forEach(l => { if (!groupIds.has(l.group)) err('lane без групи', l.id); });
GROUPS.forEach(g => { if (!MAKERS[g.maker]) err('група без виробника', g.id); });
CONSOLES.forEach(c => {
  if (!laneIds.has(c.lane)) err('невідома колонка', c.id);
  ['name', 'company', 'desc', 'year', 'month', 'type', 'gen'].forEach(k => { if (c[k] === undefined) err('немає поля', k, c.id); });
  if (c.hybrid && c.type !== 'hybrid') err('hybrid без type=hybrid', c.id);
  (c.variants || []).forEach(v => { if (v.length !== 3) err('варіація має бути [назва, рік, примітка]', c.id, v); });
  if (c.type === 'accessory') {
    if (!c.works || !c.works.length) err('аксесуар без works', c.id);
    (c.works || []).forEach(w => { if (!by[w]) err('works: невідомий id', c.id, w); });
  } else if (c.works) err('works лише для аксесуарів', c.id);
  if (!D.TYPES[c.type]) err('невідомий тип', c.id, c.type);
});
Object.keys(D.MARKET).forEach(k => { const m = D.MARKET[k]; if (!by[k]) err('MARKET: невідомий id', k); if (!(m.loose > 0) || m.range[0] > m.range[1] || !/^\d{4}-\d\d-\d\d$/.test(m.date)) err('MARKET: некоректні дані', k); });
Object.keys(D.LOGOS).forEach(k => { if (!by[k]) err('LOGOS: невідомий id', k); });
Object.keys(D.ACC).forEach(k => {
  if (!by[k]) err('ACC: невідома консоль', k);
  D.ACC[k].forEach(v => { if (v.length !== 3) err('аксесуар має бути [назва, рік, примітка]', k, v); });
});
[...SUCC, ...ORIG, ...COMP].forEach(e => [e[0], e[1]].forEach(i => { if (!by[i]) err('невідомий id у зв’язку', i); }));
[...SUCC, ...ORIG].forEach(([a, b]) => { if (dn(by[a]) > dn(by[b])) err('порядок дат', a, b); });
CONSOLES.forEach(c => { if (c.icon && !ICONS[c.icon]) err('іконки немає в icons.js (node tools/build-icons.js)', c.id, c.icon); });
Object.values(MAKERS).forEach(m => { if (m.icon && !ICONS[m.icon]) err('іконки немає в icons.js', m.icon); });
const MEDIA = new Set(['cd', 'dvd', 'bluray', 'umd', 'minidisc', 'cart', 'gbcart', 'card']);
FRAMES.forEach(f => {
  if (!MEDIA.has(f.media)) err('невідомий носій', f.id, f.media);
  if (!D.MEDIA_NAMES[f.media]) err('немає назви носія в MEDIA_NAMES', f.media);
  f.members.forEach(m => { if (!by[m]) err('учасник рамки', f.id, m); });
  for (let i = 1; i < f.members.length; i++) if (dn(by[f.members[i]]) < dn(by[f.members[0]])) err('порядок у рамці', f.id);
});

// ---- докладні дані моделей ----
Object.keys(D.VARDATA).forEach(k => {
  const [cid, nm] = k.split('|'), c = D.CONSOLES.find(x => x.id === cid);
  if (!c) return err('VARDATA: невідома консоль', k);
  const known = (c.variants || []).map(v => v[0]).concat((D.ACC[cid] || []).map(a => a[0]));
  if (!known.includes(nm)) err('VARDATA: немає такої моделі/аксесуара', k);
  const v = D.VARDATA[k], m = v.market;
  if (!v.desc) err('VARDATA: немає опису', k);
  const own = (c.variants || []).map(x => x[0]);
  (v.fits || []).forEach(f => { if (!own.includes(f[0]) || !['yes', 'no', 'partial'].includes(f[1])) err('VARDATA: поганий fits', k, f[0]); });
  if (m && !(m.loose > 0 && m.range[0] <= m.range[1] && /^\d{4}-\d\d-\d\d$/.test(m.date) && /^https:/.test(m.src))) err('VARDATA: поганий market', k);
});

// ---- розкладка: повний набір + випадкові підмножини ----
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function check(vis, o, tag) {
  const L = Layout.layout(D, vis, o);
  const ids = Object.keys(L.pos);
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const p = L.pos[ids[i]], q = L.pos[ids[j]];
    const parts = r => [{ x0: r.x - r.w / 2, x1: r.x + r.w / 2, y0: r.y - r.h / 2, y1: r.y + r.h / 2 }].concat(r.ex > 0 ? [{ x0: r.bx0, x1: r.bx1, y0: r.y + r.h / 2, y1: r.y + r.h / 2 + r.ex }] : []);
    const ov = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
    if (parts(p).some(a => parts(q).some(b => ov(a, b)))) err('перекриття', tag, ids[i], ids[j]);
  }
  const blk = p => ({ x0: p.x - p.w / 2, x1: p.x + p.w / 2, y0: p.y - p.h / 2, y1: p.y + p.h / 2 });
  const hit = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
  const rects = ids.map(id => ({ id, r: blk(L.pos[id]) }));
  FRAMES.forEach(f => {
    const r = Layout.frameRect(f, L.pos, L.pads);
    if (!r) return;
    const fr = { x0: r.x, x1: r.x + r.w, y0: r.y, y1: r.y + r.h };
    rects.forEach(o => { if (!f.members.includes(o.id) && hit(fr, o.r)) err('чужа консоль у рамці', tag, f.id, o.id); });
  });
  Object.keys(L.kids).forEach(id => {
    const k = L.kids[id], p = L.pos[k.parent];
    if (!p || p.ex <= 0) { err('дитина без розкритого батька', tag, id); return; }
    if (k.x - k.w / 2 < p.bx0 - 0.01 || k.x + k.w / 2 > p.bx1 + 0.01 || k.y - k.h / 2 < p.y + p.h / 2 || k.y + k.h / 2 > p.y + p.h / 2 + p.ex) err('дитина виходить за блок батька', tag, id);
  });
  const R = L.rails;
  if (R.maxSlot > 2) err('більше 3 слотів рейок', tag, R.maxSlot);
  const laneBound = {}; L.lanes.forEach(l => { laneBound[l.id] = l.left; });
  FRAMES.forEach(f => {
    const ms = f.members.filter(m => L.pos[m]);
    const want = L.pos[f.members[0]] && ms.length >= 2;
    const sg = R.segs.filter(s => s.frame === f), ch = R.chips.filter(c => c.frame === f);
    if (!!want !== !!sg.length || !!want !== (ch.length === 1)) err('рамка/чип не збігаються з видимістю', tag, f.id);
  });
  R.segs.forEach((s, i) => {
    if (s.x < laneBound[s.lane] + 1) err('рейка виходить за колонку', tag, s.frame.id);
    const r = { x0: s.x - 2.5, x1: s.x + 2.5, y0: s.y1 - 4, y1: s.y2 + 4 };
    rects.forEach(o => { if (hit(r, o.r)) err('рейка перетинає консоль', tag, s.frame.id, o.id); });
    R.segs.forEach((t, j) => {
      if (j > i && t.lane === s.lane && t.slot === s.slot && t.y1 <= s.y2 + 6 && s.y1 <= t.y2 + 6) err('рейки в одному слоті накладаються', tag, s.frame.id, t.frame.id);
    });
  });
  R.chips.forEach(c => {
    const r = { x0: c.x, x1: c.x + c.w, y0: c.y, y1: c.y + c.h };
    rects.forEach(o => { if (hit(r, o.r)) err('чип перетинає консоль', tag, c.frame.id, o.id); });
  });
}

const all = new Set(CONSOLES.map(c => c.id));
const rnd = rng(42);
let runs = 0;
['desktop', 'mobile'].forEach(dim => ['compact', 'exact'].forEach(mode => [true, false].forEach(wide => [70, 100, 140].forEach(zoom => {
  const o = { mode, wide, zoom, dims: Layout.DIMS[dim], exp: new Set() };
  const tag = `${dim}/${mode}/${wide ? 'wide' : 'narrow'}/${zoom}`;
  check(all, o, tag + '/all'); runs++;
  check(all, Object.assign({}, o, { exp: all }), tag + '/all+exp'); runs++;
  for (let k = 0; k < 60; k++) {
    const vis = new Set(CONSOLES.filter(() => rnd() < 0.3 + rnd() * 0.6).map(c => c.id));
    check(vis, o, tag + '/rnd' + k); runs++;
    check(vis, Object.assign({}, o, { exp: new Set(CONSOLES.filter(() => rnd() < 0.15).map(c => c.id)) }), tag + '/rndexp' + k); runs++;
  }
  // фільтри за виробником: кожна група окремо та парами
  GROUPS.forEach(g => {
    check(new Set(CONSOLES.filter(c => LANES.find(l => l.id === c.lane).group === g.id).map(c => c.id)), o, tag + '/' + g.id); runs++;
  });
  check(new Set(CONSOLES.filter(c => c.type === 'hybrid').map(c => c.id)), o, tag + '/hybrid'); runs++;
}))));

console.log(bad ? `НЕВДАЧА: ${bad}` : 'OK', CONSOLES.length, 'консолей,', FRAMES.length, 'рамок,', runs, 'перевірок розкладки');
process.exit(bad ? 1 : 0);
