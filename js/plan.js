/* 饮食计划：多套模板 + 按目标反解克数 + 等量替换
   求解思路：固定项先算进去，蛋白/脂肪由可伸缩项补足，碳水负责把总热量凑平。 */

export const MEAL_ORDER = ['早餐', '午餐', '练前', '练后', '晚餐', '加餐'];

/* role: P=蛋白位  C=碳水位  F=脂肪位  X=固定不动
   share: 同一角色内的分配权重
   min:   伸缩时的下限（保证有像样的肉量） */

const A_米饭 = [
  { id: 'b_oats',   meal: '早餐', foodId: 'f_hercules',       grams: 60,  role: 'X' },
  { id: 'b_egg',    meal: '早餐', foodId: 'f_egg',            grams: 140, role: 'X' },
  { id: 'b_milk',   meal: '早餐', foodId: 'f_milk_whole',     grams: 250, role: 'X' },
  { id: 'l_rice',   meal: '午餐', foodId: 'f_rice_cooked',    grams: 0,   role: 'C', share: 0.45 },
  { id: 'l_chick',  meal: '午餐', foodId: 'f_chicken_cooked', grams: 0,   role: 'P', min: 120 },
  { id: 'l_veg',    meal: '午餐', foodId: 'f_broccoli',       grams: 200, role: 'X' },
  { id: 'l_oil',    meal: '午餐', foodId: 'f_olive_oil',      grams: 0,   role: 'F', share: 0.5 },
  { id: 'p_bar',    meal: '练前', foodId: 'f_protein_bar',    grams: 50,  role: 'X' },
  { id: 'p_banana', meal: '练前', foodId: 'f_banana',         grams: 120, role: 'X' },
  { id: 't_whey',   meal: '练后', foodId: 'f_whey',           grams: 30,  role: 'X' },
  { id: 't_milk',   meal: '练后', foodId: 'f_milk_whole',     grams: 250, role: 'X' },
  { id: 'd_rice',   meal: '晚餐', foodId: 'f_rice_cooked',    grams: 0,   role: 'C', share: 0.4 },
  { id: 'd_potato', meal: '晚餐', foodId: 'f_potato_cooked',  grams: 0,   role: 'C', share: 0.15 },
  { id: 'd_beef',   meal: '晚餐', foodId: 'f_beef_loin',      grams: 0,   role: 'P', min: 90 },
  { id: 'd_veg',    meal: '晚餐', foodId: 'f_spinach',        grams: 200, role: 'X' },
  { id: 'd_oil',    meal: '晚餐', foodId: 'f_olive_oil',      grams: 0,   role: 'F', share: 0.5 },
  { id: 's_whey',   meal: '加餐', foodId: 'f_whey',           grams: 30,  role: 'X' },
  { id: 's_apple',  meal: '加餐', foodId: 'f_apple',          grams: 180, role: 'X' }
];

const B_意面 = [
  { id: 'b_bread',  meal: '早餐', foodId: 'f_bread_wheat',    grams: 80,  role: 'X' },
  { id: 'b_egg',    meal: '早餐', foodId: 'f_egg',            grams: 140, role: 'X' },
  { id: 'b_milk',   meal: '早餐', foodId: 'f_milk_whole',     grams: 250, role: 'X' },
  { id: 'l_pasta',  meal: '午餐', foodId: 'f_pasta_cooked',   grams: 0,   role: 'C', share: 0.5 },
  { id: 'l_thigh',  meal: '午餐', foodId: 'f_chicken_thigh',  grams: 0,   role: 'P', min: 140 },
  { id: 'l_tomato', meal: '午餐', foodId: 'f_tomato',         grams: 250, role: 'X' },
  { id: 'l_oil',    meal: '午餐', foodId: 'f_olive_oil',      grams: 0,   role: 'F', share: 0.5 },
  { id: 'p_bar',    meal: '练前', foodId: 'f_protein_bar',    grams: 50,  role: 'X' },
  { id: 'p_banana', meal: '练前', foodId: 'f_banana',         grams: 120, role: 'X' },
  { id: 't_whey',   meal: '练后', foodId: 'f_whey',           grams: 30,  role: 'X' },
  { id: 't_milk',   meal: '练后', foodId: 'f_milk_whole',     grams: 250, role: 'X' },
  { id: 'd_potato', meal: '晚餐', foodId: 'f_potato_cooked',  grams: 0,   role: 'C', share: 0.35 },
  { id: 'd_rice',   meal: '晚餐', foodId: 'f_rice_cooked',    grams: 0,   role: 'C', share: 0.2 },
  { id: 'd_beef',   meal: '晚餐', foodId: 'f_beef_loin',      grams: 0,   role: 'P', min: 90 },
  { id: 'd_veg',    meal: '晚餐', foodId: 'f_lettuce',        grams: 150, role: 'X' },
  { id: 'd_oil',    meal: '晚餐', foodId: 'f_olive_oil',      grams: 0,   role: 'F', share: 0.5 },
  { id: 's_whey',   meal: '加餐', foodId: 'f_whey',           grams: 30,  role: 'X' },
  { id: 's_apple',  meal: '加餐', foodId: 'f_apple',          grams: 180, role: 'X' }
];

const C_鱼 = [
  { id: 'b_oats',   meal: '早餐', foodId: 'f_hercules',       grams: 60,  role: 'X' },
  { id: 'b_egg',    meal: '早餐', foodId: 'f_egg',            grams: 140, role: 'X' },
  { id: 'b_milk',   meal: '早餐', foodId: 'f_milk_whole',     grams: 250, role: 'X' },
  { id: 'l_rice',   meal: '午餐', foodId: 'f_rice_cooked',    grams: 0,   role: 'C', share: 0.45 },
  { id: 'l_thigh',  meal: '午餐', foodId: 'f_chicken_thigh',  grams: 0,   role: 'P', min: 150 },
  { id: 'l_veg',    meal: '午餐', foodId: 'f_cabbage',        grams: 250, role: 'X' },
  { id: 'l_oil',    meal: '午餐', foodId: 'f_olive_oil',      grams: 0,   role: 'F', share: 0.5 },
  { id: 'p_bar',    meal: '练前', foodId: 'f_protein_bar',    grams: 50,  role: 'X' },
  { id: 'p_banana', meal: '练前', foodId: 'f_banana',         grams: 120, role: 'X' },
  { id: 't_whey',   meal: '练后', foodId: 'f_whey',           grams: 30,  role: 'X' },
  { id: 't_milk',   meal: '练后', foodId: 'f_milk_whole',     grams: 250, role: 'X' },
  { id: 'd_buck',   meal: '晚餐', foodId: 'f_grechka_cooked', grams: 0,   role: 'C', share: 0.3 },
  { id: 'd_fish',   meal: '晚餐', foodId: 'f_fish_stick',     grams: 0,   role: 'P', min: 200 },
  { id: 'd_veg',    meal: '晚餐', foodId: 'f_broccoli',       grams: 200, role: 'X' },
  { id: 'd_oil',    meal: '晚餐', foodId: 'f_olive_oil',      grams: 0,   role: 'F', share: 0.5 },
  { id: 's_whey',   meal: '加餐', foodId: 'f_whey',           grams: 30,  role: 'X' },
  { id: 's_apple',  meal: '加餐', foodId: 'f_apple',          grams: 180, role: 'X' }
];

const D_快手 = [
  { id: 'b_bread',  meal: '早餐', foodId: 'f_bread_white',    grams: 90,  role: 'X' },
  { id: 'b_egg',    meal: '早餐', foodId: 'f_egg',            grams: 140, role: 'X' },
  { id: 'b_milk',   meal: '早餐', foodId: 'f_milk_whole',     grams: 250, role: 'X' },
  { id: 'l_rice',   meal: '午餐', foodId: 'f_rice_cooked',    grams: 0,   role: 'C', share: 0.45 },
  { id: 'l_tuna',   meal: '午餐', foodId: 'f_tuna_can',       grams: 0,   role: 'P', min: 150 },
  { id: 'l_cuc',    meal: '午餐', foodId: 'f_cucumber',       grams: 200, role: 'X' },
  { id: 'l_oil',    meal: '午餐', foodId: 'f_olive_oil',      grams: 0,   role: 'F', share: 0.4 },
  { id: 'p_bar',    meal: '练前', foodId: 'f_protein_bar',    grams: 50,  role: 'X' },
  { id: 'p_banana', meal: '练前', foodId: 'f_banana',         grams: 120, role: 'X' },
  { id: 't_whey',   meal: '练后', foodId: 'f_whey',           grams: 30,  role: 'X' },
  { id: 't_milk',   meal: '练后', foodId: 'f_milk_whole',     grams: 250, role: 'X' },
  { id: 'd_potato', meal: '晚餐', foodId: 'f_potato_cooked',  grams: 0,   role: 'C', share: 0.35 },
  { id: 'd_tvorog', meal: '晚餐', foodId: 'f_tvorog',         grams: 0,   role: 'P', min: 200 },
  { id: 'd_veg',    meal: '晚餐', foodId: 'f_tomato',         grams: 200, role: 'X' },
  { id: 'd_oil',    meal: '晚餐', foodId: 'f_olive_oil',      grams: 0,   role: 'F', share: 0.6 },
  { id: 's_whey',   meal: '加餐', foodId: 'f_whey',           grams: 30,  role: 'X' },
  { id: 's_apple',  meal: '加餐', foodId: 'f_apple',          grams: 180, role: 'X' }
];

export const TEMPLATES = [
  { id: 'A', name: '米饭版', desc: '米饭 + 鸡胸 + 牛肉，最日常', slots: A_米饭 },
  { id: 'B', name: '意面版', desc: '意面 + 土豆 + 鸡腿', slots: B_意面 },
  { id: 'C', name: '鱼版', desc: '鸡腿 + 鱼排 + 荞麦，便宜', slots: C_鱼 },
  { id: 'D', name: '快手版', desc: '面包 + 罐头 + 奶渣，少开火', slots: D_快手 }
];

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

/* ---------- 等量替换 ---------- */

/* 食物属于哪个「家族」，用来判断换完之后还能不能继续自动伸缩 */
export function familyOf(f) {
  if (!f) return 'M';
  const k = Math.max(1, f.kcal);
  if ((f.c * 4) / k >= 0.5) return 'C';
  if ((f.f * 9) / k >= 0.5) return 'F';
  if ((f.p * 4) / k >= 0.3) return 'P';
  if (f.cat === '蔬菜') return 'V';
  return 'M';
}

/* 换食物时，让「主导营养素」保持不变，等价克数 */
export function equivalentGrams(slot, curFood, newFood) {
  if (!curFood || !newFood) return slot.grams;
  const dom = slot.role === 'P' ? 'p' : slot.role === 'C' ? 'c' : slot.role === 'F' ? 'f' : null;
  let g;
  if (dom && curFood[dom] > 0.01 && newFood[dom] > 0.01) {
    g = slot.grams * curFood[dom] / newFood[dom];
  } else {
    g = slot.grams * curFood.kcal / Math.max(1, newFood.kcal);
  }
  return Math.max(5, Math.round(g / 5) * 5);
}

/* 按宏量结构相似度给出替换候选 */
export function swapCandidates(foodMap, curFood, limit = 16) {
  if (!curFood) return [];
  const k0 = Math.max(1, curFood.kcal);
  const p0 = (curFood.p * 4) / k0;
  const f0 = (curFood.f * 9) / k0;
  const c0 = (curFood.c * 4) / k0;
  const out = [];
  for (const f of foodMap.values()) {
    if (!f || f.id === curFood.id) continue;
    if (!(f.kcal > 5)) continue;
    const k = f.kcal;
    const d = Math.abs((f.p * 4) / k - p0) + Math.abs((f.f * 9) / k - f0) + Math.abs((f.c * 4) / k - c0);
    const density = Math.abs(Math.log(k / k0));
    out.push({ food: f, score: d + density * 0.6 });
  }
  out.sort((a, b) => a.score - b.score);
  return out.slice(0, limit).map((x) => x.food);
}
