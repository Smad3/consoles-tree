/* Розкладка дерева: рахує координати колонок, рядків, вузлів, піддерев і «рейок» рамок.
   Використовується і сайтом (app.js), і перевіркою (test.js), тому не торкається DOM. */
(function (root) {
  'use strict';

  const MINGAP = 28;      // мінімальний вертикальний зазор між блоками однієї колонки
  const SEC_H = 14, ITEM_H = 18, SUB_PAD = 8; // висоти піддерева
  const CHIP_H = 14;

  const DIMS = {
    desktop: { NW: 152, NH: 52, LW: 184, GUT: 62, TOPPAD: 40, ROW: 78, PPY: 80, RBASE: 4, RSTEP: 5 },
    mobile:  { NW: 100, NH: 46, LW: 130, GUT: 38, TOPPAD: 34, ROW: 72, PPY: 66, RBASE: 3, RSTEP: 4 }
  };

  /* Дочірні елементи піддерева: варіації (variants) і аксесуари (ACC) */
  function children(D, c) {
    const out = [];
    (c.variants || []).forEach(v => out.push({ kind: 'v', name: v[0], year: v[1], note: v[2] }));
    ((D.ACC || {})[c.id] || []).forEach(v => out.push({ kind: 'a', name: v[0], year: v[1], note: v[2] }));
    return out;
  }
  function subHeight(kids) {
    if (!kids.length) return 0;
    const nv = kids.filter(k => k.kind === 'v').length, na = kids.length - nv;
    return SUB_PAD + (nv ? SEC_H + nv * ITEM_H : 0) + (na ? SEC_H + na * ITEM_H : 0);
  }
  const chipW = label => Math.round(24 + 6.6 * label.length);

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
      d, lanes, pos, marks, groups, years,
      rails: rails(D.FRAMES || [], pos, d),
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

  const api = { layout, rails, children, subHeight, chipW, DIMS, MINGAP, groupOfLane };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Layout = api;
})(typeof window !== 'undefined' ? window : this);
