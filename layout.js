/* Розкладка дерева: рахує координати колонок, рядків, вузлів, піддерев і «рейок» рамок.
   Використовується і сайтом (app.js), і перевіркою (test.js), тому не торкається DOM. */
(function (root) {
  'use strict';

  const MINGAP = 40;      // мінімальний вертикальний зазор між блоками однієї колонки
  const KID_H = 28, KID_GAP = 4, SUB_PAD = 6, KID_INDENT = 14, KID2_H = 54, KID2_INDENT = 8, BAND_PAD = 8; // смуга піддерева (макет B): картки в рядок праворуч від вузла // 1 колонка (телефон) або 2 колонки (комп’ютер) // дочірні картки під консоллю
  const CHIP_H = 14, FRAME_LABEL = 16;

  const DIMS = {
    desktop: { NW: 152, NH: 52, LW: 184, GUT: 62, TOPPAD: 40, ROW: 78, PPY: 80, RBASE: 4, RSTEP: 5 },
    mobile:  { NW: 112, NH: 46, LW: 142, GUT: 38, TOPPAD: 34, ROW: 72, PPY: 66, RBASE: 3, RSTEP: 4 }
  };

  /* Дочірні елементи: варіації (variants) і аксесуари (ACC). Кожен — окрема картка з власним id. */
  function children(D, c) {
    const out = [];
    // «клас» консолі: у вузлі лише назва, а всередині всі моделі, разом із оригінальною
    if ((c.variants || []).length && !c.variants.some(v => String(v[1]) === String(c.year))) out.push({ id: c.id + '~v0', parent: c.id, kind: 'v', name: c.short || c.name, year: String(c.year), note: 'оригінальна модель' });
    (c.variants || []).forEach((v, i) => out.push({ id: c.id + '~v' + (i + 1), parent: c.id, kind: 'v', name: v[0], year: v[1], note: v[2] }));
    ((D.ACC || {})[c.id] || []).forEach((v, i) => out.push({ id: c.id + '~a' + i, parent: c.id, kind: 'a', name: v[0], year: v[1], note: v[2] }));
    return out;
  }
    /* Макет C: рамка під вузлом із часовою віссю. Ліворуч роки, далі колонка «Варіації» і колонка «Аксесуари».
     Картка кожного елемента стоїть у рядку свого року; якщо за рік кілька карток — вони стають одна під одною. */
  const YEAR_W = 34, HDR_H = 14;
  const cardW = d => (d && d.NW >= 140 ? 132 : 120);
  const rowH = d => (d && d.NW >= 140 ? 46 : 46);
  function bandSize(kids, d, nodeW) {
    if (!kids.length) return { w: 0, h: 0, cells: [], years: [], cols: 0 };
    const cw = cardW(d), rh = rowH(d), hasV = kids.some(k => k.kind === 'v'), hasA = kids.some(k => k.kind === 'a');
    const colsN = (hasV ? 1 : 0) + (hasA ? 1 : 0), colX = {};
    colX.v = BAND_PAD + YEAR_W + cw / 2; colX.a = BAND_PAD + YEAR_W + (hasV ? cw + KID_GAP : 0) + cw / 2;
    const years = Array.from(new Set(kids.map(k => +k.year))).sort((x, y) => x - y);
    let y = SUB_PAD + HDR_H + KID_GAP;
    const cnt = {}, cells = new Array(kids.length), yrs = [];
    years.forEach(yr => {
      let nv = 0, na = 0;
      kids.forEach((k, i) => {
        if (+k.year !== yr) return;
        const idx = k.kind === 'v' ? nv++ : na++;
        cells[i] = { x: colX[k.kind], y: y + idx * (rh + KID_GAP) + rh / 2, row: yrs.length, col: k.kind === 'v' ? 0 : 1 };
      });
      const h = Math.max(nv, na) * (rh + KID_GAP);
      yrs.push({ year: yr, y: y, h: h - KID_GAP }); y += h;
    });
    return { w: Math.max(nodeW, 2 * BAND_PAD + YEAR_W + colsN * cw + (colsN - 1) * KID_GAP), h: y + BAND_PAD - KID_GAP, cells, years: yrs, cols: colsN, colX, hasV, hasA };
  }
  function subHeight(kids, d, nodeW) { return bandSize(kids, d, nodeW || 0).h; }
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
    const lanes = D.LANES.filter(l => laneSet.has(l.id)).map((l, i) => Object.assign({}, l, { idx: i, extra: 0 }));
    const laneBy = {};
    lanes.forEach(l => { laneBy[l.id] = l; });
    // розгорнуте піддерево розтягує колонку праворуч, щоб рамка не заходила на сусідні консолі
    vis.forEach(c => {
      if (!(o.exp && o.exp.has(c.id))) return;
      let span = [laneBy[c.lane]];
      if (o.wide && c.hybrid) { const gl = lanes.filter(l => l.group === groupOfLane(D, c.lane)); if (gl.length > 1) span = gl; }
      const need = (d.LW - d.NW) / 2 + bandSize(children(D, c), d, d.NW).w + 10, have = span.length * d.LW + span.reduce((t, l) => t + l.extra, 0);
      if (need > have) span[span.length - 1].extra += need - have;
    });
    let acc = d.GUT;
    lanes.forEach(l => { l.left = acc; l.w = d.LW + l.extra; l.x = l.left + d.LW / 2; acc += l.w; });
    const lanesEnd = acc;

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

    const ex = {};
    vis.forEach(c => { ex[c.id] = o.exp && o.exp.has(c.id) ? subHeight(children(D, c), d, geo[c.id].w) : 0; });

    // рядки. Компактний режим: один рядок на рік, а якщо в одній колонці за рік
    // вийшло кілька консолей — додаткові під-рядки. Точний режим: за датою, із мінімальним зазором.
    const yOf = {};
    const markY = {};
    const markGap = {};
    if (o.mode === 'exact') {
      const sorted = vis.slice().sort((a, b) => dn(a) - dn(b));
      const placed = [];
      let cum = 0; // смуги піддерев широкі, тому все, що нижче за розгорнуту консоль, зсувається на її висоту
      sorted.forEach(c => {
        let y = d.TOPPAD + (dn(c) - years[0]) * d.PPY + cum;
        placed.forEach(p => {
          const gp = geo[p.id], gc = geo[c.id];
          if (Math.abs(gp.x - gc.x) < (gp.w + gc.w) / 2) y = Math.max(y, yOf[p.id] + d.NH + ex[p.id] + MINGAP);
          else if (ex[p.id] || ex[c.id]) { // широка смуга піддерева теж не має зачіпати сусідів
            const xr = q => { const g = geo[q.id], l = g.x - g.w / 2; return [l, l + (ex[q.id] ? bandSize(children(D, q), d, g.w).w : g.w)]; };
            const a = xr(p), b = xr(c);
            if (a[0] < b[1] && b[0] < a[1]) y = Math.max(y, yOf[p.id] + d.NH + ex[p.id] + MINGAP);
          }
        });
        yOf[c.id] = y; placed.push(c); cum += ex[c.id];
      });
    } else {
      let cur = d.TOPPAD;
      years.forEach((yr, k) => {
        const group = vis.filter(c => c.year === yr).sort((a, b) => a.month - b.month);
        const next = {}, rowOf = {}, subEx = [];
        const bandAt = [];
        group.forEach(c => {
          let idx = Math.max.apply(null, spanLanes[c.id].map(l => next[l] || 0)), cover = null;
          if (ex[c.id]) {
            // смуга піддерева широка: дві смуги в одному рядку не мають перекриватися
            const left = geo[c.id].x - geo[c.id].w / 2, right = left + bandSize(children(D, c), d, geo[c.id].w).w;
            cover = lanes.filter(l => l.x + d.NW / 2 > left && l.x - d.NW / 2 < right).map(l => l.id);
            while (bandAt[idx] && cover.some(l => bandAt[idx].has(l))) idx++;
            bandAt[idx] = bandAt[idx] || new Set(); cover.forEach(l => bandAt[idx].add(l));
          }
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
    let bandW = 0;
    let maxB = d.TOPPAD + d.NH / 2;
    vis.forEach(c => {
      const bs = ex[c.id] ? bandSize(children(D, c), d, geo[c.id].w) : null, left = geo[c.id].x - geo[c.id].w / 2;
      pos[c.id] = { x: geo[c.id].x, y: yOf[c.id], w: geo[c.id].w, h: d.NH, ex: ex[c.id], lane: spanLanes[c.id][0], bx0: left, bx1: left + (bs ? bs.w : geo[c.id].w) };
      if (bs) bandW = Math.max(bandW, left + bs.w);
      maxB = Math.max(maxB, yOf[c.id] + d.NH / 2 + ex[c.id]);
    });

    // дочірні картки розкритих консолей
    const kids = {};
    vis.forEach(c => {
      if (!ex[c.id]) return;
      const p = pos[c.id], list = children(D, c), bs = bandSize(list, d, p.w), cw = cardW(d), rh = rowH(d), left = p.x - p.w / 2, top = p.y + p.h / 2;
      list.forEach((k, i) => {
        const cell = bs.cells[i];
        kids[k.id] = { x: left + cell.x, y: top + cell.y, w: cw, h: rh, parent: c.id, kind: k.kind, row: cell.row, col: cell.col };
      });
      p.band = { left, top, w: bs.w, h: bs.h, yearX: left + BAND_PAD + YEAR_W - 6, hdrY: top + SUB_PAD + HDR_H / 2, years: bs.years.map(y => ({ year: y.year, y0: top + y.y, y1: top + y.y + y.h })), colX: { v: bs.hasV ? left + bs.colX.v : null, a: bs.hasA ? left + bs.colX.a : null } };
    });

    // позначки шкали років
    const marks = [];
    if (years.length) {
      if (o.mode === 'exact') {
        const last = Math.ceil(Math.max.apply(null, vis.map(dn)));
        for (let y = years[0]; y <= last; y++) marks.push({ year: y, y: d.TOPPAD + (y - years[0]) * d.PPY + vis.reduce((t, c) => t + (dn(c) < y ? ex[c.id] : 0), 0), gap: 0 });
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
      groups.push({ group: g, lanes: ls, multi: total > 1, x0: ls[0].left, w: ls.reduce((t, l) => t + l.w, 0) });
    });

    return {
      d, lanes, pos, kids, marks, groups, years,
      rails: rails(D.FRAMES || [], pos, d),
      pads: framePads(D.FRAMES || []),
      W: Math.max(lanesEnd + 16, bandW + 16),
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

  const api = { layout, rails, frameRect, framePads, children, subHeight, bandSize, cardW, rowH, chipW, DIMS, MINGAP, FRAME_LABEL, groupOfLane };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Layout = api;
})(typeof window !== 'undefined' ? window : this);
