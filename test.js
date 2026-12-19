// Перевірка даних і розкладки: node test.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const Layout = require('./layout.js');

const src = fs.readFileSync(path.join(__dirname, 'data.js'), 'utf8');
const D = vm.runInNewContext(src + ';({CONSOLES,LANES,GROUPS,FRAMES,SUCC,ORIG,COMP,MAKERS,TYPES,IMAGES,MEDIA_NAMES})');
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

// ---- розкладка: повний набір + випадкові підмножини ----
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function check(vis, o, tag) {
  const L = Layout.layout(D, vis, o);
  const ids = Object.keys(L.pos);
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const p = L.pos[ids[i]], q = L.pos[ids[j]];
    if (p.x - p.w / 2 < q.x + q.w / 2 && q.x - q.w / 2 < p.x + p.w / 2 && p.y - p.h / 2 < q.y + q.h / 2 && q.y - q.h / 2 < p.y + p.h / 2)
      err('перекриття', tag, ids[i], ids[j]);
  }
  FRAMES.forEach(f => {
    const r = Layout.frameRect(f, L.pos, L.pads);
    if (!r) return;
    ids.forEach(id => {
      if (f.members.includes(id)) return;
      const p = L.pos[id];
      if (p.x - p.w / 2 < r.x + r.w && r.x < p.x + p.w / 2 && p.y - p.h / 2 < r.y + r.h && r.y < p.y + p.h / 2)
        err('чужа консоль у рамці', tag, f.id, id);
    });
  });
}

const all = new Set(CONSOLES.map(c => c.id));
const rnd = rng(42);
let runs = 0;
['desktop', 'mobile'].forEach(dim => ['compact', 'exact'].forEach(mode => [true, false].forEach(wide => [70, 100, 140].forEach(zoom => {
  const o = { mode, wide, zoom, dims: Layout.DIMS[dim] };
  const tag = `${dim}/${mode}/${wide ? 'wide' : 'narrow'}/${zoom}`;
  check(all, o, tag + '/all'); runs++;
  for (let k = 0; k < 60; k++) {
    const vis = new Set(CONSOLES.filter(() => rnd() < 0.3 + rnd() * 0.6).map(c => c.id));
    check(vis, o, tag + '/rnd' + k); runs++;
  }
  // фільтри за виробником: кожна група окремо та парами
  GROUPS.forEach(g => {
    check(new Set(CONSOLES.filter(c => LANES.find(l => l.id === c.lane).group === g.id).map(c => c.id)), o, tag + '/' + g.id); runs++;
  });
  check(new Set(CONSOLES.filter(c => c.type === 'hybrid').map(c => c.id)), o, tag + '/hybrid'); runs++;
}))));

console.log(bad ? `НЕВДАЧА: ${bad}` : 'OK', CONSOLES.length, 'консолей,', FRAMES.length, 'рамок,', runs, 'перевірок розкладки');
process.exit(bad ? 1 : 0);
