/* 计划：多套模板 + 每项可等量替换 */

import { h, icon, fmt, refresh, toast, openSheet, confirmSheet, todayISO } from '../ui.js';
import {
  S, addEntry, setPlanOverride, setPlanActive, resetPlan, totals, gotoDate
} from '../state.js';
import {
  buildPlan, MEAL_ORDER, TEMPLATES, swapCandidates, equivalentGrams, familyOf
} from '../plan.js';

function currentTemplate() {
  return TEMPLATES.find((t) => t.id === S.plan.active) || TEMPLATES[0];
}
function currentOverrides() {
  return (S.plan.overrides && S.plan.overrides[S.plan.active]) || {};
}

/* ---------- 顶部 ---------- */
function topbar(plan, tpl) {
  return h('div', { class: 'topbar' },
    h('div', { class: 'brand' },
      h('div', { class: 'brand-mark' }, '铁'),
      h('div', null,
        h('div', { class: 'brand-name' }, '计划 · ' + tpl.name),
        h('div', { class: 'brand-sub' }, tpl.desc)
      )
    ),
    h('div', { class: 'plan-badge' }, Math.round(plan.totals.kcal) + ' kcal')
  );
}

function tplChips() {
  const row = h('div', { class: 'chip-scroll', style: { marginBottom: '4px' } });
  for (const t of TEMPLATES) {
    row.append(h('button', {
      class: 'chip' + (t.id === S.plan.active ? ' on' : ''),
      onclick: async () => {
        if (t.id === S.plan.active) return;
        await setPlanActive(t.id);
        refresh();
      }
    }, t.name));
  }
  return row;
}

/* ---------- 汇总 ---------- */
function summary(plan, tpl) {
  const t = plan.totals;
  const g = plan.targets;
  const pDiff = Math.round(t.p - g.p);
  const fDiff = Math.round(t.f - g.f);

  const notes = [];
  if (Math.abs(t.kcal - g.kcal) <= g.kcal * 0.03) notes.push('热量基本吻合');
  else notes.push(`热量${t.kcal > g.kcal ? '多' : '少'} ${Math.abs(Math.round(t.kcal - g.kcal))} kcal`);
  if (pDiff > 25) notes.push(`蛋白多 ${pDiff}g：粉和棒已经占了 66g，这块不用管`);
  else if (pDiff > 8) notes.push(`蛋白多 ${pDiff}g，增肌期没坏处`);
  else if (pDiff < -8) notes.push(`蛋白少 ${-pDiff}g，加块肉就行`);
  if (fDiff < -8) notes.push(`脂肪少 ${-fDiff}g，加半勺油`);

  const macro = (label, val, target, cls, floor) => {
    const p = target > 0 ? Math.min(1, val / target) : 0;
    return h('div', { class: 'macro' },
      h('div', { class: 'macro-head' },
        h('div', { class: 'macro-name' }, label),
        h('div', { class: 'macro-val num' }, Math.round(val), h('span', null, 'g'))
      ),
      h('div', { class: 'bar ' + cls }, h('i', { style: { width: (p * 100).toFixed(1) + '%' } })),
      h('div', { class: 'macro-foot num' }, (floor ? '建议 ≥' : '目标 ') + Math.round(target))
    );
  };

  return h('div', { class: 'card' },
    h('div', { class: 'card-head' },
      h('div', { class: 'card-title' }, '这份计划合起来'),
      h('div', { class: 'card-sub' }, '目标 ' + g.kcal + ' kcal')
    ),
    h('div', { style: { display: 'flex', alignItems: 'baseline', gap: '7px' } },
      h('div', { class: 'num', style: { fontSize: '32px', fontWeight: '800', letterSpacing: '-.035em', lineHeight: '1' } }, Math.round(t.kcal)),
      h('div', { style: { fontSize: '12.5px', color: 'var(--txt-3)', fontWeight: '600' } }, 'kcal')
    ),
    h('div', { class: 'macros', style: { marginTop: '14px' } },
      macro('蛋白', t.p, g.p, 'p', true),
      macro('脂肪', t.f, g.f, 'f'),
      macro('碳水', t.c, g.c, 'c')
    ),
    h('div', { class: 'hint', style: { marginTop: '10px' } }, notes.join(' · ')),
    h('div', { class: 'btn-row', style: { marginTop: '14px' } },
      h('button', {
        class: 'btn ghost sm', style: { flex: '1' },
        onclick: async () => {
          const ok = await confirmSheet('恢复这套计划的默认？', '「' + tpl.name + '」里换过的食物和改过的克数会还原，其他计划不受影响。', '恢复默认');
          if (!ok) return;
          await resetPlan(tpl.id);
          toast('已恢复默认');
          refresh();
        }
      }, '恢复默认'),
      h('button', {
        class: 'btn sm', style: { flex: '1.7' },
        onclick: () => fillToday(plan)
      }, icon('down', 16), '按计划填入今天')
    )
  );
}

/* ---------- 行 ---------- */
function slotRow(slot, tpl) {
  const tag = slot.locked
    ? ' · 固定'
    : slot.role === 'P' ? ' · 蛋白位自动'
      : slot.role === 'C' ? ' · 碳水位自动'
        : slot.role === 'F' ? ' · 脂肪位自动'
          : '';
  return h('div', { class: 'row', onclick: () => openSlot(slot, tpl) },
    h('div', { class: 'row-main' },
      h('div', { class: 'row-title' }, slot.name),
      h('div', { class: 'row-sub num' }, slot.grams + ' g' + tag)
    ),
    h('div', { class: 'row-val num' }, Math.round(slot.kcal))
  );
}

function mealCard(meal, slots, tpl) {
  const kcal = slots.reduce((a, s) => a + s.kcal, 0);
  const p = slots.reduce((a, s) => a + s.p, 0);
  const eaten = totals(S.entries.filter((e) => e.meal === meal));
  const card = h('div', { class: 'meal' },
    h('div', { class: 'meal-head' },
      h('div', null,
        h('div', { class: 'meal-title' }, meal),
        h('div', { class: 'meal-kcal num' },
          Math.round(kcal) + ' kcal · 蛋白 ' + Math.round(p) + 'g' +
          (eaten.kcal > 0 ? ' · 已记 ' + Math.round(eaten.kcal) : '')
        )
      )
    )
  );
  const list = h('div', { class: 'meal-list' });
  for (const s of slots) list.append(slotRow(s, tpl));
  card.append(list);
  return card;
}

/* ---------- 单项编辑 ---------- */
function openSlot(slot, tpl) {
  const food = S.foodMap.get(slot.foodId);
  let grams = slot.grams;

  const input = h('input', {
    class: 'input big', type: 'number', inputmode: 'decimal', step: '5', value: grams,
    oninput: (e) => { grams = Number(e.target.value) || 0; }
  });

  const s = openSheet({
    title: slot.name,
    footer: h('div', { class: 'btn-row' },
      h('button', {
        class: 'btn danger', style: { flex: '0 0 32%' },
        onclick: async () => {
          const ok = await confirmSheet('从计划里移除？', slot.name + ' 不再出现在这套计划里，其余项会自动重新分配。', '移除');
          if (!ok) return;
          await setPlanOverride(tpl.id, slot.id, { removed: true });
          s.close();
          refresh();
        }
      }, '移除'),
      h('button', {
        class: 'btn',
        onclick: async () => {
          if (!grams || grams <= 0) { toast('请输入克数'); return; }
          await setPlanOverride(tpl.id, slot.id, { grams: Math.round(grams) });
          toast('已固定 ' + grams + 'g');
          s.close();
          refresh();
        }
      }, '固定这个克数')
    )
  });

  s.body.append(
    h('div', { class: 'hint', style: { marginBottom: '12px' } },
      slot.locked
        ? '这项已经固定。想让系统重新分配，就点「改回自动」。'
        : '这项是按你的目标自动算的。固定后，其余会自动补差额。'
    ),
    h('div', { class: 'field' }, h('label', null, '克数'), input),
    h('div', { class: 'hint', style: { marginBottom: '14px' } },
      food ? `每 100g：${Math.round(food.kcal)} kcal · 蛋 ${fmt(food.p, 1)} / 脂 ${fmt(food.f, 1)} / 碳 ${fmt(food.c, 1)}` : ''
    ),
    h('div', { class: 'btn-row' },
      h('button', {
        class: 'btn ghost',
        onclick: () => { s.close(); openSwapSheet(slot, tpl); }
      }, '换食物（等量）'),
      h('button', {
        class: 'btn ghost',
        onclick: async () => {
          await setPlanOverride(tpl.id, slot.id, { grams: null });
          toast('已改回自动');
          s.close();
          refresh();
        }
      }, '改回自动')
    )
  );
}

/* ---------- 等量替换 ---------- */
function openSwapSheet(slot, tpl) {
  const cur = S.foodMap.get(slot.foodId);
  if (!cur) { toast('原食物找不到了'); return; }

  let pool = swapCandidates(S.foodMap, cur, 60);
  const s = openSheet({ title: '把「' + cur.name + '」换成' });
  const search = h('input', {
    class: 'search-input', type: 'text', placeholder: '搜索全部食物…',
    oninput: (e) => {
      const q = e.target.value.trim().toLowerCase();
      if (!q) { pool = swapCandidates(S.foodMap, cur, 60); fill(); return; }
      pool = S.foods.filter((f) => f.id !== cur.id && f.name.toLowerCase().includes(q));
      fill();
    }
  });
  const list = h('div');

  const domLabel = slot.role === 'P' ? '蛋白' : slot.role === 'C' ? '碳水' : slot.role === 'F' ? '脂肪' : '热量';

  s.body.append(
    h('div', { class: 'hint', style: { marginBottom: '10px' } },
      `按相同的${domLabel}换算克数，选完其余项会自动配平，总热量不变。`
    ),
    h('div', { class: 'search-wrap' }, icon('search', 17), search),
    list
  );

  function fill() {
    list.innerHTML = '';
    if (!pool.length) { list.append(h('div', { class: 'empty', style: { padding: '26px 10px' } }, h('h3', null, '没有匹配的食物'))); return; }
    for (const f of pool.slice(0, 60)) {
      const g = equivalentGrams(slot, cur, f);
      const k = Math.round((f.kcal * g) / 100);
      const same = slot.role !== 'X' && familyOf(f) === slot.role;
      list.append(h('div', {
        class: 'row',
        onclick: async () => {
          await setPlanOverride(tpl.id, slot.id, { foodId: f.id, grams: same ? null : g });
          toast('换成 ' + f.name + (same ? '，克数已自动配平' : '，' + g + 'g'));
          s.close();
          refresh();
        }
      },
        h('div', { class: 'row-main' },
          h('div', { class: 'row-title' }, f.name),
          h('div', { class: 'row-sub num' },
            `≈ ${g}g · ${k} kcal · 蛋 ${fmt((f.p * g) / 100, 1)} 脂 ${fmt((f.f * g) / 100, 1)} 碳 ${fmt((f.c * g) / 100, 1)}`
          )
        ),
        same ? h('div', { class: 'plan-badge', style: { fontSize: '9px' } }, '同类') : h('div', { class: 'chev' }, icon('chev', 18))
      ));
    }
  }
  fill();
}

/* ---------- 填入今天 ---------- */
async function fillToday(plan) {
  if (!plan.slots.length) { toast('计划是空的'); return; }
  const has = S.entries.length;
  const ok = await confirmSheet(
    '按计划填入今天？',
    has
      ? `今天已有 ${has} 条记录，会在这基础上再加 ${plan.slots.length} 条。填完你可以逐条改成实际克数。`
      : `会往今天的记录里加 ${plan.slots.length} 条，之后逐条改成实际克数就行。`,
    '填入今天',
    false
  );
  if (!ok) return;

  if (S.date !== todayISO()) await gotoDate(todayISO());

  let n = 0;
  for (const slot of plan.slots) {
    const f = S.foodMap.get(slot.foodId);
    if (!f) continue;
    await addEntry(f, slot.grams, slot.meal);
    n++;
  }
  toast('已填入 ' + n + ' 条，去今日页调整克数');
  location.hash = '#/today';
  refresh();
}

/* ---------- 页面 ---------- */
export async function render() {
  const tpl = currentTemplate();
  const plan = buildPlan(S.foodMap, S.targets, tpl.slots, currentOverrides());

  const root = h('div', { class: 'fade-up' });
  root.append(topbar(plan, tpl));
  root.append(tplChips());
  root.append(summary(plan, tpl));

  for (const m of MEAL_ORDER) {
    const slots = plan.byMeal[m];
    if (slots && slots.length) root.append(mealCard(m, slots, tpl));
  }

  root.append(h('div', { class: 'card', style: { background: 'rgba(255,255,255,.02)' } },
    h('div', { class: 'card-head' }, h('div', { class: 'card-title' }, '怎么用')),
    h('div', { class: 'hint' },
      '1. 上面 4 套计划轮着吃，口味换了但营养素一样。\n',
      '2. 点任意一行 →「换食物（等量）」，按同样的蛋白/碳水换算，总热量不变。\n',
      '3. 克数是可食部重量。米饭是「熟重」，生米请选「大米（生）」。\n',
      '4. 吃不下时把碳水砍 10%，蛋白不要动。\n',
      '5. 「按计划填入今天」之后，逐条改成你实际称的重量。'
    )
  ));

  root.append(h('div', { style: { height: '18px' } }));
  return root;
}
