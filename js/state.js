/* 全局状态 + 数据读写 + 目标计算 */

import { db, uid } from './db.js';
import { SEED_FOODS, SEED_EXERCISES, SPLITS } from './seed.js';
import { todayISO, addDaysISO } from './ui.js';

export const S = {
  date: todayISO(),
  view: 'today',
  profile: null,
  targets: null,
  meta: { lastExport: 0, createdAt: 0 },
  foods: [],
  foodMap: new Map(),
  entries: [],       // 当前日期
  allEntries: [],    // 全部（用于最近/常用）
  day: {},           // 当前日期记录（体重等）
  exercises: [],
  exerciseMap: new Map(),
  sessions: [],
  sets: [],
  active: null,
  planLog: [],
  plan: { active: 'A', overrides: {} }
};

export const DEFAULT_PROFILE = {
  sex: 'm', age: 21, height: 190, weight: 80,
  activity: 1.6, goal: 'bulk', rate: 0.35
};

export const ACTIVITY = [
  { v: 1.35, label: '久坐', hint: '几乎不训练' },
  { v: 1.5, label: '轻度', hint: '每周 1–3 练' },
  { v: 1.6, label: '中度', hint: '每周 4–5 练' },
  { v: 1.75, label: '高度', hint: '每周 6–7 练' }
];

export const MEALS = ['早餐', '午餐', '练前', '练后', '晚餐', '加餐'];
export function mealForNow() {
  const hh = new Date().getHours();
  if (hh < 10) return '早餐';
  if (hh < 14) return '午餐';
  if (hh < 17) return '练前';
  if (hh < 19) return '练后';
  if (hh < 22) return '晚餐';
  return '加餐';
}

export const GOALS = {
  bulk: { label: '增肌', rate: 0.35, protein: 2.1, fatPct: 0.25 },
  cut: { label: '减脂', rate: 0.4, protein: 2.2, fatPct: 0.25 },
  maintain: { label: '维持', rate: 0, protein: 2.0, fatPct: 0.28 }
};

export function computeTargets(p) {
  const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'm' ? 5 : -161);
  const tdee = bmr * p.activity;
  const g = GOALS[p.goal] || GOALS.bulk;
  const rate = p.rate != null ? p.rate : g.rate;
  const delta = (rate * 7700) / 7;
  let kcal = tdee + delta;
  kcal = Math.round(kcal / 10) * 10;
  const pG = Math.round(p.weight * g.protein);
  const fG = Math.round(Math.max((kcal * g.fatPct) / 9, p.weight * 0.7));
  const cG = Math.round(Math.max((kcal - pG * 4 - fG * 9) / 4, 0));
  const fiber = Math.round((kcal / 1000) * 14);
  return { kcal, p: pG, f: fG, c: cG, fiber, tdee: Math.round(tdee), bmr: Math.round(bmr), rate, goal: p.goal };
}

/* 兜底：即使 boot 失败，界面也有可用参数 */
S.profile = { ...DEFAULT_PROFILE };
S.targets = computeTargets(S.profile);

/* ---------- settings ---------- */
async function getSetting(key, def) {
  const r = await db.get('settings', key);
  return r && r.value !== undefined ? r.value : def;
}
export async function setSetting(key, value) {
  await db.put('settings', { key, value });
}

/* ---------- 目标版本记录（干预点） ---------- */
const PLAN_LOG_MAX = 200;

function targetSnapshot(t) {
  return {
    kcal: Number(t && t.kcal) || 0,
    p: Number(t && t.p) || 0,
    f: Number(t && t.f) || 0,
    c: Number(t && t.c) || 0
  };
}

/* kcal/p/f/c 任一真的变了才写一条；返回记录或 null */
export async function logTargets(prev, next, reason = 'manual') {
  const a = targetSnapshot(prev);
  const b = targetSnapshot(next);
  if (a.kcal === b.kcal && a.p === b.p && a.f === b.f && a.c === b.c) return null;
  if (!Array.isArray(S.planLog)) S.planLog = [];
  const rec = { at: Date.now(), date: todayISO(), prev: a, next: b, reason };
  S.planLog.push(rec);
  if (S.planLog.length > PLAN_LOG_MAX) S.planLog = S.planLog.slice(-PLAN_LOG_MAX);
  await setSetting('planLog', S.planLog);
  return rec;
}

/* ---------- 目标公式迁移（v0.2.2：增肌 0.35kg/周、蛋白 2.1g/kg） ---------- */
const TARGET_FORMULA_V = 2;

async function migrateTargetFormula() {
  if ((S.meta.formulaV || 1) >= TARGET_FORMULA_V) return;
  if (S.profile && S.profile.goal === 'bulk' && S.profile.rate === 0.25) {
    S.profile.rate = 0.35;
    await setSetting('profile', S.profile);
  }
  const t = S.targets;
  const oldDefault = t && t.goal === 'bulk' && t.rate === 0.25
    && t.kcal === 3300 && t.p === 152 && t.f === 92 && t.c === 466;
  if (oldDefault) {
    const nx = computeTargets(S.profile);
    await logTargets(t, nx, 'recompute');
    S.targets = nx;
    await setSetting('targets', nx);
  }
  S.meta.formulaV = TARGET_FORMULA_V;
  await setSetting('meta', S.meta);
}

/* ---------- 启动 ---------- */
export async function boot() {
  await ensureSeed();

  const [profile, targets, meta, active, planLog, plan] = await Promise.all([
    getSetting('profile', null),
    getSetting('targets', null),
    getSetting('meta', null),
    getSetting('active', null),
    getSetting('planLog', []),
    getSetting('plan', null)
  ]);

  S.profile = profile || { ...DEFAULT_PROFILE };
  S.targets = targets || computeTargets(S.profile);
  S.meta = meta || { lastExport: 0, createdAt: Date.now() };
  S.active = active || null;
  S.planLog = Array.isArray(planLog) ? planLog : [];
  S.plan = normalizePlan(plan);
  if (!S.meta.createdAt) { S.meta.createdAt = Date.now(); await setSetting('meta', S.meta); }
  await migrateTargetFormula();

  await reloadFoods();
  await reloadTraining();
  await reloadEntries();
  await loadDay(S.date);
}

async function ensureSeed() {
  const foods = await db.all('foods');
  const byId = new Map(foods.map((f) => [f.id, f]));
  const patch = [];
  for (const f of SEED_FOODS) {
    const cur = byId.get(f.id);
    if (!cur) patch.push({ ...f, builtin: true });
    else if (cur.builtin && (cur.v || 1) < (f.v || 1)) patch.push({ ...cur, ...f, builtin: true });
  }
  if (patch.length) await db.bulkPut('foods', patch);

  /* 食物库改版：删除不再保留的内置食物；自定义食物和历史记录不动 */
  const seedIds = new Set(SEED_FOODS.map((f) => f.id));
  const stale = foods.filter((f) => f.builtin && !seedIds.has(f.id)).map((f) => f.id);
  if (stale.length) await Promise.all(stale.map((id) => db.del('foods', id)));

  const ex = await db.all('exercises');
  if (ex.length === 0) {
    await db.bulkPut('exercises', SEED_EXERCISES.map((e) => ({ ...e, builtin: true })));
  }
}

export async function reloadFoods() {
  S.foods = await db.all('foods');
  S.foods.sort((a, b) => a.name.localeCompare(b.name, 'zh'));
  S.foodMap = new Map(S.foods.map((f) => [f.id, f]));
}

export async function reloadTraining() {
  S.exercises = await db.all('exercises');
  S.exerciseMap = new Map(S.exercises.map((e) => [e.id, e]));
  S.sessions = (await db.all('sessions')).sort((a, b) => b.date.localeCompare(a.date) || b.startedAt - a.startedAt);
  S.sets = await db.all('sets');
}

export async function reloadEntries() {
  S.allEntries = await db.all('entries');
  S.allEntries.sort((a, b) => a.ts - b.ts);
}

export async function loadDay(date) {
  S.date = date;
  S.entries = S.allEntries.filter((e) => e.date === date).sort((a, b) => a.ts - b.ts);
  S.day = (await db.get('days', date)) || { date };
}

export async function gotoDate(date) {
  await loadDay(date);
}

/* ---------- 计算 ---------- */
export function entryKcal(e) { return (e.kcal * e.grams) / 100; }
export function entryVal(e, key) { return (e[key] * e.grams) / 100; }

export function totals(entries) {
  const t = { kcal: 0, p: 0, f: 0, c: 0, fiber: 0 };
  for (const e of entries) {
    t.kcal += (e.kcal * e.grams) / 100;
    t.p += (e.p * e.grams) / 100;
    t.f += (e.f * e.grams) / 100;
    t.c += (e.c * e.grams) / 100;
    t.fiber += (e.fiber || 0) * e.grams / 100;
  }
  return t;
}

export function remaining() {
  const t = totals(S.entries);
  const g = S.targets || computeTargets(DEFAULT_PROFILE);
  return {
    kcal: g.kcal - t.kcal, p: g.p - t.p, f: g.f - t.f, c: g.c - t.c,
    pct: g.kcal > 0 ? t.kcal / g.kcal : 0, t
  };
}

export function entryMacros(food, grams) {
  return {
    kcal: (food.kcal * grams) / 100,
    p: (food.p * grams) / 100,
    f: (food.f * grams) / 100,
    c: (food.c * grams) / 100,
    fiber: ((food.fiber || 0) * grams) / 100
  };
}

/* ---------- 饮食记录 ---------- */
export async function addEntry(food, grams, meal, ts) {
  const e = {
    id: uid('en'),
    date: S.date,
    ts: ts || Date.now(),
    meal,
    foodId: food.id,
    name: food.name,
    grams: Number(grams),
    kcal: food.kcal, p: food.p, f: food.f, c: food.c, fiber: food.fiber || 0
  };
  await db.put('entries', e);
  S.allEntries.push(e);
  S.allEntries.sort((a, b) => a.ts - b.ts);
  S.entries = S.allEntries.filter((x) => x.date === S.date).sort((a, b) => a.ts - b.ts);
  return e;
}

export async function updateEntry(entry) {
  await db.put('entries', entry);
  const i = S.allEntries.findIndex((x) => x.id === entry.id);
  if (i >= 0) S.allEntries[i] = entry;
  S.entries = S.allEntries.filter((x) => x.date === S.date).sort((a, b) => a.ts - b.ts);
}

export async function delEntry(id) {
  await db.del('entries', id);
  S.allEntries = S.allEntries.filter((x) => x.id !== id);
  S.entries = S.allEntries.filter((x) => x.date === S.date).sort((a, b) => a.ts - b.ts);
}

export function recentFoods(n = 12) {
  const seen = new Map();
  for (let i = S.allEntries.length - 1; i >= 0; i--) {
    const e = S.allEntries[i];
    if (!seen.has(e.foodId)) seen.set(e.foodId, e);
    if (seen.size >= n) break;
  }
  return [...seen.values()].map((e) => S.foodMap.get(e.foodId)).filter(Boolean);
}

export function commonFoods(n = 12) {
  const since = Date.now() - 30 * 86400000;
  const count = new Map();
  for (const e of S.allEntries) {
    if (e.ts < since) continue;
    count.set(e.foodId, (count.get(e.foodId) || 0) + 1);
  }
  return [...count.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([id]) => S.foodMap.get(id))
    .filter(Boolean);
}

export function searchFoods(q, cat) {
  const key = (q || '').trim().toLowerCase();
  return S.foods.filter((f) => {
    if (cat && cat !== '全部' && f.cat !== cat) return false;
    if (!key) return true;
    return f.name.toLowerCase().includes(key);
  });
}

export async function saveFood(food) {
  await db.put('foods', food);
  await reloadFoods();
}

/* ---------- 体重 / 身体 ---------- */
export async function saveDay(patch) {
  const cur = (await db.get('days', S.date)) || { date: S.date };
  const next = { ...cur, ...patch, date: S.date };
  await db.put('days', next);
  S.day = next;
  return next;
}

export async function allDays() {
  const d = await db.all('days');
  return d.sort((a, b) => a.date.localeCompare(b.date));
}

/* ---------- 训练 ---------- */
export function newActive(splitKey, copyFrom) {
  const exIds = copyFrom
    ? copyFrom.items.map((i) => i.exerciseId)
    : (SPLITS[splitKey]?.exercises || []);
  const items = exIds.map((id) => {
    const ex = S.exerciseMap.get(id);
    const last = lastSetsFor(id);
    const sets = copyFrom
      ? (copyFrom.items.find((x) => x.exerciseId === id)?.sets || []).map((s) => ({ ...s, done: false }))
      : [];
    return {
      exerciseId: id,
      name: ex ? ex.name : id,
      muscle: ex ? ex.muscle : '',
      sets: sets.length ? sets : [{ weight: last[0]?.weight || '', reps: '', rpe: '', done: false }]
    };
  });
  return {
    id: uid('ss'),
    date: todayISO(),
    split: splitKey,
    startedAt: Date.now(),
    items
  };
}

export function lastSetsFor(exerciseId) {
  for (const s of S.sessions) {
    const sets = S.sets.filter((x) => x.sessionId === s.id && x.exerciseId === exerciseId && x.weight > 0);
    if (sets.length) return sets.sort((a, b) => a.idx - b.idx);
  }
  return [];
}

export async function persistActive() {
  await setSetting('active', S.active);
}

export function activeVolume() {
  if (!S.active) return 0;
  let v = 0;
  for (const it of S.active.items) for (const s of it.sets) {
    if (s.done) v += (Number(s.weight) || 0) * (Number(s.reps) || 0);
  }
  return v;
}

export function activeSetCount() {
  if (!S.active) return 0;
  let n = 0;
  for (const it of S.active.items) for (const s of it.sets) if (s.done) n++;
  return n;
}

export async function finishActive(rpe, note) {
  const a = S.active;
  if (!a) return null;
  const endedAt = Date.now();
  const session = {
    id: a.id, date: a.date, split: a.split,
    startedAt: a.startedAt, endedAt,
    duration: Math.round((endedAt - a.startedAt) / 60000),
    rpe: rpe || null, note: note || ''
  };
  const sets = [];
  a.items.forEach((it) => {
    it.sets.forEach((s, idx) => {
      if (!s.done) return;
      sets.push({
        id: uid('st'), sessionId: a.id, date: a.date,
        exerciseId: it.exerciseId, muscle: it.muscle,
        idx, weight: Number(s.weight) || 0, reps: Number(s.reps) || 0,
        rpe: s.rpe ? Number(s.rpe) : null
      });
    });
  });
  await db.put('sessions', session);
  await db.bulkPut('sets', sets);
  S.active = null;
  await setSetting('active', null);
  await reloadTraining();
  return { session, sets };
}

/* 三大项：每个动作记一条重量×次数；同一天共用一个 session */
export async function addStrengthRecord(exerciseId, weight, reps, date) {
  const ex = S.exerciseMap.get(exerciseId);
  if (!ex) throw new Error('动作不存在');
  const w = Number(weight) || 0;
  const r = Number(reps) || 0;
  if (w <= 0 || r <= 0) throw new Error('重量和次数要大于 0');
  const d = date || todayISO();
  const sid = 'strength-' + d;
  const sess = S.sessions.find((s) => s.id === sid);
  if (!sess) {
    await db.put('sessions', {
      id: sid, date: d, split: '力量', startedAt: Date.now(), endedAt: Date.now(),
      duration: 0, rpe: null, note: ''
    });
  }
  const idx = S.sets.filter((s) => s.sessionId === sid && s.exerciseId === exerciseId).length;
  const set = {
    id: uid('st'), sessionId: sid, date: d,
    exerciseId, muscle: ex.muscle || '',
    idx, weight: w, reps: r, rpe: null
  };
  await db.put('sets', set);
  await reloadTraining();
  return set;
}

/* 最近 7 天各肌群有效组数 */
export function weeklyVolume(days = 7) {
  const from = addDaysISO(todayISO(), -(days - 1));
  const map = {};
  for (const s of S.sets) {
    if (s.date < from) continue;
    if (!s.weight || !s.reps) continue;
    map[s.muscle || '其它'] = (map[s.muscle || '其它'] || 0) + 1;
  }
  return map;
}

/* ---------- 饮食计划覆盖 ---------- */
const TPL_IDS = ['A', 'B', 'C', 'D'];

/* 兼容旧格式：{b_oats:{...}} → {A:{b_oats:{...}}} */
function normalizePlan(p) {
  if (!p || typeof p !== 'object') return { active: 'A', overrides: {} };
  const ov = p.overrides && typeof p.overrides === 'object' ? p.overrides : {};
  const keys = Object.keys(ov);
  const isNew = keys.length === 0 || keys.every((k) => TPL_IDS.includes(k));
  const overrides = isNew ? ov : { A: ov };
  const active = TPL_IDS.includes(p.active) ? p.active : 'A';
  return { active, overrides };
}

export async function setPlanActive(id) {
  if (!S.plan) S.plan = { active: 'A', overrides: {} };
  S.plan.active = TPL_IDS.includes(id) ? id : 'A';
  await setSetting('plan', S.plan);
}

export async function setPlanOverride(tplId, slotId, patch) {
  if (!S.plan) S.plan = { active: 'A', overrides: {} };
  if (!S.plan.overrides) S.plan.overrides = {};
  if (!S.plan.overrides[tplId]) S.plan.overrides[tplId] = {};
  const bag = S.plan.overrides[tplId];
  const cur = bag[slotId] || {};
  const next = { ...cur, ...patch };
  for (const k of Object.keys(next)) {
    if (next[k] === null || next[k] === undefined) delete next[k];
  }
  if (Object.keys(next).length === 0) delete bag[slotId];
  else bag[slotId] = next;
  if (Object.keys(bag).length === 0) delete S.plan.overrides[tplId];
  await setSetting('plan', S.plan);
}

export async function resetPlan(tplId) {
  if (!S.plan) S.plan = { active: 'A', overrides: {} };
  if (tplId && S.plan.overrides) delete S.plan.overrides[tplId];
  else S.plan.overrides = {};
  await setSetting('plan', S.plan);
}

/* ---------- 备份 ---------- */
export async function exportAll() {
  const [foods, entries, days, exercises, sessions, sets, settings] = await Promise.all([
    db.all('foods'), db.all('entries'), db.all('days'),
    db.all('exercises'), db.all('sessions'), db.all('sets'), db.all('settings')
  ]);
  return {
    app: 'tieshi', version: 1, exportedAt: new Date().toISOString(),
    data: { foods, entries, days, exercises, sessions, sets, settings }
  };
}

export async function importAll(obj, mode = 'merge') {
  if (!obj || obj.app !== 'tieshi' || !obj.data) throw new Error('文件格式不对');
  const d = obj.data;
  if (mode === 'replace') {
    for (const store of ['foods', 'entries', 'days', 'exercises', 'sessions', 'sets', 'settings']) {
      await db.clear(store);
    }
  }
  for (const store of ['foods', 'entries', 'days', 'exercises', 'sessions', 'sets']) {
    const arr = d[store] || [];
    if (arr.length) await db.bulkPut(store, arr);
  }
  if (d.settings) {
    for (const s of d.settings) {
      if (s.key === 'meta') continue;
      await db.put('settings', s);
    }
  }
  await boot();
}

export async function markExported() {  S.meta.lastExport = Date.now();
  await setSetting('meta', S.meta);
}

export function daysSinceExport() {
  if (!S.meta.lastExport) return 999;
  return Math.floor((Date.now() - S.meta.lastExport) / 86400000);
}

/* 是否需要提醒备份：有数据、且距上次备份（或首条记录）超过 7 天 */
export function needsBackup() {
  if (!S.allEntries.length) return false;
  const ref = S.meta.lastExport || S.allEntries[0].ts;
  return (Date.now() - ref) / 86400000 > 7;
}
