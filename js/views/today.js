/* 今日：热量环 / 宏量 / 餐次流水 */

import { h, fmt, humanDate, weekday, addDaysISO, todayISO, icon, refresh, shortDate } from '../ui.js';
import { ring } from '../charts.js';
import { S, MEALS, totals, remaining, gotoDate, daysSinceExport, needsBackup, allDays } from '../state.js';
import { openFoodPicker, openWeightSheet } from '../sheets.js';

function topbar() {
  const isToday = S.date === todayISO();
  const prev = h('button', { 'aria-label': '前一天', onclick: () => nav(-1) }, icon('left', 18));
  const next = h('button', { 'aria-label': '后一天', onclick: () => nav(1) }, icon('right', 18));
  const label = h('div', {
    class: 'label' + (isToday ? ' is-today' : ''),
    onclick: () => { if (!isToday) gotoDate(todayISO()).then(refresh); }
  }, isToday ? '今天' : humanDate(S.date));
  if (S.date > todayISO()) next.style.opacity = '.3';
  return h('div', { class: 'topbar' },
    h('div', { class: 'brand' },
      h('div', { class: 'brand-mark' }, '铁'),
      h('div', null,
        h('div', { class: 'brand-name' }, '铁食'),
        h('div', { class: 'brand-sub' }, weekday(S.date) + ' · ' + (isToday ? (new Date().getMonth() + 1) + '月' + new Date().getDate() + '日' : humanDate(S.date)))
      )
    ),
    h('div', { class: 'date-nav' }, prev, label, next)
  );
}

function nav(dir) {
  const d = addDaysISO(S.date, dir);
  if (d > todayISO()) return;
  gotoDate(d).then(refresh);
}

function backupBanner() {
  if (!needsBackup()) return null;
  return h('div', { class: 'banner' },
    h('span', null, '数据还没备份，浏览器清缓存会丢'),
    h('button', { onclick: () => { location.hash = '#/me'; } }, '去导出')
  );
}

function hero() {
  const r = remaining();
  const over = r.kcal < 0;
  const pct = r.pct || 0;

  const macro = (label, val, target, cls) => {
    const p = target > 0 ? Math.min(1, val / target) : 0;
    const left = target - val;
    const foot = Math.abs(left) < 2
      ? '正好'
      : left > 0
        ? '还差 ' + Math.abs(Math.round(left)) + 'g'
        : (cls === 'p' ? '已达标 +' + Math.abs(Math.round(left)) + 'g' : '超了 ' + Math.abs(Math.round(left)) + 'g');
    return h('div', { class: 'macro' },
      h('div', { class: 'macro-head' },
        h('div', { class: 'macro-name' }, label),
        h('div', { class: 'macro-val num' }, fmt(val), h('span', null, 'g'))
      ),
      h('div', { class: 'bar ' + cls }, h('i', { style: { width: (p * 100).toFixed(1) + '%' } })),
      h('div', { class: 'macro-foot num' }, foot)
    );
  };

  return h('div', { class: 'hero' },
    h('div', { class: 'hero-top' },
      h('div', { class: 'tiny' }, '今日摄入'),
      h('div', { class: 'plan-badge' }, '目标 ' + S.targets.kcal)
    ),
    h('div', { class: 'hero-ring' },
      h('div', { html: ring(pct) }),
      h('div', { class: 'ring-center' },
        h('div', { class: 'ring-kcal num' }, Math.round(r.t.kcal), h('small', null, 'kcal')),
        h('div', { class: 'ring-sub' },
          over ? h('span', null, '已超出 ') : '还可以吃 ',
          h('b', { class: over ? 'over' : '' }, Math.abs(Math.round(r.kcal))),
          ' kcal'
        )
      )
    ),
    h('div', { class: 'macros' },
      macro('蛋白', r.t.p, S.targets.p, 'p'),
      macro('脂肪', r.t.f, S.targets.f, 'f'),
      macro('碳水', r.t.c, S.targets.c, 'c')
    )
  );
}

function quickRow() {
  const w = S.day.weight;
  const todaySession = S.sessions.find((s) => s.date === S.date);
  const trainSub = todaySession
    ? (todaySession.split === '力量' ? '已记录' : (todaySession.duration || 0) + ' 分钟')
    : '还没练';
  return h('div', { class: 'stat-grid', style: { marginTop: '12px' } },
    h('div', { class: 'stat', onclick: () => openWeightSheet(() => refresh()), style: { cursor: 'pointer' } },
      h('div', { class: 'k' }, '体重' + (w ? ' · ' + (S.day.weighCond || '') : '')),
      h('div', { class: 'v num' }, w ? w.toFixed(1) : '—', h('span', { class: 'u' }, 'kg')),
      h('div', { class: 'd' }, w ? '点击修改' : '点击记录')
    ),
    h('div', { class: 'stat', style: { cursor: 'pointer' }, onclick: () => { location.hash = '#/train'; } },
      h('div', { class: 'k' }, '今日训练'),
      h('div', { class: 'v' }, todaySession ? todaySession.split : '—'),
      h('div', { class: 'd' }, trainSub)
    )
  );
}

function mealCard(meal) {
  const list = S.entries.filter((e) => e.meal === meal);
  const t = totals(list);
  const head = h('div', { class: 'meal-head' },
    h('div', null,
      h('div', { class: 'meal-title' }, meal),
      h('div', { class: 'meal-kcal num' }, Math.round(t.kcal) + ' kcal' + (list.length ? ` · 蛋白 ${Math.round(t.p)}g` : ''))
    ),
    h('button', { class: 'meal-add', 'aria-label': '添加', onclick: () => openFoodPicker({ meal, onSaved: refresh }) }, icon('plus', 17))
  );
  const card = h('div', { class: 'meal' }, head);
  if (list.length) {
    const body = h('div', { class: 'meal-list' });
    for (const e of list) {
      body.append(h('div', {
        class: 'entry',
        onclick: () => openFoodPicker({ meal, entry: e, onSaved: refresh })
      },
        h('div', { class: 'entry-main' },
          h('div', { class: 'entry-name' }, e.name),
          h('div', { class: 'entry-meta num' },
            e.grams + ' g · 蛋 ', h('em', null, fmt((e.p * e.grams) / 100, 1)),
            ' 脂 ', h('em', null, fmt((e.f * e.grams) / 100, 1)),
            ' 碳 ', h('em', null, fmt((e.c * e.grams) / 100, 1))
          )
        ),
        h('div', { class: 'entry-kcal num' }, Math.round((e.kcal * e.grams) / 100))
      ));
    }
    card.append(body);
  }
  return card;
}

/* ---------- 本周复盘（最近 7 天，始终相对今天） ---------- */
function kcalVerdict(diff) {
  if (Math.abs(diff) <= 150) return '热量基本达标';
  if (diff > 150) return '热量偏高';
  if (diff < -300) return '热量偏低';
  return '热量略低';
}

function proteinVerdict(hitDays) {
  if (hitDays >= 5) return '蛋白达标';
  if (hitDays >= 3) return '蛋白一般';
  return '蛋白偏少';
}

function weightVerdict(delta, goal) {
  if (goal === 'cut') {
    if (delta >= -0.5 && delta <= -0.1) return '体重走向符合目标';
    return delta < -0.5 ? '掉秤偏快' : '掉秤偏慢';
  }
  if (goal === 'maintain') {
    return Math.abs(delta) <= 0.3 ? '体重稳定' : '体重波动偏大';
  }
  if (delta >= 0.1 && delta <= 0.5) return '体重走向符合目标';
  return delta > 0.5 ? '体重涨得偏快' : '体重涨得偏慢';
}

/* 增肌期正=绿、减脂期负=绿、维持期在 ±0.3 内=绿 */
function weightClass(delta, goal) {
  if (delta == null) return '';
  if (goal === 'cut') return delta < 0 ? 'pos' : delta > 0 ? 'neg' : '';
  if (goal === 'maintain') return Math.abs(delta) <= 0.3 ? 'pos' : 'neg';
  return delta > 0 ? 'pos' : delta < 0 ? 'neg' : '';
}

function weeklyCard(days) {
  const end = todayISO();
  const from = addDaysISO(end, -6);
  const inWin = (d) => d >= from && d <= end;
  const winDates = [];
  for (let i = 6; i >= 0; i--) winDates.push(addDaysISO(end, -i));

  const byDate = new Map();
  for (const e of S.allEntries) {
    if (!inWin(e.date)) continue;
    if (!byDate.has(e.date)) byDate.set(e.date, []);
    byDate.get(e.date).push(e);
  }
  const recorded = winDates.filter((d) => byDate.has(d));
  let kcalSum = 0, pDays = 0;
  for (const d of winDates) {
    const arr = byDate.get(d);
    if (!arr) continue;
    const t = totals(arr);
    kcalSum += t.kcal;
    if (t.p >= S.targets.p) pDays++;
  }
  const avgKcal = recorded.length ? kcalSum / recorded.length : null;

  const weekSets = S.sets.filter((s) => inWin(s.date) && s.weight > 0 && s.reps > 0).length;
  const weekSessions = S.sessions.filter((s) => inWin(s.date)).length;

  const wpts = (days || [])
    .filter((d) => inWin(d.date) && d.weight > 0)
    .sort((a, b) => a.date.localeCompare(b.date));
  const wDelta = wpts.length >= 2 ? wpts[wpts.length - 1].weight - wpts[0].weight : null;
  const goal = (S.profile && S.profile.goal) || (S.targets && S.targets.goal) || 'bulk';

  const card = h('div', { class: 'card', style: { marginTop: '12px' } },
    h('div', { class: 'card-head' },
      h('div', { class: 'card-title' }, '本周复盘'),
      h('div', { class: 'card-sub' }, `最近 7 天 · ${shortDate(from)}–${shortDate(end)}`)
    )
  );

  const hasAny = recorded.length || weekSets || weekSessions || wpts.length;
  if (!hasAny) {
    card.append(h('div', { class: 'empty', style: { padding: '22px 10px' } },
      h('div', { class: 'empty-ico' }, '📅'),
      h('h3', null, '最近 7 天还没有记录'),
      h('p', null, '记几天饮食、训练和体重，这里会自动汇总。')
    ));
    return card;
  }

  const target = S.targets;
  const diff = avgKcal == null ? null : Math.round(avgKcal - target.kcal);
  const diffText = diff == null
    ? '最近 7 天没有饮食记录'
    : diff === 0
      ? '与目标持平'
      : (diff > 0 ? `比目标多 ${diff}` : `比目标少 ${Math.abs(diff)}`) + ' kcal';

  const wText = wDelta == null ? '—' : (wDelta > 0 ? '+' : '') + wDelta.toFixed(1);
  const wCls = weightClass(wDelta, goal);

  card.append(h('div', { class: 'stat-grid' },
    h('div', { class: 'stat' },
      h('div', { class: 'k' }, '平均热量'),
      h('div', { class: 'v num' }, avgKcal == null ? '—' : Math.round(avgKcal),
        avgKcal == null ? null : h('span', { class: 'u' }, ` / 目标 ${target.kcal}`)),
      h('div', { class: 'd num' }, diffText)
    ),
    h('div', { class: 'stat' },
      h('div', { class: 'k' }, '蛋白达标'),
      h('div', { class: 'v num' }, pDays, h('span', { class: 'u' }, ' / 7 天')),
      h('div', { class: 'd' }, `目标 ${target.p} g/天`)
    ),
    h('div', { class: 'stat' },
      h('div', { class: 'k' }, '训练'),
      h('div', { class: 'v num' }, `${weekSets} 组 · ${weekSessions} 次`),
      h('div', { class: 'd' }, '有效组：重量、次数>0')
    ),
    h('div', { class: 'stat' },
      h('div', { class: 'k' }, '体重变化'),
      h('div', { class: 'v num ' + wCls }, wText, wDelta == null ? null : h('span', { class: 'u' }, ' kg')),
      h('div', { class: 'd' }, wDelta == null ? (wpts.length ? '只有 1 个体重点' : '最近 7 天没称') : `已记录 ${wpts.length} 个称重点`)
    )
  ));

  const parts = [];
  if (avgKcal == null) parts.push('最近 7 天还没有饮食记录');
  else {
    parts.push(kcalVerdict(avgKcal - target.kcal));
    parts.push(proteinVerdict(pDays));
  }
  if (wDelta != null) parts.push(weightVerdict(wDelta, goal));

  card.append(h('div', {
    class: 'hint',
    style: { marginTop: '12px', paddingTop: '10px', borderTop: '1px solid var(--line)', color: 'var(--txt-2)' }
  }, '结论：' + parts.join('，') + '。'));

  return card;
}

export async function render() {
  const root = h('div', { class: 'fade-up' });
  root.append(topbar());
  const b = backupBanner();
  if (b) root.append(b);
  root.append(hero());
  root.append(quickRow());
  root.append(weeklyCard(await allDays()));

  const present = MEALS.filter((m) => S.entries.some((e) => e.meal === m));
  const section = h('div', { class: 'section', style: { marginTop: '18px' } },
    h('div', { class: 'section-head' },
      h('h2', null, '吃了什么'),
      h('div', { class: 'hint' }, S.entries.length ? S.entries.length + ' 条' : '')
    )
  );

  if (!S.entries.length) {
    section.append(h('div', { class: 'card', style: { textAlign: 'center', padding: '32px 20px' } },
      h('div', { class: 'empty-ico' }, '🍚'),
      h('h3', { style: { fontSize: '15px', color: 'var(--txt-2)', margin: '0 0 6px', fontWeight: '600' } }, '这一天还没有记录'),
      h('p', { class: 'hint' }, '点下面的按钮开始。称好重再记，误差最小。')
    ));
  } else {
    for (const m of present) section.append(mealCard(m));
  }

  const addBtn = h('button', {
    class: 'btn', style: { marginTop: '4px' },
    onclick: () => openFoodPicker({ meal: undefined, onSaved: refresh })
  }, icon('plus', 18), '记录食物');

  root.append(section, addBtn);
  return root;
}
