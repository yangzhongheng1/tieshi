/* 趋势：体重 / 热量 / 蛋白 */

import { h, icon, fmt, shortDate, addDaysISO, todayISO, refresh } from '../ui.js';
import { lineChart, barChart } from '../charts.js';
import { S, allDays, totals } from '../state.js';
import { openWeightSheet } from '../sheets.js';

function movingAvg(pts, win = 7) {
  return pts.map((p) => {
    const from = addDaysISO(p.date, -(win - 1));
    const arr = pts.filter((x) => x.date >= from && x.date <= p.date);
    if (arr.length < Math.min(3, win)) return null;
    return arr.reduce((a, x) => a + x.y, 0) / arr.length;
  });
}

const REASON_TEXT = { manual: '手动调整', recompute: '按参数重算', adaptive: '自适应调整', import: '导入' };

function markerLegend() {
  return h('div', { class: 'legend' },
    h('span', null, h('i', { style: { width: '2px', height: '11px', background: 'var(--blue)' } }), '蓝竖线 = 目标调整')
  );
}

/* 最近 90 天的目标调整点；同一天多次只取最后一条 */
function planMarkers() {
  const today = todayISO();
  const from = addDaysISO(today, -89);
  const byDate = new Map();
  for (const p of S.planLog || []) {
    if (!p || !p.date || p.date < from || p.date > today) continue;
    if (!p.prev || !p.next) continue;
    byDate.set(p.date, p);
  }
  return [...byDate.values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((p) => ({
      date: p.date,
      tip: `${p.date} ${REASON_TEXT[p.reason] || '目标调整'} · 热量 ${p.prev.kcal}→${p.next.kcal} kcal · P ${p.prev.p}→${p.next.p} · F ${p.prev.f}→${p.next.f} · C ${p.prev.c}→${p.next.c}`
    }));
}

export async function render() {
  const root = h('div', { class: 'fade-up' });
  root.append(h('div', { class: 'topbar' },
    h('div', { class: 'brand' },
      h('div', { class: 'brand-mark' }, '铁'),
      h('div', null,
        h('div', { class: 'brand-name' }, '趋势'),
        h('div', { class: 'brand-sub' }, '看趋势，别看单日')
      )
    ),
    h('button', { class: 'chip', onclick: () => openWeightSheet(() => refresh()) }, icon('scale', 15), '记体重')
  ));

  const days = await allDays();
  const weighted = days.filter((d) => d.weight > 0).sort((a, b) => a.date.localeCompare(b.date));
  const markers = planMarkers();
  const pts = weighted.slice(-60).map((d) => ({ date: d.date, x: shortDate(d.date), y: d.weight }));
  const wMarks = pts.length ? markers.filter((m) => m.date >= pts[0].date && m.date <= pts[pts.length - 1].date) : [];

  /* ---- 体重 ---- */
  const wCard = h('div', { class: 'card' },
    h('div', { class: 'card-head' },
      h('div', { class: 'card-title' }, '体重'),
      h('div', { class: 'card-sub' }, '实线 = 每日 · 蓝线 = 7 日均值')
    )
  );
  if (weighted.length >= 1) {
    const avg = movingAvg(pts);
    const chart = h('div');
    wCard.append(chart);
    lineChart(chart, { data: pts, avg, height: 170, color: '#C8FF4D', avgColor: '#6AA8FF', markers: wMarks });
    if (wMarks.length) wCard.append(markerLegend());

    const first = pts[0], last = pts[pts.length - 1];
    const d7 = pts.length > 1 ? last.y - pts[Math.max(0, pts.length - 8)].y : 0;
    const d30 = pts.length > 1 ? last.y - pts[0].y : 0;
    const sign = (v) => (v > 0 ? '+' : '') + v.toFixed(1);
    wCard.append(h('div', { class: 'stat-grid', style: { marginTop: '10px' } },
      h('div', { class: 'stat' }, h('div', { class: 'k' }, '最新'), h('div', { class: 'v num' }, last.y.toFixed(1), h('span', { class: 'u' }, 'kg'))),
      h('div', { class: 'stat' }, h('div', { class: 'k' }, '近 7 次变化'),
        h('div', { class: 'v num ' + (d7 > 0 ? 'pos' : d7 < 0 ? 'neg' : '') }, sign(d7), h('span', { class: 'u' }, 'kg'))),
      h('div', { class: 'stat', style: { gridColumn: 'span 2' } },
        h('div', { class: 'k' }, '增肌目标每天盈余'),
        h('div', { class: 'v num' }, '+' + Math.round((S.targets.rate * 7700) / 7), h('span', { class: 'u' }, 'kcal / 天')),
        h('div', { class: 'd' }, `约 ${S.targets.rate} kg / 周 · 每周称 4–6 次就够估准`)
      )
    ));
  } else {
    wCard.append(h('div', { class: 'empty', style: { padding: '26px 10px' } },
      h('div', { class: 'empty-ico' }, '⚖️'),
      h('h3', null, '还没有体重记录'),
      h('p', null, '固定条件称重：同一台秤、同一时间、同样着装')
    ));
  }
  root.append(wCard);

  /* ---- 近 14 天热量 ---- */
  const dates = [];
  for (let i = 13; i >= 0; i--) dates.push(addDaysISO(todayISO(), -i));
  const byDate = new Map();
  for (const e of S.allEntries) {
    if (!byDate.has(e.date)) byDate.set(e.date, []);
    byDate.get(e.date).push(e);
  }
  const kcalBars = dates.map((d) => {
    const arr = byDate.get(d) || [];
    const t = totals(arr);
    return { x: shortDate(d), y: Math.round(t.kcal), date: d };
  });
  const filled = kcalBars.filter((b) => b.y > 0);
  const avgKcal = filled.length ? filled.reduce((a, b) => a + b.y, 0) / filled.length : 0;
  const kMarks = markers.filter((m) => m.date >= dates[0] && m.date <= dates[dates.length - 1]);

  const kCard = h('div', { class: 'card' },
    h('div', { class: 'card-head' },
      h('div', { class: 'card-title' }, '热量 · 近 14 天'),
      h('div', { class: 'card-sub' }, filled.length ? `平均 ${Math.round(avgKcal)} / 目标 ${S.targets.kcal}` : '还没有记录')
    )
  );
  const kChart = h('div');
  kCard.append(kChart);
  barChart(kChart, {
    bars: kcalBars, target: S.targets.kcal, height: 150,
    color: '#C8FF4D',
    markers: kMarks,
    colorOf: (d) => (d.y > S.targets.kcal * 1.08 ? '#FFB454' : d.y < S.targets.kcal * 0.85 ? '#6AA8FF' : '#7DE2A8')
  });
  if (kMarks.length) kCard.append(markerLegend());
  root.append(kCard);

  /* ---- 近 14 天蛋白 ---- */
  const pBars = dates.map((d) => {
    const arr = byDate.get(d) || [];
    const t = totals(arr);
    return { x: shortDate(d), y: Math.round(t.p), date: d };
  });
  const good = pBars.filter((b) => b.y >= S.targets.p).length;
  const pCard = h('div', { class: 'card' },
    h('div', { class: 'card-head' },
      h('div', { class: 'card-title' }, '蛋白质 · 近 14 天'),
      h('div', { class: 'card-sub' }, `达标 ${good} / 14 天`)
    )
  );
  const pChart = h('div');
  pCard.append(pChart);
  barChart(pChart, {
    bars: pBars, target: S.targets.p, height: 140,
    colorOf: (d) => (d.y >= S.targets.p ? '#6AA8FF' : 'rgba(106,168,255,.32)')
  });
  root.append(pCard);

  root.append(h('div', { class: 'hint', style: { padding: '4px 4px 20px' } },
    '提示：单日热量差 300 大卡很正常，看 7 日均值才有意义。体重同理。'
  ));

  return root;
}
