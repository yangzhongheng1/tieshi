/* 极简 SVG 图表：折线 + 柱状。viewBox 宽度贴近 360，保证手机上字号可读。 */

let seq = 0;
const W = 360;

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

/* ---------- 目标调整标记（可选 markers） ---------- */
const MARK_COLOR = '#6AA8FF';

function dayNum(iso) {
  return Math.round(new Date(iso + 'T12:00:00').getTime() / 86400000);
}

function markerGroup(m, x, top, bottom) {
  const px = x.toFixed(1);
  return `<g class="mk" data-tip="${esc(m.tip || '')}" data-x="${((x / W) * 100).toFixed(2)}">`
    + `<line x1="${px}" y1="${top}" x2="${px}" y2="${bottom}" stroke="${MARK_COLOR}" stroke-width="1" opacity=".72"/>`
    + `<path d="M${(x - 4).toFixed(1)},${top - 8} L${(x + 4).toFixed(1)},${top - 8} L${px},${top - 1} Z" fill="${MARK_COLOR}"/>`
    + `<rect class="mk-hit" x="${(x - 6).toFixed(1)}" y="${top - 10}" width="12" height="${bottom - top + 10}" fill="transparent" pointer-events="all"/>`
    + '</g>';
}

/* 点击 / 长按标记显示提示（markers 可选，不影响旧调用） */
function bindMarkers(el) {
  const groups = el.querySelectorAll('.mk');
  if (!groups.length) return;
  el.style.position = 'relative';
  const tip = document.createElement('div');
  tip.className = 'chart-tip';
  el.appendChild(tip);
  let press = null, hide = null;
  const cancelPress = () => { if (press) { clearTimeout(press); press = null; } };
  const show = (g) => {
    tip.textContent = g.getAttribute('data-tip') || '';
    const pct = Math.max(0, Math.min(100, Number(g.getAttribute('data-x')) || 50));
    const host = el.getBoundingClientRect();
    const tw = tip.getBoundingClientRect().width;
    const left = Math.max(2, Math.min(host.width - tw - 2, (pct / 100) * host.width - tw / 2));
    tip.style.left = left + 'px';
    tip.classList.add('on');
    if (hide) clearTimeout(hide);
    hide = setTimeout(() => tip.classList.remove('on'), 4500);
  };
  groups.forEach((g) => {
    g.addEventListener('click', (ev) => { ev.stopPropagation(); show(g); });
    g.addEventListener('touchstart', () => {
      cancelPress();
      press = setTimeout(() => show(g), 450);
    }, { passive: true });
    g.addEventListener('touchend', cancelPress);
    g.addEventListener('touchmove', cancelPress);
    g.addEventListener('touchcancel', cancelPress);
  });
}

function niceMax(v) {
  if (!isFinite(v) || v <= 0) return 10;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  const steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  const m = steps.find((s) => n <= s) || 10;
  return m * p;
}

function axisFmt(v, range) {
  if (range < 6) return v.toFixed(1);
  return String(Math.round(v));
}

function niceTicks(min, max, count = 3) {
  const span = max - min;
  if (span <= 0) return [min];
  const rawStep = span / Math.max(1, count - 1);
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const n = rawStep / mag;
  const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
  const out = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) {
    out.push(Math.round(v * 1000) / 1000);
  }
  return out;
}

export function lineChart(el, o = {}) {
  const data = (o.data || []).filter((d) => isFinite(d.y));
  el.innerHTML = '';
  if (!data.length) { el.appendChild(emptyHint(o.emptyText || '还没有数据')); return; }

  const H = o.height || 160;
  const L = 30, R = 8, T = 12, B = 20;
  const iw = W - L - R, ih = H - T - B;

  const ys = data.map((d) => d.y);
  let min = Math.min(...ys), max = Math.max(...ys);
  if (o.target != null) { min = Math.min(min, o.target); max = Math.max(max, o.target); }
  if (max - min < 1e-6) { max += 1; min -= 1; }
  const range = max - min;
  const pad = range * 0.2;
  min -= pad; max += pad;

  const X = (i) => L + (data.length === 1 ? iw / 2 : (i / (data.length - 1)) * iw);
  const Y = (v) => T + ih - ((v - min) / (max - min)) * ih;

  const gid = 'g' + (++seq);
  const color = o.color || '#C8FF4D';
  const avgColor = o.avgColor || '#6AA8FF';

  let grid = '';
  const ticks = niceTicks(min, max, 3);
  for (const v of ticks) {
    const y = Y(v);
    grid += `<line class="grid" x1="${L}" y1="${y.toFixed(1)}" x2="${W - R}" y2="${y.toFixed(1)}"/>`;
    grid += `<text x="${L - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end">${axisFmt(v, max - min)}</text>`;
  }

  const path = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.i).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
  const raw = data.map((d, i) => ({ i, y: d.y }));

  let area = '';
  if (o.area !== false) {
    const d0 = `${path(raw)} L${X(data.length - 1).toFixed(1)},${T + ih} L${X(0).toFixed(1)},${T + ih} Z`;
    area = `<path d="${d0}" fill="url(#${gid})"/>`;
  }

  let avg = '';
  if (o.avg) {
    const ap = [];
    o.avg.forEach((v, i) => { if (v != null) ap.push({ i, y: v }); });
    if (ap.length > 1) avg = `<path d="${path(ap)}" fill="none" stroke="${avgColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  let dots = '';
  const step = Math.max(1, Math.ceil(data.length / 26));
  data.forEach((d, i) => {
    if (i % step !== 0 && i !== data.length - 1) return;
    dots += `<circle cx="${X(i).toFixed(1)}" cy="${Y(d.y).toFixed(1)}" r="2.4" fill="#0F1217" stroke="${color}" stroke-width="1.8"/>`;
  });

  let target = '';
  if (o.target != null) {
    target = `<line class="tline" x1="${L}" y1="${Y(o.target).toFixed(1)}" x2="${W - R}" y2="${Y(o.target).toFixed(1)}"/>`;
  }

  let markers = '';
  if (Array.isArray(o.markers) && o.markers.length && data.every((d) => d.date)) {
    const dn = data.map((d) => dayNum(d.date));
    for (const m of o.markers) {
      if (!m || !m.date) continue;
      const dm = dayNum(m.date);
      if (dm < dn[0] || dm > dn[dn.length - 1]) continue;
      let x;
      if (data.length === 1) x = X(0);
      else {
        let i = 0;
        while (i < data.length - 2 && dn[i + 1] < dm) i++;
        const span = dn[i + 1] - dn[i];
        const t = span > 0 ? (dm - dn[i]) / span : 0;
        x = X(i) + t * (X(i + 1) - X(i));
      }
      markers += markerGroup(m, x, T, T + ih);
    }
  }

  const xl = [];
  const idxs = data.length > 1 ? [0, Math.floor((data.length - 1) / 2), data.length - 1] : [0];
  const seen = new Set();
  idxs.forEach((i) => {
    if (seen.has(i)) return;
    seen.add(i);
    const anchor = i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle';
    xl.push(`<text x="${X(i).toFixed(1)}" y="${H - 5}" text-anchor="${anchor}">${esc(data[i].x || '')}</text>`);
  });

  el.innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${color}" stop-opacity=".18"/>
      <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
    </linearGradient></defs>
    ${grid}${area}${target}${avg}<path d="${path(raw)}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>${dots}${markers}${xl.join('')}
  </svg>`;
  bindMarkers(el);
}

export function barChart(el, o = {}) {
  const data = (o.bars || []).filter((d) => isFinite(d.y));
  el.innerHTML = '';
  if (!data.length) { el.appendChild(emptyHint(o.emptyText || '还没有数据')); return; }

  const H = o.height || 140;
  const L = 30, R = 8, T = 10, B = 20;
  const iw = W - L - R, ih = H - T - B;
  const max = niceMax(Math.max(...data.map((d) => d.y), o.target || 0) * 1.05);
  const Y = (v) => T + ih - (v / max) * ih;
  const bw = iw / data.length;

  let bars = '';
  data.forEach((d, i) => {
    const x = L + i * bw + bw * 0.2;
    const w = bw * 0.6;
    const y = Y(d.y);
    const col = o.colorOf ? o.colorOf(d, i) : (o.color || '#C8FF4D');
    bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(0, T + ih - y).toFixed(1)}" rx="${Math.min(3, w / 3).toFixed(1)}" fill="${col}"/>`;
  });

  let grid = '';
  for (let i = 0; i <= 2; i++) {
    const v = (max * i) / 2;
    const y = Y(v);
    grid += `<line class="grid" x1="${L}" y1="${y.toFixed(1)}" x2="${W - R}" y2="${y.toFixed(1)}"/>`;
    grid += `<text x="${L - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end">${Math.round(v)}</text>`;
  }

  let target = '';
  if (o.target != null) {
    target = `<line class="tline" x1="${L}" y1="${Y(o.target).toFixed(1)}" x2="${W - R}" y2="${Y(o.target).toFixed(1)}"/>`;
  }

  let markers = '';
  if (Array.isArray(o.markers) && o.markers.length) {
    const idxByDate = new Map();
    data.forEach((d, i) => { if (d.date) idxByDate.set(d.date, i); });
    for (const m of o.markers) {
      if (!m || !m.date) continue;
      const i = idxByDate.get(m.date);
      if (i == null) continue;
      const x = L + i * bw + bw / 2;
      markers += markerGroup(m, x, T, T + ih);
    }
  }

  let xl = '';
  const step = Math.ceil(data.length / 5);
  const shown = [];
  data.forEach((d, i) => {
    if (i % step !== 0) return;
    shown.push(i);
  });
  // 末尾标签只在离上一个足够远时才显示，避免重叠
  const last = data.length - 1;
  if (shown.length && last - shown[shown.length - 1] >= step * 0.7) shown.push(last);
  else if (shown.length) shown[shown.length - 1] = last;
  shown.forEach((i) => {
    xl += `<text x="${(L + i * bw + bw / 2).toFixed(1)}" y="${H - 5}" text-anchor="middle">${esc(data[i].x || '')}</text>`;
  });

  el.innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${grid}${bars}${target}${markers}${xl}</svg>`;
  bindMarkers(el);
}

function emptyHint(text) {
  const d = document.createElement('div');
  d.className = 'empty';
  d.style.padding = '26px 10px';
  d.innerHTML = `<div class="empty-ico">📉</div><h3>${text}</h3>`;
  return d;
}

export function ring(pct, o = {}) {
  const size = o.size || 208;
  const stroke = o.stroke || 15;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1.35, pct || 0));
  const dash = c * Math.min(1, p);
  const gid = 'r' + (++seq);
  const progress = p > 0.002
    ? `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="url(#${gid})" stroke-width="${stroke}"
      stroke-linecap="round" stroke-dasharray="${dash.toFixed(1)} ${c.toFixed(1)}"
      transform="rotate(-90 ${size / 2} ${size / 2})"
      style="transition:stroke-dasharray .6s cubic-bezier(.2,.8,.2,1)"/>`
    : '';
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#D9FF6E"/><stop offset="100%" stop-color="#8FE02A"/>
    </linearGradient></defs>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="${stroke}"/>
    ${progress}
  </svg>`;
}
