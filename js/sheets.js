/* 各种底部弹层：食物选择 / 自定义食物 / 体重 / 动作选择 / 训练详情 */

import { h, openSheet, toast, confirmSheet, fmt, clock, shortDate, humanDate, icon } from './ui.js';
import {
  S, MEALS, addEntry, updateEntry, delEntry, saveFood, entryMacros,
  saveDay, recentFoods, commonFoods, mealForNow
} from './state.js';
import { uid } from './db.js';

const CATS = ['主食', '肉蛋', '水产', '奶制品', '豆制品', '蔬菜', '水果', '坚果油脂', '补剂', '饮品', '零食外卖', '自定义'];

function stateLabel(f) {
  if (!f) return null;
  if (f.name.includes('（生）') || f.name.includes('(生)')) return '生重';
  if (f.name.includes('（熟）') || f.name.includes('(熟)')) return '熟重';
  return null;
}

function pseudoFood(e) {
  return { id: e.foodId, name: e.name, kcal: e.kcal, p: e.p, f: e.f, c: e.c, fiber: e.fiber || 0, cat: '自定义' };
}

function macroStrip(food, grams) {
  const m = entryMacros(food, grams || 0);
  const cell = (k, v, u, dec) => h('div', { class: 'macro' },
    h('div', { class: 'macro-head' }, h('div', { class: 'macro-name' }, k)),
    h('div', { class: 'macro-val ' + (dec ? '' : '') }, fmt(v, dec ? 1 : 0), h('span', null, u))
  );
  return h('div', { class: 'macros four', style: { marginTop: '4px' } },
    cell('热量', m.kcal, 'kcal', 0),
    cell('蛋白', m.p, 'g', 1),
    cell('脂肪', m.f, 'g', 1),
    cell('碳水', m.c, 'g', 1)
  );
}

/* ============================================================
   食物选择器
   ============================================================ */
export function openFoodPicker(opts = {}) {
  const mealFixed = !!opts.meal;
  let meal = opts.meal || mealForNow();
  const editEntry = opts.entry || null;
  let step = editEntry ? 'detail' : 'list';
  let selected = editEntry ? (S.foodMap.get(editEntry.foodId) || pseudoFood(editEntry)) : null;
  let grams = editEntry ? editEntry.grams : 100;  let mode = 'recent';
  let cat = null;
  let query = '';

  const footer = h('div');
  const s = openSheet({ title: editEntry ? '编辑记录' : '添加到「' + meal + '」', footer });

  function rerender() {
    s.body.innerHTML = '';
    footer.innerHTML = '';
    if (step === 'list') renderList();
    else renderDetail();
  }

  /* ---------- 列表 ---------- */
  let listEl = null;

  function renderList() {
    const search = h('input', {
      class: 'search-input', type: 'text', placeholder: '搜索食物…',
      oninput: (e) => { query = e.target.value; fillList(); }
    });
    const chipRow = h('div', { class: 'chip-scroll' });
    const mk = (label, on, fn) => h('button', { class: 'chip' + (on ? ' on' : ''), onclick: fn }, label);
    chipRow.append(
      mk('最近', mode === 'recent', () => { mode = 'recent'; cat = null; rerender(); }),
      mk('常用', mode === 'common', () => { mode = 'common'; cat = null; rerender(); }),
      mk('全部', mode === 'all', () => { mode = 'all'; cat = null; rerender(); })
    );
    for (const c of CATS) {
      if (c === '自定义') continue;
      if (!S.foods.some((f) => f.cat === c)) continue;
      chipRow.append(mk(c, mode === 'cat' && cat === c, () => { mode = 'cat'; cat = c; rerender(); }));
    }

    listEl = h('div', { style: { marginTop: '4px' } });
    if (!mealFixed && !editEntry) {
      const mrow = h('div', { class: 'chip-scroll', style: { marginBottom: '8px' } });
      MEALS.forEach((m) => {
        mrow.append(h('button', {
          class: 'chip' + (m === meal ? ' on' : ''),
          onclick: () => { meal = m; s.setTitle('添加到「' + meal + '」'); rerender(); }
        }, m));
      });
      s.body.append(h('div', { class: 'tiny', style: { marginBottom: '6px' } }, '加到哪一餐'), mrow);
    }
    s.body.append(
      h('div', { class: 'search-wrap' }, icon('search', 17), search),
      chipRow,
      listEl
    );
    fillList();
    footer.append(h('button', {
      class: 'btn ghost',
      onclick: () => { openCustomFood(() => { rerender(); }); }
    }, '＋ 新建自定义食物'));
  }

  function fillList() {
    if (!listEl) return;
    listEl.innerHTML = '';
    let arr = [];
    if (mode === 'recent') arr = recentFoods(14);
    else if (mode === 'common') arr = commonFoods(14);
    else if (mode === 'cat') arr = S.foods.filter((f) => f.cat === cat);
    else arr = S.foods;

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      arr = S.foods.filter((f) => f.name.toLowerCase().includes(q));
    }
    if (mode === 'recent' && arr.length === 0) {
      listEl.append(h('div', { class: 'hint', style: { padding: '16px 4px' } }, '还没有记录。先切到「全部」或者搜索吧。'));
    }
    if (arr.length === 0 && query) {
      listEl.append(h('div', { class: 'empty', style: { padding: '30px 10px' } },
        h('div', { class: 'empty-ico' }, '🔍'),
        h('h3', null, '没找到「' + query + '」'),
        h('p', null, '可以直接新建一个自定义食物')
      ));
    }
    for (const f of arr) {
      listEl.append(h('div', {
        class: 'row',
        onclick: () => { selected = f; grams = f.serving ? f.serving.grams : 100; step = 'detail'; rerender(); }
      },
        h('div', { class: 'row-main' },
          h('div', { class: 'row-title' }, f.name),
          h('div', { class: 'row-sub' }, `${fmt(f.kcal)} kcal · 蛋 ${fmt(f.p, 1)} / 脂 ${fmt(f.f, 1)} / 碳 ${fmt(f.c, 1)}（每 100g）`)
        ),
        h('div', { class: 'chev' }, icon('chev', 18))
      ));
    }
  }

  /* ---------- 详情 ---------- */
  function renderDetail() {
    const food = selected;
    const pairFood = food.pair ? S.foodMap.get(food.pair) : null;

    const back = h('button', {
      class: 'chip', style: { marginBottom: '10px' },
      onclick: () => {
        if (editEntry) { s.close(); return; }
        step = 'list'; rerender();
      }
    }, editEntry ? '返回' : '‹ 返回列表');

    const title = h('div', {
      style: { fontSize: '22px', fontWeight: '750', letterSpacing: '-.02em', marginBottom: '3px' }
    }, food.name);
    const sub = h('div', { class: 'hint', style: { marginBottom: '14px' } },
      `每 100g：${fmt(food.kcal)} kcal · 蛋白 ${fmt(food.p, 1)}g · 脂肪 ${fmt(food.f, 1)}g · 碳水 ${fmt(food.c, 1)}g`);

    let pairSeg = null;
    if (pairFood && stateLabel(food) && stateLabel(pairFood)) {
      const a = h('button', { class: 'on' }, stateLabel(food));
      const b = h('button', null, stateLabel(pairFood));
      a.onclick = () => { };
      b.onclick = () => {
        grams = Math.round(grams * (food.pairK || 1) * 10) / 10;
        selected = pairFood;
        renderDetail();
      };
      pairSeg = h('div', { class: 'seg', style: { marginBottom: '12px' } }, a, b);
    }

    const input = h('input', {
      class: 'input big', type: 'number', inputmode: 'decimal', min: '0', step: '1',
      value: grams,
      oninput: (e) => {
        grams = Number(e.target.value) || 0;
        preview.replaceChildren(...macroStrip(food, grams).children);
      }
    });

    const preview = macroStrip(food, grams);

    const quick = h('div', { class: 'chip-scroll', style: { marginTop: '10px' } });
    const addQuick = (label, g) => quick.append(h('button', {
      class: 'chip', onclick: () => { grams = g; input.value = g; preview.replaceChildren(...macroStrip(food, g).children); }
    }, label));
    const servings = [];
    if (food.serving) servings.push(food.serving);
    if (Array.isArray(food.servings)) servings.push(...food.servings);
    servings.forEach((sv) => addQuick(sv.label + ' · ' + sv.grams + 'g', sv.grams));
    [50, 100, 150, 200, 250].forEach((g) => addQuick(g + 'g', g));

    s.body.append(back, title, sub);
    if (pairSeg) s.body.append(pairSeg);
    s.body.append(
      h('div', { class: 'field' }, h('label', null, '重量（克）'), input),
      quick,
      h('div', { style: { marginTop: '14px' } }, preview)
    );

    /* footer */
    const saveBtn = h('button', {
      class: 'btn',
      onclick: async () => {
        if (!grams || grams <= 0) { toast('请输入重量'); return; }
        if (editEntry) {
          await updateEntry({
            ...editEntry, grams,
            foodId: food.id, name: food.name,
            kcal: food.kcal, p: food.p, f: food.f, c: food.c, fiber: food.fiber || 0
          });
          toast('已更新');
        } else {
          await addEntry(food, grams, meal);
          const k = Math.round((food.kcal * grams) / 100);
          toast(`${meal} +${k} kcal`);
        }
        if (opts.onSaved) opts.onSaved();
        s.close();
      }
    }, editEntry ? '保存修改' : '添加');

    if (editEntry) {
      footer.append(h('div', { class: 'btn-row' },
        h('button', {
          class: 'btn danger', style: { flex: '0 0 34%' },
          onclick: async () => {
            const ok = await confirmSheet('删除这条记录？', `${editEntry.name} ${editEntry.grams}g，删除后无法恢复。`, '删除');
            if (!ok) return;
            await delEntry(editEntry.id);
            toast('已删除');
            if (opts.onSaved) opts.onSaved();
            s.close();
          }
        }, '删除'),
        saveBtn
      ));
    } else {
      footer.append(saveBtn);
    }
  }

  rerender();
  return s;
}

/* ============================================================
   自定义食物
   ============================================================ */
export function openCustomFood(onDone) {
  const name = h('input', { class: 'input', type: 'text', placeholder: '例如：食堂鸡腿饭' });
  const cat = h('select', { class: 'input' }, ...CATS.map((c) => h('option', { value: c }, c)));
  const num = (ph) => h('input', { class: 'input', type: 'number', inputmode: 'decimal', placeholder: ph });
  const kcal = num('kcal'), p = num('蛋白 g'), f = num('脂肪 g'), c = num('碳水 g'), fiber = num('纤维 g');

  const s = openSheet({
    title: '新建食物',
    footer: h('button', {
      class: 'btn',
      onclick: async () => {
        if (!name.value.trim()) { toast('先起个名字'); return; }
        const food = {
          id: uid('cf'),
          name: name.value.trim(),
          cat: cat.value,
          kcal: Number(kcal.value) || 0,
          p: Number(p.value) || 0,
          f: Number(f.value) || 0,
          c: Number(c.value) || 0,
          fiber: Number(fiber.value) || 0,
          custom: true
        };
        await saveFood(food);
        toast('已加入食物库');
        s.close();
        if (onDone) onDone(food);
      }
    }, '保存到食物库')
  });

  s.body.append(
    h('div', { class: 'hint', style: { marginBottom: '12px' } }, '填「每 100g」的数值。包装食品照着营养标签除以份量就行。'),
    h('div', { class: 'field' }, h('label', null, '名称'), name),
    h('div', { class: 'field' }, h('label', null, '分类'), cat),
    h('div', { class: 'field' }, h('label', null, '热量 kcal / 100g'), kcal),
    h('div', { class: 'field-2' },
      h('div', { class: 'field' }, h('label', null, '蛋白质 g'), p),
      h('div', { class: 'field' }, h('label', null, '脂肪 g'), f)
    ),
    h('div', { class: 'field-2' },
      h('div', { class: 'field' }, h('label', null, '碳水 g'), c),
      h('div', { class: 'field' }, h('label', null, '膳食纤维 g'), fiber)
    )
  );
}

/* ============================================================
   体重
   ============================================================ */
export function openWeightSheet(onDone) {
  const last = S.day.weight || S.profile.weight || 80;
  const val = h('input', { class: 'input big', type: 'number', inputmode: 'decimal', step: '0.1', value: last });
  let cond = S.day.weighCond || '训练后';
  const seg = h('div', { class: 'seg' });
  ['空腹', '餐后', '训练后'].forEach((k) => {
    const b = h('button', { class: k === cond ? 'on' : '' }, k);
    b.onclick = () => {
      cond = k;
      [...seg.children].forEach((x) => x.classList.toggle('on', x.textContent === k));
    };
    seg.append(b);
  });

  const s = openSheet({
    title: '记录体重',
    footer: h('button', {
      class: 'btn',
      onclick: async () => {
        const w = Number(val.value);
        if (!w || w < 20) { toast('体重看起来不对'); return; }
        await saveDay({ weight: w, weighCond: cond });
        toast('已记录 ' + w + ' kg');
        s.close();
        if (onDone) onDone(w);
      }
    }, '保存')
  });

  s.body.append(
    h('div', { class: 'hint', style: { marginBottom: '14px' } },
      '固定条件称重，趋势才准。建议每次都在同一时间、同一台秤、同样的着装。'),
    h('div', { class: 'field' }, h('label', null, '体重 kg'), val),
    h('div', { class: 'field' }, h('label', null, '称重条件'), seg)
  );
}

/* ============================================================
   通用食物搜索（用于替换计划里的食物）
   ============================================================ */
export function openFoodSearch({ title = '选择食物', onPick }) {
  const s = openSheet({ title });
  const search = h('input', {
    class: 'search-input', type: 'text', placeholder: '搜索食物…',
    oninput: (e) => fill(e.target.value)
  });
  const list = h('div');
  s.body.append(h('div', { class: 'search-wrap' }, icon('search', 17), search), list);

  function fill(q) {
    list.innerHTML = '';
    const key = (q || '').trim().toLowerCase();
    const arr = S.foods.filter((f) => !key || f.name.toLowerCase().includes(key)).slice(0, 200);
    for (const f of arr) {
      list.append(h('div', {
        class: 'row',
        onclick: () => { onPick(f); s.close(); }
      },
        h('div', { class: 'row-main' },
          h('div', { class: 'row-title' }, f.name),
          h('div', { class: 'row-sub' }, `${fmt(f.kcal)} kcal · 蛋 ${fmt(f.p, 1)} / 脂 ${fmt(f.f, 1)} / 碳 ${fmt(f.c, 1)}（每 100g）`)
        ),
        h('div', { class: 'chev' }, icon('chev', 18))
      ));
    }
    if (!arr.length) list.append(h('div', { class: 'empty', style: { padding: '26px 10px' } }, h('h3', null, '没找到')));
  }
  fill('');
}

/* ============================================================
   动作选择
   ============================================================ */
export function openExercisePicker(onPick) {
  const s = openSheet({ title: '添加动作' });
  const search = h('input', {
    class: 'search-input', type: 'text', placeholder: '搜索动作…',
    oninput: (e) => fill(e.target.value)
  });
  const list = h('div');
  s.body.append(h('div', { class: 'search-wrap' }, icon('search', 17), search), list);

  function fill(q) {
    list.innerHTML = '';
    const key = (q || '').trim().toLowerCase();
    const arr = S.exercises.filter((e) => !key || e.name.toLowerCase().includes(key));
    let curMuscle = null;
    for (const e of arr) {
      if (e.muscle !== curMuscle) {
        curMuscle = e.muscle;
        list.append(h('div', { class: 'tiny', style: { padding: '14px 4px 6px' } }, curMuscle));
      }
      list.append(h('div', { class: 'row', onclick: () => { onPick(e); s.close(); } },
        h('div', { class: 'row-main' },
          h('div', { class: 'row-title' }, e.name),
          h('div', { class: 'row-sub' }, `${e.equip}${e.compound ? ' · 复合动作' : ''}`)
        ),
        h('div', { class: 'chev' }, icon('plus', 18))
      ));
    }
    if (!arr.length) list.append(h('div', { class: 'empty', style: { padding: '30px 10px' } }, h('h3', null, '没有匹配的动作')));
  }
  fill('');
}

/* ============================================================
   训练详情
   ============================================================ */
export function openSessionDetail(session) {
  const s = openSheet({ title: humanDate(session.date) + ' · ' + session.split });
  const sets = S.sets.filter((x) => x.sessionId === session.id);
  const volume = sets.reduce((a, x) => a + x.weight * x.reps, 0);

  s.body.append(
    h('div', { class: 'stat-grid', style: { marginBottom: '14px' } },
      h('div', { class: 'stat' }, h('div', { class: 'k' }, '总容量'), h('div', { class: 'v' }, (volume / 1000).toFixed(1), h('span', { class: 'u' }, '吨'))),
      h('div', { class: 'stat' }, h('div', { class: 'k' }, '有效组'), h('div', { class: 'v' }, sets.length, h('span', { class: 'u' }, '组'))),
      h('div', { class: 'stat' }, h('div', { class: 'k' }, '时长'), h('div', { class: 'v' }, session.duration || 0, h('span', { class: 'u' }, '分钟'))),
      h('div', { class: 'stat' }, h('div', { class: 'k' }, '主观强度'), h('div', { class: 'v' }, session.rpe || '—'))
    )
  );

  const byEx = new Map();
  for (const x of sets) {
    if (!byEx.has(x.exerciseId)) byEx.set(x.exerciseId, []);
    byEx.get(x.exerciseId).push(x);
  }
  for (const [exId, arr] of byEx) {
    const ex = S.exerciseMap.get(exId);
    arr.sort((a, b) => a.idx - b.idx);
    s.body.append(h('div', { class: 'card' },
      h('div', { class: 'card-head', style: { marginBottom: '8px' } },
        h('div', { class: 'card-title' }, ex ? ex.name : exId),
        h('div', { class: 'card-sub' }, arr.length + ' 组')
      ),
      h('div', { class: 'hint' }, arr.map((x) => `${x.weight}×${x.reps}${x.rpe ? ' @' + x.rpe : ''}`).join('   ·   '))
    ));
  }
  if (session.note) s.body.append(h('div', { class: 'hint' }, '备注：' + session.note));
}
