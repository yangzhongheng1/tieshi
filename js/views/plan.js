/* 计划：我的计划（固定项 + 今日实际记录 + 剩余建议） */

import { h, icon, refresh, todayISO } from '../ui.js';
import { S, totals } from '../state.js';
import { buildPlan } from '../plan.js';
import { openFoodPicker } from '../sheets.js';

/* 每天固定吃的东西：即使今天页没记，也会自动计入 */
const FIXED_FOODS = [
  { foodId: 'f_milk_prostokvashino', grams: 930, label: '牛奶', note: '1 瓶 930ml', meal: '全天' },
  { foodId: 'f_whey', grams: 60, label: '蛋白粉', note: '2 勺', meal: '睡前' },
  { foodId: 'f_egg', grams: 210, label: '鸡蛋', note: '3 个', meal: '早餐' },
  { foodId: 'f_peanut_butter_pure', grams: 23, label: '花生酱', note: '23g', meal: '早餐' }
];

/* 剩余部分只从这些常吃食物里补：鸡胸/米饭/土豆/香蕉/少量油 */
const SUGGEST_SLOTS = [
  { id: 'd_chicken', meal: '晚餐', foodId: 'f_chicken_cooked', grams: 0, role: 'P', min: 0 },
  { id: 'd_rice', meal: '晚餐', foodId: 'f_rice_raw', grams: 0, role: 'C', share: 0.5 },
  { id: 'd_potato', meal: '晚餐', foodId: 'f_potato_raw', grams: 0, role: 'C', share: 0.3 },
  { id: 's_banana', meal: '睡前', foodId: 'f_banana', grams: 0, role: 'C', share: 0.2 },
  { id: 'd_oil', meal: '晚餐', foodId: 'f_olive_oil', grams: 0, role: 'F', share: 1 }
];

function sumByFood(entries, foodId) {
  return entries
    .filter((e) => e.foodId === foodId)
    .reduce((s, e) => s + (Number(e.grams) || 0), 0);
}

function foodEntry(food, grams) {
  return {
    date: todayISO(), meal: '固定项', foodId: food.id, name: food.name, grams,
    kcal: food.kcal, p: food.p, f: food.f, c: food.c, fiber: food.fiber || 0
  };
}

function calcFixed(entries) {
  const rows = [];
  const reserves = [];
  for (const item of FIXED_FOODS) {
    const food = S.foodMap.get(item.foodId);
    if (!food) continue;
    const logged = sumByFood(entries, item.foodId);
    const missing = Math.max(0, item.grams - logged);
    if (missing > 0) reserves.push(foodEntry(food, missing));
    rows.push({ ...item, food, logged, missing });
  }
  return { rows, reserves };
}

function cardHead(title, sub) {
  return h('div', { style: { padding: '14px 16px 8px' } },
    h('div', { class: 'card-head', style: { marginBottom: '0' } },
      h('div', { class: 'card-title' }, title),
      h('div', { class: 'card-sub' }, sub)
    )
  );
}

function macroCell(label, value, unit) {
  return h('div', { class: 'macro' },
    h('div', { class: 'macro-head' }, h('div', { class: 'macro-name' }, label)),
    h('div', { class: 'macro-val num' }, value, h('span', null, unit))
  );
}

function topbar() {
  return h('div', { class: 'topbar' },
    h('div', { class: 'brand' },
      h('div', { class: 'brand-mark' }, '铁'),
      h('div', null,
        h('div', { class: 'brand-name' }, '我的计划'),
        h('div', { class: 'brand-sub' }, '固定项 + 今日记录 · 自动补差')
      )
    ),
    h('div', { class: 'plan-badge' }, '目标 ' + S.targets.kcal)
  );
}

function summaryCard(counted, raw, rem, remC, overP, overF) {
  const target = S.targets;
  const val = (rawVal, remVal) => (rawVal < -0.5 ? '超 ' + Math.round(-rawVal) : String(Math.round(remVal)));
  const carbText = raw.c < -0.5 && !overP && !overF
    ? '超 ' + Math.round(-raw.c)
    : String(Math.round(remC));
  const fiberRem = Math.max(0, Math.round((target.fiber || 0) - counted.fiber));
  const big = raw.kcal < -0.5 ? '超 ' + Math.round(-raw.kcal) : Math.round(rem.kcal);
  return h('div', { class: 'card' },
    h('div', { class: 'card-head' },
      h('div', { class: 'card-title' }, '今天还差'),
      h('div', { class: 'card-sub' }, `目标 ${target.kcal} kcal · 已计 ${Math.round(counted.kcal)} kcal`)
    ),
    h('div', { style: { display: 'flex', alignItems: 'baseline', gap: '7px', marginBottom: '12px' } },
      h('div', { class: 'num', style: { fontSize: '34px', fontWeight: '800', letterSpacing: '-.03em', lineHeight: '1' } }, big),
      h('div', { style: { fontSize: '12.5px', color: 'var(--txt-3)', fontWeight: '600' } }, 'kcal')
    ),
    h('div', { class: 'macros four' },
      macroCell('蛋白', val(raw.p, rem.p), 'g'),
      macroCell('脂肪', val(raw.f, rem.f), 'g'),
      macroCell('碳水', carbText, 'g'),
      macroCell('纤维', String(fiberRem), 'g')
    ),
    h('div', { class: 'hint', style: { marginTop: '10px' } },
      `目标：蛋白 ${target.p}g · 脂肪 ${target.f}g · 碳水 ${target.c}g · 纤维 ${target.fiber || 0}g`
    )
  );
}

function fixedCard(fixed) {
  const rows = fixed.rows.map((row) => {
    const kcal = Math.round((row.food.kcal * row.grams) / 100);
    const status = row.missing <= 0
      ? (row.logged > 0 ? `已记 ${Math.round(row.logged)}g` : '已记')
      : row.logged > 0 ? `还差 ${Math.round(row.missing)}g` : '计划中';
    return h('div', { class: 'row' },
      h('div', { class: 'row-main' },
        h('div', { class: 'row-title' }, row.label + ' · ' + row.note),
        h('div', { class: 'row-sub num' }, `${row.meal} · ${row.grams}g · ${kcal} kcal`)
      ),
      h('div', { class: 'row-val', style: { color: row.missing <= 0 ? 'var(--green)' : 'var(--txt-3)' } }, status)
    );
  });
  return h('div', { class: 'card flush' },
    cardHead('固定项', '没记也会自动算进今天'),
    ...rows,
    h('div', { class: 'hint', style: { padding: '10px 16px 12px' } },
      '牛奶当水喝、蛋白粉睡前、鸡蛋和花生酱早餐。')
  );
}

function entriesCard(entries) {
  const rows = entries.slice().sort((a, b) => a.ts - b.ts).map((e) => h('div', { class: 'row' },
    h('div', { class: 'row-main' },
      h('div', { class: 'row-title' }, e.name),
      h('div', { class: 'row-sub num' }, `${e.meal} · ${Math.round(e.grams)}g`)
    ),
    h('div', { class: 'row-val num' }, Math.round((e.kcal * e.grams) / 100) + ' kcal')
  ));
  return h('div', { class: 'card flush' },
    cardHead('今天已记', entries.length ? entries.length + ' 条' : '0 条'),
    rows.length
      ? rows
      : h('div', { class: 'hint', style: { padding: '4px 16px 10px' } },
        '还没记录。先记早餐/午餐，下面的建议会自动跟着变。'),
    h('div', { style: { padding: '10px 16px 14px' } },
      h('button', {
        class: 'btn ghost sm', style: { width: '100%' },
        onclick: () => openFoodPicker({ onSaved: refresh })
      }, icon('plus', 16), '记一笔（早餐 / 午餐 / 加餐）')
    )
  );
}

function altProteinNote(slot) {
  if (slot.foodId !== 'f_chicken_cooked') return '';
  const chicken = S.foodMap.get('f_chicken_cooked');
  const beef = S.foodMap.get('f_beef_loin');
  if (!chicken || !beef || !chicken.p || !beef.p) return '';
  const grams = Math.max(5, Math.round((slot.grams * chicken.p) / beef.p / 5) * 5);
  return ` · 可换牛肉（生）约 ${grams}g`;
}

function slotSub(slot) {
  let sub = `${slot.grams} g`;
  if (slot.foodId === 'f_rice_raw') sub += ` · 约 ${(slot.grams / 130).toFixed(1)} 碗生米`;
  if (slot.foodId === 'f_banana') sub += ` · 约 ${Math.max(0.5, Math.round((slot.grams / 120) * 2) / 2)} 根`;
  if (slot.foodId === 'f_potato_raw') sub += ' · 微波前生重';
  if (slot.foodId === 'f_chicken_cooked') sub += ' · 熟重';
  if (slot.foodId === 'f_olive_oil') sub += ' · 烹调油';
  return sub + altProteinNote(slot);
}

function suggestionCard(suggestion, raw, rem, overP, overF) {
  const card = h('div', { class: 'card flush' });
  const sub = raw.kcal < -0.5
    ? '今天热量已经超了'
    : rem.kcal > 20 ? `按剩余 ${Math.round(rem.kcal)} kcal 自动算` : '今天基本够了';
  card.append(cardHead('接下来怎么吃', sub));

  if (overP) {
    card.append(h('div', { class: 'hint', style: { padding: '0 16px 6px' } },
      `蛋白已超 ${Math.round(-raw.p)}g，下面不再安排鸡胸/牛肉，主要补碳水和少量脂肪。`));
  } else if (overF) {
    card.append(h('div', { class: 'hint', style: { padding: '0 16px 6px' } },
      `脂肪已超 ${Math.round(-raw.f)}g，下面不再加油脂类食物。`));
  }

  const order = ['晚餐', '睡前', '加餐', '练后', '练前'];
  const meals = [...new Set(suggestion.slots.map((s) => s.meal))]
    .sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));

  for (const meal of meals) {
    const arr = suggestion.slots.filter((s) => s.meal === meal);
    if (!arr.length) continue;
    card.append(h('div', { class: 'tiny', style: { padding: '8px 16px 4px' } }, meal));
    for (const slot of arr) {
      card.append(h('div', { class: 'row' },
        h('div', { class: 'row-main' },
          h('div', { class: 'row-title' }, slot.name),
          h('div', { class: 'row-sub num' }, slotSub(slot))
        ),
        h('div', { class: 'row-val num' }, Math.round(slot.kcal) + ' kcal')
      ));
    }
  }

  if (!suggestion.slots.length) {
    card.append(h('div', { class: 'hint', style: { padding: '8px 16px 14px' } },
      raw.kcal <= 20 ? '今天的热量已经够了，不用再加餐。' : '暂时没有需要补的固定食物。'));
  } else {
    card.append(h('div', { class: 'hint', style: { padding: '10px 16px 14px' } },
      '米饭按生米、鸡胸按熟重、土豆按微波前生重；面包按今日实际记录算。'));
  }
  return card;
}

function supplementCard() {
  const line = (text) => h('div', { class: 'hint', style: { marginBottom: '5px' } }, text);
  return h('div', { class: 'card', style: { background: 'var(--card-2)' } },
    h('div', { class: 'card-head' }, h('div', { class: 'card-title' }, '不吃蔬菜的补剂（口服）')),
    line('纤维：车前子壳粉（псиллиум / шелуха подорожника）5g × 1–2 次/天，多喝水，从 3g 开始；或麦麸（отруби）10–20g/天。'),
    line('复合维生素：每天 1 片；维生素 D3：1000–2000 IU/天（俄罗斯冬天尤其建议）。'),
    line('可选：肌酸一水 3–5g/天；如果很少吃鱼，可加 omega‑3。'),
    line('这些是营养补剂，不是激素/药物；有基础病或在用药先问医生。纤维目标 48g 不必硬凑，做到 30–35g 已经很好了。')
  );
}

function howtoCard() {
  return h('div', { class: 'card', style: { background: 'var(--card-2)' } },
    h('div', { class: 'card-head' }, h('div', { class: 'card-title' }, '怎么用')),
    h('div', { class: 'hint', style: { whiteSpace: 'pre-line' } },
      '1. 在「今日」页记你吃过的；这里按今天的实际记录自动扣。\n',
      '2. 牛奶、蛋白粉、鸡蛋、花生酱是固定项，没记也会自动算；如果你已经记了，不会重复算。\n',
      '3. 面包按今日实际记录算；米饭、鸡胸、土豆、香蕉如果已经记了会自动扣掉，没记的会在下面建议。\n',
      '4. 早餐/午餐的数值一变，下面的晚餐和睡前建议自动重算。'
    )
  );
}

export async function render() {
  const today = todayISO();
  const entries = S.allEntries.filter((e) => e.date === today);
  const fixed = calcFixed(entries);
  const counted = totals([...entries, ...fixed.reserves]);

  const target = S.targets;
  const raw = {
    kcal: target.kcal - counted.kcal,
    p: target.p - counted.p,
    f: target.f - counted.f,
    c: target.c - counted.c
  };
  const overP = raw.p < -0.5;
  const overF = raw.f < -0.5;
  const rem = {
    kcal: Math.max(0, raw.kcal),
    p: Math.max(0, raw.p),
    f: Math.max(0, raw.f),
    c: Math.max(0, raw.c)
  };
  if (overP || overF) {
    rem.c = Math.max(0, (rem.kcal - rem.p * 4 - rem.f * 9) / 4);
  }

  const suggestion = rem.kcal > 20
    ? buildPlan(S.foodMap, { kcal: rem.kcal, p: rem.p, f: rem.f, c: rem.c }, SUGGEST_SLOTS.map((s) => ({ ...s })), {})
    : { slots: [], totals: { kcal: 0, p: 0, f: 0, c: 0 } };

  const root = h('div', { class: 'fade-up' });
  root.append(topbar());
  root.append(summaryCard(counted, raw, rem, rem.c, overP, overF));
  root.append(suggestionCard(suggestion, raw, rem, overP, overF));
  root.append(fixedCard(fixed));
  root.append(entriesCard(entries));
  root.append(supplementCard());
  root.append(howtoCard());
  root.append(h('div', { style: { height: '18px' } }));
  return root;
}
