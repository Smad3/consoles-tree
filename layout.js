/* Розкладка дерева: рахує координати колонок, рядків, вузлів, піддерев і «рейок» рамок.
   Використовується і сайтом (app.js), і перевіркою (test.js), тому не торкається DOM. */
(function (root) {
  'use strict';

  const MINGAP = 40;      // мінімальний вертикальний зазор між блоками однієї колонки
  const KID_H = 28, KID_GAP = 4, SUB_PAD = 6, KID_INDENT = 14; // дочірні картки під консоллю
  const CHIP_H = 14, FRAME_LABEL = 16;

  const DIMS = {
    desktop: { NW: 152, NH: 52, LW: 184, GUT: 62, TOPPAD: 40, ROW: 78, PPY: 80, RBASE: 4, RSTEP: 5 },
    mobile:  { NW: 112, NH: 46, LW: 142, GUT: 38, TOPPAD: 34, ROW: 72, PPY: 66, RBASE: 3, RSTEP: 4 }
  };

  /* Дочірні елементи: варіації (variants) і аксесуари (ACC). Кожен — окрема картка з власним id. */
  function children(D, c) {
    const out = [];
    (c.variants || []).forEach((v, i) => out.push({ id: c.id + '~v' + i, parent: c.id, kind: 'v', name: v[0], year: v[1], note: v[2] }));
    ((D.ACC || {})[c.id] || []).forEach((v, i) => out.push({ id: c.id + '~a' + i, parent: c.id, kind: 'a', name: v[0], year: v[1], note: v[2] }));
    return out;
  }
  function subHeight(kids) { return kids.length ? SUB_PAD + kids.length * (KID_H + KID_GAP) : 0; }
  const chipW = label => Math.round(24 + 6.6 * label.length);

  /* Відступи рамок за рівнями. Рамка, що повністю містить іншу, завжди більша за неї;
     рамки, які ділять консоль, мають різні відступи, тож їхні краї не зливаються. */
  function framePads(frames) {
    const sets = frames.map(f => new Set(f.members));
    const sub = (a, b) => a.size < b.size && Array.from(a).every(x => b.has(x));
    const share = (a, b) => Array.from(a).some(x => b.has(x));
    const h = {};
    const height = i => {
      if (h[i] !== undefined) return h[i];
      let m = -1;
      frames.forEach((g, j) => { if (j !== i && sub(sets[j], sets[i])) m = Math.max(m, height(j)); });
      return (h[i] = m + 1);
    };
    frames.forEach((g, i) => height(i));
    const level = {};
    frames.map((g, i) => i).sort((a, b) => h[a] - h[b]).forEach(i => {
      let lv = 0;
      frames.forEach((g, j) => { if (level[j] !== undefined && sub(sets[j], sets[i])) lv = Math.max(lv, level[j] + 1); });
      let moved = true;
      while (moved) {
        moved = false;
        frames.forEach((g, j) => { if (j !== i && level[j] === lv && share(sets[i], sets[j])) { lv++; moved = true; } });
      }
      level[i] = lv;
    });
    const pads = {};
    frames.forEach((f, i) => { pads[f.id] = 5 + 4 * level[i]; });
    return pads;
  }

  function groupOfLane(D, laneId) {
    const l = D.LANES.find(x => x.id === laneId);
    return l && l.group;
  }

  /* D — дані (CONSOLES, LANES, GROUPS), visIds — множина видимих id,
     o: { mode: 'compact' | 'exact', wide: bool, dims, zoom (відсотки, 100 = базовий) } */
  function layout(D, visIds, o) {
    const z = (o.zoom || 100) / 100;
    const d = Object.assign({}, o.dims);
    d.ROW = Math.max(d.NH + MINGAP, Math.round(d.ROW * z));
    d.PPY = Math.max(40, Math.round(d.PPY * z));

    const vis = D.CONSOLES.filter(c => visIds.has(c.id));
    const laneSet = new Set(vis.map(c => c.lane));
    if (o.wide) {
      vis.forEach(c => {
        if (!c.hybrid) return;
        const g = groupOfLane(D, c.lane);
        D.LANES.forEach(l => { if (l.group === g) laneSet.add(l.id); });
      });
    }
    const lanes = D.LANES.filter(l => laneSet.has(l.id))
      .map((l, i) => Object.assign({}, l, { idx: i, x: d.GUT + i * d.LW + d.LW / 2 }));
    const laneBy = {};
    lanes.forEach(l => { laneBy[l.id] = l; });

    const ex = {};
    vis.forEach(c => { ex[c.id] = o.exp && o.exp.has(c.id) ? subHeight(children(D, c)) : 0; });

    const years = Array.from(new Set(vis.map(c => c.year))).sort((a, b) => a - b);
    const dn = c => c.year + (c.month - 1) / 12;

    // x і ширина кожного вузла (гібрид у широкому режимі займає всі колонки групи)
    const geo = {};
    const spanLanes = {};
    vis.forEach(c => {
      let x, w = d.NW, ls = [laneBy[c.lane]];
      if (o.wide && c.hybrid) {
        const g = groupOfLane(D, c.lane);
        const gl = lanes.filter(l => l.group === g);
        if (gl.length > 1) {
          const a = gl[0].x, b = gl[gl.length - 1].x;
          x = (a + b) / 2; w = (b - a) + d.NW; ls = gl;
        }
      }
      if (x === undefined) x = laneBy[c.lane].x;
      geo[c.id] = { x, w };
      spanLanes[c.id] = ls.map(l => l.id);
    });

    // рядки. Компактний режим: один рядок на рік, а якщо в одній колонці за рік
    // вийшло кілька консолей — додаткові під-рядки. Точний режим: за датою, із мінімальним зазором.
    const yOf = {};
    const markY = {};
    const markGap = {};
    if (o.mode === 'exact') {
      const sorted = vis.slice().sort((a, b) => dn(a) - dn(b));
      const placed = [];
      sorted.forEach(c => {
        let y = d.TOPPAD + (dn(c) - years[0]) * d.PPY;
        placed.forEach(p => {
          const gp = geo[p.id], gc = geo[c.id];
          if (Math.abs(gp.x - gc.x) < (gp.w + gc.w) / 2) y = Math.max(y, yOf[p.id] + d.NH + ex[p.id] + MINGAP);
        });
        yOf[c.id] = y; placed.push(c);
      });
    } else {
      let cur = d.TOPPAD;
      years.forEach((yr, k) => {
        const group = vis.filter(c => c.year === yr).sort((a, b) => a.month - b.month);
        const next = {}, rowOf = {}, subEx = [];
        group.forEach(c => {
          const idx = Math.max.apply(null, spanLanes[c.id].map(l => next[l] || 0));
          spanLanes[c.id].forEach(l => { next[l] = idx + 1; });
          rowOf[c.id] = idx; subEx[idx] = Math.max(subEx[idx] || 0, ex[c.id]);
        });
        const off = [0];
        subEx.forEach((e, i) => { off[i + 1] = off[i] + d.ROW + e; });
        group.forEach(c => { yOf[c.id] = cur + off[rowOf[c.id]]; });
        markY[yr] = cur;
        markGap[yr] = k ? yr - years[k - 1] - 1 : 0;
        cur += off[subEx.length];
      });
    }

    const pos = {};
    let maxB = d.TOPPAD + d.NH / 2;
    vis.forEach(c => {
      pos[c.id] = { x: geo[c.id].x, y: yOf[c.id], w: geo[c.id].w, h: d.NH, ex: ex[c.id], lane: spanLanes[c.id][0] };
      maxB = Math.max(maxB, yOf[c.id] + d.NH / 2 + ex[c.id]);
    });

    // дочірні картки розкритих консолей
    const kids = {};
    vis.forEach(c => {
      if (!ex[c.id]) return;
      const p = pos[c.id], list = children(D, c);
      list.forEach((k, i) => {
        kids[k.id] = { x: p.x - p.w / 2 + KID_INDENT + (p.w - KID_INDENT) / 2, y: p.y + p.h / 2 + SUB_PAD + i * (KID_H + KID_GAP) + KID_H / 2, w: p.w - KID_INDENT, h: KID_H, parent: c.id, kind: k.kind };
      });
    });

    // позначки шкали років
    const marks = [];
    if (years.length) {
      if (o.mode === 'exact') {
        const last = Math.ceil(Math.max.apply(null, vis.map(dn)));
        for (let y = years[0]; y <= last; y++) marks.push({ year: y, y: d.TOPPAD + (y - years[0]) * d.PPY, gap: 0 });
      } else {
        years.forEach(y => marks.push({ year: y, y: markY[y], gap: markGap[y] }));
      }
    }

    // заголовки груп
    const groups = [];
    D.GROUPS.forEach(g => {
      const ls = lanes.filter(l => l.group === g.id);
      if (!ls.length) return;
      const total = D.LANES.filter(l => l.group === g.id).length;
      groups.push({ group: g, lanes: ls, multi: total > 1, x0: ls[0].x - d.LW / 2, w: ls.length * d.LW });
    });

    return {
      d, lanes, pos, kids, marks, groups, years,
      rails: rails(D.FRAMES || [], pos, d),
      pads: framePads(D.FRAMES || []),
      W: d.GUT + lanes.length * d.LW + 16,
      H: maxB + 40
    };
  }

  /* Рамки сумісності як «рейки»: кольорова лінія зліва від колонки з крапками на учасниках
     і позначка (чип) над «джерелом». Рейки різних рамок у одній колонці стоять у різних слотах,
     тож не перетинаються й не накладаються. Рамка показується, якщо видно джерело (members[0])
     і хоча б один інший учасник. */
  function rails(frames, pos, d) {
    const laneLeft = {};
    Object.keys(pos).forEach(id => {
      const p = pos[id], l = p.x - p.w / 2;
      if (laneLeft[p.lane] === undefined || l < laneLeft[p.lane]) laneLeft[p.lane] = l;
    });
    const segs = [], chips = [];
    frames.forEach(f => {
      const src = pos[f.members[0]];
      const ms = f.members.filter(m => pos[m]);
      if (!src || ms.length < 2) return;
      const byLane = {};
      ms.forEach(m => { (byLane[pos[m].lane] = byLane[pos[m].lane] || []).push(m); });
      Object.keys(byLane).forEach(l => {
        const ys = byLane[l].map(m => pos[m].y);
        segs.push({ frame: f, lane: l, y1: Math.min.apply(null, ys), y2: Math.max.apply(null, ys),
          dots: byLane[l].map(m => ({ id: m, y: pos[m].y, src: m === f.members[0] })) });
      });
      chips.push({ frame: f, id: f.members[0], x: src.x - src.w / 2, y: src.y - src.h / 2 - CHIP_H - 2, w: Math.min(chipW(f.label), src.w), h: CHIP_H });
    });
    const byLane = {};
    segs.forEach(sg => { (byLane[sg.lane] = byLane[sg.lane] || []).push(sg); });
    let maxSlot = 0;
    Object.keys(byLane).forEach(l => {
      const ends = [];
      byLane[l].sort((a, b) => a.y1 - b.y1 || (b.y2 - b.y1) - (a.y2 - a.y1)).forEach(sg => {
        let k = 0;
        while (ends[k] !== undefined && ends[k] >= sg.y1 - 8) k++;
        ends[k] = sg.y2; sg.slot = k; maxSlot = Math.max(maxSlot, k);
        sg.x = laneLeft[l] - d.RBASE - k * d.RSTEP;
      });
    });
    return { segs, chips, maxSlot };
  }

  /* Прямокутник рамки для видимих учасників (дочірні картки найнижчого учасника можуть виходити за нижній край).
     Рамка показується, якщо видно «джерело» (members[0]) і хоча б один інший учасник. */
  function frameRect(f, pos, pads) {
    if (!pos[f.members[0]]) return null;
    const ms = f.members.filter(m => pos[m]);
    if (ms.length < 2) return null;
    const rs = ms.map(m => pos[m]);
    const pad = (pads && pads[f.id]) || 8;
    const minX = Math.min.apply(null, rs.map(p => p.x - p.w / 2));
    const maxX = Math.max.apply(null, rs.map(p => p.x + p.w / 2));
    const minY = Math.min.apply(null, rs.map(p => p.y - p.h / 2));
    const maxY = Math.max.apply(null, rs.map(p => p.y + p.h / 2));
    const y = minY - pad - FRAME_LABEL;
    return { x: minX - pad, y, w: maxX - minX + 2 * pad, h: maxY + pad - y };
  }

  const api = { layout, rails, frameRect, framePads, children, subHeight, chipW, DIMS, MINGAP, FRAME_LABEL, groupOfLane };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Layout = api;
})(typeof window !== 'undefined' ? window : this);
