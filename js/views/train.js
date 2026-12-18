/* 训练：只跟踪三大项（深蹲 / 卧推 / 硬拉），点开看估算 1RM 曲线 */

import { h, icon, refresh, toast, openSheet, shortDate, todayISO } from '../ui.js';
import { S, addStrengthRecord } from '../state.js';
import { lineChart } from '../charts.js';

const LIFTS = [
  { id: 'e_squat', label: '深蹲', color: '#0E7A52' },
  { id: 'e_bench_bb', label: '卧推', color: '#1A5FD0' },
  { id: 'e_deadlift', label: '硬拉', color: '#B45F06' }
];

function e1rm(weight, reps) {
  return Number(weight) * (1 + Number(reps) / 30);
}

/* 每天只取该动作最高估算 1RM 的点 */
function liftHistory(exerciseId) {
  const byDate = new Map();
  for (const s of S.sets) {
    if (s.exerciseId !== exerciseId) continue;
    const w = Number(s.weight);
    const r = Number(s.reps);
    if (!(w > 0) || !(r > 0)) continue;
    const e = e1rm(w, r);
    const cur = byDate.get(s.date);
    if (!cur || e > cur.e1rm) byDate.set(s.date, { date: s.date, e1rm: e, weight: w, reps: r });
  }
  const pts = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
  return { pts, latest: pts[pts.length - 1] || null };
}

function topbar() {
  return h('div', { class: 'topbar' },
    h('div', { class: 'brand' },
      h('div', { class: 'brand-mark' }, '铁'),
      h('div', null,
        h('div', { class: 'brand-name' }, '训练'),
        h('div', { class: 'brand-sub' }, '三大项 · 深蹲 / 卧推 / 硬拉')
      )
    )
  );
}

function liftRow(lift) {
  const { latest } = liftHistory(lift.id);
  return h('div', {
    class: 'row', style: { cursor: 'pointer', padding: '16px' },
    onclick: () => openLiftSheet(lift)
  },
    h('div', { class: 'row-main' },
      h('div', { class: 'row-title', style: { fontSize: '16px', fontWeight: '700' } }, lift.label),
      h('div', { class: 'row-sub num' },
        latest
          ? `最近 ${latest.weight}kg × ${latest.reps} 次 · ${shortDate(latest.date)}`
          : '还没有记录'
      )
    ),
    h('div', { style: { textAlign: 'right' } },
      h('div', {
        class: 'num',
        style: {
          fontSize: '24px', fontWeight: '800', letterSpacing: '-.02em', lineHeight: '1.1',
          color: latest ? 'var(--txt)' : 'var(--txt-3)'
        }
      }, latest ? Math.round(latest.e1rm) : '—',
        latest ? h('span', { style: { fontSize: '11px', color: 'var(--txt-3)', fontWeight: '600', marginLeft: '2px' } }, 'kg') : null),
      h('div', { class: 'tiny', style: { marginTop: '2px' } }, latest ? '估算极限' : '点击记录')
    ),
    h('div', { class: 'chev' }, icon('chev', 18))
  );
}

function openLiftSheet(lift) {
  const s = openSheet({ title: lift.label + ' · 估算 1RM' });

  function draw() {
    s.body.innerHTML = '';
    const hist = liftHistory(lift.id);
    const latest = hist.latest;

    s.body.append(h('div', { class: 'hint', style: { marginBottom: '8px' } },
      latest
        ? `当前估算极限 ${Math.round(latest.e1rm)} kg · 最近 ${latest.weight}kg × ${latest.reps} 次（${latest.date}）`
        : '还没有记录，下面填第一次。'
    ));

    if (hist.pts.length) {
      const chartEl = h('div');
      s.body.append(chartEl);
      lineChart(chartEl, {
        data: hist.pts.map((p) => ({ date: p.date, x: shortDate(p.date), y: +p.e1rm.toFixed(1) })),
        height: 190,
        color: lift.color
      });
    } else {
      s.body.append(h('div', { class: 'empty', style: { padding: '22px 10px' } },
        h('h3', null, '还没有数据')));
    }

    const weight = h('input', {
      class: 'input', type: 'number', inputmode: 'decimal', step: '0.5', placeholder: 'kg',
      value: latest ? latest.weight : ''
    });
    const reps = h('input', {
      class: 'input', type: 'number', inputmode: 'numeric', step: '1', min: '1', placeholder: '次数',
      value: latest ? latest.reps : ''
    });
    const date = h('input', { class: 'input', type: 'date', value: todayISO() });

    s.body.append(h('div', { class: 'card', style: { background: 'var(--card-2)', marginTop: '12px' } },
      h('div', { class: 'card-head' }, h('div', { class: 'card-title' }, '记录一次')),
      h('div', { class: 'field-2' },
        h('div', { class: 'field', style: { marginBottom: '0' } }, h('label', null, '重量 kg'), weight),
        h('div', { class: 'field', style: { marginBottom: '0' } }, h('label', null, '次数'), reps)
      ),
      h('div', { class: 'field', style: { marginTop: '10px', marginBottom: '0' } }, h('label', null, '日期'), date),
      h('button', {
        class: 'btn', style: { marginTop: '12px' },
        onclick: async () => {
          const w = Number(weight.value);
          const r = Number(reps.value);
          if (!(w > 0) || !(r > 0)) { toast('先填重量和次数'); return; }
          try {
            await addStrengthRecord(lift.id, w, r, date.value || todayISO());
            toast('已记录 ' + lift.label + ' ' + w + 'kg × ' + r);
            refresh();
            draw();
            s.body.scrollTop = 0;
          } catch (err) {
            toast(err.message || '记录失败');
          }
        }
      }, '保存记录')
    ));
  }

  draw();
}

export async function render() {
  const root = h('div', { class: 'fade-up' });
  root.append(topbar());
  const card = h('div', { class: 'card flush' });
  for (const lift of LIFTS) card.append(liftRow(lift));
  root.append(card);
  root.append(h('div', { class: 'hint', style: { padding: '2px 4px 20px' } },
    '数字 = 按每组重量×次数估算的 1RM；点一行看变化曲线和记录。'));
  return root;
}
