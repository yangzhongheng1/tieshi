/* 饮食计划求解器：给定剩余目标和食物位，反解克数。
   固定项先算进去；蛋白/脂肪由可伸缩项补足，碳水负责把总热量凑平。 */

export const MEAL_ORDER = ['早餐', '午餐', '练前', '练后', '晚餐', '加餐'];

/* role: P=蛋白位  C=碳水位  F=脂肪位  X=固定不动
   share: 同一角色内的分配权重
   min:   伸缩时的下限（保证有像样的肉量） */
const LIMIT = { P: 500, C: 900, F: 90 };

function mk(slot, foodMap, overrides) {
  const ov = overrides[slot.id] || {};
  if (ov.removed) return null;
  const foodId = ov.foodId || slot.foodId;
  const f = foodMap.get(foodId);
  if (!f) return null;

  const locked = ov.grams != null;
  const role = locked ? 'X' : slot.role;
  const min = slot.min || 0;
  let grams;
  if (locked) grams = ov.grams;
  else if (role === 'X') grams = slot.grams != null ? slot.grams : 100;
  else if (role === 'P') grams = min;
  else grams = 0;

  return {
    id: slot.id,
    meal: ov.meal || slot.meal,
    foodId,
    name: f.name,
    role,
    share: slot.share || 1,
    min,
    locked,
    grams: Math.max(0, grams),
    custom: !!slot.custom
  };
}

function addMacros(acc, f, grams) {
  const k = grams / 100;
  acc.kcal += f.kcal * k;
  acc.p += f.p * k;
  acc.f += f.f * k;
  acc.c += f.c * k;
  return acc;
}

function totalsOf(slots, foodMap) {
  const t = { kcal: 0, p: 0, f: 0, c: 0 };
  for (const s of slots) {
    const f = foodMap.get(s.foodId);
    if (f) addMacros(t, f, s.grams);
  }
  return t;
}

/* 求解：返回 { slots, totals, byMeal, delta } */
export function buildPlan(foodMap, targets, tplSlots, overrides = {}) {
  const slots = [];
  for (const t of tplSlots) {
    const s = mk(t, foodMap, overrides);
    if (s) slots.push(s);
  }
  for (const c of overrides.custom || []) {
    const f = foodMap.get(c.foodId);
    if (!f) continue;
    slots.push({
      id: c.id, meal: c.meal, foodId: c.foodId, name: f.name,
      role: 'X', share: 1, min: 0, locked: true, grams: c.grams, custom: true
    });
  }

  const free = (role) => slots.filter((s) => !s.locked && s.role === role);

  for (let iter = 0; iter < 18; iter++) {
    const t = totalsOf(slots, foodMap);
    const dP = targets.p - t.p;
    const dF = targets.f - t.f;
    const dK = targets.kcal - t.kcal;
    if (dP <= 0.4 && Math.abs(dF) < 0.4 && Math.abs(dK) < 3) break;

    const ps = free('P');
    if (ps.length && dP > 0.4) {
      ps.forEach((s) => {
        const f = foodMap.get(s.foodId);
        if (!f || f.p <= 0) return;
        s.grams = s.grams + (dP / ps.length) / (f.p / 100);
      });
    }

    const fs = free('F');
    if (fs.length && Math.abs(dF) > 0.4) {
      const sum = fs.reduce((a, s) => a + (s.share || 1), 0);
      fs.forEach((s) => {
        const f = foodMap.get(s.foodId);
        if (!f || f.f <= 0) return;
        const dep = dF * ((s.share || 1) / sum);
        s.grams = Math.max(0, s.grams + dep / (f.f / 100));
      });
    }

    const cs = free('C');
    if (cs.length && Math.abs(dK) > 3) {
      const den = cs.reduce((a, s) => {
        const f = foodMap.get(s.foodId);
        return a + (s.share || 1) * (f ? f.kcal / 100 : 0);
      }, 0);
      if (den > 0) {
        cs.forEach((s) => {
          const f = foodMap.get(s.foodId);
          if (!f || f.kcal <= 0) return;
          const dep = dK * ((s.share || 1) * (f.kcal / 100)) / den;
          s.grams = Math.max(0, s.grams + dep / (f.kcal / 100));
        });
      }
    }
  }

  for (const s of slots) {
    if (s.locked) s.grams = Math.round(s.grams);
    else {
      const lim = LIMIT[s.role] || 900;
      let g = Math.min(lim, Math.round(s.grams / 5) * 5);
      if (s.role === 'P') g = Math.max(g, s.min || 0);
      s.grams = Math.max(0, g);
    }
  }

  const kept = slots.filter((s) => s.grams >= 3);
  for (const s of kept) {
    const f = foodMap.get(s.foodId);
    s.kcal = f.kcal * s.grams / 100;
    s.p = f.p * s.grams / 100;
    s.f = f.f * s.grams / 100;
    s.c = f.c * s.grams / 100;
  }

  const totals = totalsOf(kept, foodMap);
  const byMeal = {};
  for (const m of MEAL_ORDER) byMeal[m] = kept.filter((s) => s.meal === m);

  return {
    slots: kept,
    totals,
    byMeal,
    delta: {
      kcal: targets.kcal - totals.kcal,
      p: targets.p - totals.p,
      f: targets.f - totals.f,
      c: targets.c - totals.c
    },
    targets
  };
}
