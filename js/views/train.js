/* 训练：开始 / 记录 / 历史 / 周容量 */

import { h, icon, fmt, humanDate, refresh, toast, openSheet, confirmSheet, shortDate } from '../ui.js';
import {
  S, newActive, persistActive, lastSetsFor, finishActive,
  activeVolume, activeSetCount, weeklyVolume, reloadTraining
} from '../state.js';
import { SPLITS, SPLIT_ORDER } from '../seed.js';
import { openExercisePicker, openSessionDetail } from '../sheets.js';

/* ---------- 休息计时器（全局单例） ---------- */
let rest = null;

export function clearRest() {
  if (rest) {
    clearInterval(rest.timer);
    if (rest.el && rest.el.parentNode) rest.el.remove();
    rest = null;
  }
}

function startRest(sec = 90) {
  clearRest();
  const el = h('div', { class: 'rest-bar' });
  const time = h('div', { class: 'rest-time num' }, '1:30');
  const leave = h('div', null, h('div', { class: 'rest-label' }, '组间休息'), h('div', { style: { fontSize: '11px', color: 'var(--txt-3)' } }, '放松，准备下一组'));
  const skip = h('button', { class: 'chip', onclick: () => clearRest() }, '跳过');
  const add30 = h('button', { class: 'chip', onclick: () => { rest.end += 30000; } }, '+30s');
  el.append(time, leave, h('div', { class: 'rest-actions' }, add30, skip));
  document.body.append(el);

  rest = { end: Date.now() + sec * 1000, el, timer: null };
  const tick = () => {
    if (!rest) return;
    const left = Math.max(0, Math.round((rest.end - Date.now()) / 1000));
    const m = Math.floor(left / 60);
    const s = left % 60;
    time.textContent = m + ':' + String(s).padStart(2, '0');
    if (left <= 0) {
      clearRest();
      if (navigator.vibrate) navigator.vibrate([180, 80, 180]);
      toast('休息结束，下一组');
    }
  };
  tick();
  rest.timer = setInterval(tick, 500);
}

/* ---------- 工具 ---------- */
function sessionOfSplit(split) {
  return S.sessions.find((s) => s.split === split);
}

function copyFromSession(sess) {
  const items = [];
  const map = new Map();
  for (const x of S.sets.filter((s) => s.sessionId === sess.id)) {
    if (!map.has(x.exerciseId)) { map.set(x.exerciseId, []); items.push(x.exerciseId); }
    map.get(x.exerciseId).push({ weight: x.weight, reps: x.reps, rpe: x.rpe || '', done: false });
  }
  return {
    items: items.map((id) => ({ exerciseId: id, sets: map.get(id).sort((a, b) => a.idx - b.idx) }))
  };
}

function persistSoon() {
  clearTimeout(persistSoon.t);
  persistSoon.t = setTimeout(() => { persistActive(); }, 400);
}

/* ---------- 空闲状态 ---------- */
function renderIdle(root) {
  root.append(h('div', { class: 'topbar' },
    h('div', { class: 'brand' },
      h('div', { class: 'brand-mark' }, '铁'),
      h('div', null,
        h('div', { class: 'brand-name' }, '训练'),
        h('div', { class: 'brand-sub' }, '五分化 · 每周 5 练')
      )
    )
  ));

  const start = h('div', { class: 'train-start' });
  for (const k of SPLIT_ORDER) {
    const sp = SPLITS[k];
    const last = sessionOfSplit(k);
    start.append(h('button', {
      class: 'split-btn',
      onclick: () => begin(k)
    },
      h('div', { class: 'split-ico' }, k),
      h('div', { class: 'split-main' },
        h('div', { class: 'split-name' }, k + ' 日'),
        h('div', { class: 'split-sub' }, last ? '上次 ' + shortDate(last.date) + ' · ' + (last.duration || 0) + ' 分钟' : sp.exercises.length + ' 个动作 · 还没练过')
      ),
      h('div', { class: 'chev' }, icon('chev', 18))
    ));
  }

  root.append(h('div', { class: 'section' },
    h('div', { class: 'section-head' }, h('h2', null, '开始今天'), h('div', { class: 'hint' }, '选一个部位')),
    start
  ));

  const lastAny = S.sessions[0];
  if (lastAny) {
    root.append(h('button', {
      class: 'btn ghost', style: { marginBottom: '18px' },
      onclick: () => begin(lastAny.split, lastAny)
    }, icon('down', 17), '复制上次训练（' + lastAny.split + ' · ' + shortDate(lastAny.date) + '）'));
  }

  /* 周容量 */
  const vol = weeklyVolume(7);
  const muscles = SPLIT_ORDER.concat(['核心']);
  const maxV = Math.max(20, ...muscles.map((m) => vol[m] || 0));
  const rows = muscles.map((m) => {
    const v = vol[m] || 0;
    const p = Math.min(1, v / maxV);
    const good = v >= 10 && v <= 22;
    return h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '9px' } },
      h('div', { style: { width: '26px', fontSize: '12.5px', color: 'var(--txt-2)', fontWeight: '600' } }, m),
      h('div', { class: 'bar', style: { flex: '1' } }, h('i', { style: { width: (p * 100).toFixed(0) + '%', background: good ? 'var(--green)' : v > 0 ? 'var(--amber)' : 'rgba(255,255,255,.1)' } })),
      h('div', { class: 'num', style: { width: '44px', textAlign: 'right', fontSize: '12.5px', color: v ? 'var(--txt)' : 'var(--txt-3)', fontWeight: '650' } }, v + ' 组')
    );
  });

  root.append(h('div', { class: 'card' },
    h('div', { class: 'card-head' },
      h('div', { class: 'card-title' }, '本周容量'),
      h('div', { class: 'card-sub' }, '目标 12–20 组 / 肌群')
    ),
    rows
  ));

  /* 历史 */
  if (S.sessions.length) {
    const hist = h('div', { class: 'card flush' });
    hist.append(h('div', { style: { padding: '14px 16px 10px' } }, h('div', { class: 'card-title' }, '训练记录')));
    for (const s of S.sessions.slice(0, 10)) {
      const sets = S.sets.filter((x) => x.sessionId === s.id);
      const vol = sets.reduce((a, x) => a + x.weight * x.reps, 0);
      hist.append(h('div', { class: 'row', onclick: () => openSessionDetail(s) },
        h('div', { class: 'row-main' },
          h('div', { class: 'row-title' }, s.split + ' 日'),
          h('div', { class: 'row-sub' }, humanDate(s.date) + ' · ' + sets.length + ' 组 · ' + (vol / 1000).toFixed(1) + ' 吨')
        ),
        h('div', { class: 'row-val num' }, (s.duration || 0) + '′')
      ));
    }
    root.append(hist);
  }
}

function begin(split, copySession) {
  clearRest();
  S.active = newActive(split, copySession ? copyFromSession(copySession) : null);
  persistActive();
  refresh();
}

/* ---------- 进行中 ---------- */
function renderActive(root) {
  const a = S.active;
  const elapsed = Math.max(0, Math.round((Date.now() - a.startedAt) / 60000));

  root.append(h('div', { class: 'topbar' },
    h('div', { class: 'brand' },
      h('div', { class: 'brand-mark' }, '铁'),
      h('div', null,
        h('div', { class: 'brand-name' }, a.split + ' 日'),
        h('div', { class: 'brand-sub' }, '已练 ' + elapsed + ' 分钟 · ' + activeSetCount() + ' 组')
      )
    ),
    h('button', { class: 'chip on', onclick: () => askFinish() }, '结束')
  ));

  a.items.forEach((it, i) => root.append(exerciseCard(it, i)));

  root.append(h('button', {
    class: 'btn ghost', style: { marginTop: '4px' },
    onclick: () => openExercisePicker((ex) => {
      const last = lastSetsFor(ex.id);
      S.active.items.push({
        exerciseId: ex.id, name: ex.name, muscle: ex.muscle,
        sets: [{ weight: last[0]?.weight || '', reps: '', rpe: '', done: false }]
      });
      persistActive();
      refresh();
    })
  }, icon('plus', 18), '添加动作'));

  root.append(h('div', { style: { height: '10px' } }));
  root.append(h('button', { class: 'btn', onclick: () => askFinish() }, '完成训练'));
}

function exerciseCard(it, i) {
  const ex = S.exerciseMap.get(it.exerciseId);
  const last = lastSetsFor(it.exerciseId);
  const lastStr = last.length ? last.map((x) => `${x.weight}×${x.reps}`).join('  ') : '首次';

  const head = h('div', { class: 'ex-head' },
    h('div', null,
      h('div', { class: 'ex-name' }, it.name),
      h('div', { class: 'ex-last' }, '上次 ' + lastStr)
    ),
    h('button', {
      class: 'ex-more',
      onclick: async () => {
        const ok = await confirmSheet('移除这个动作？', it.name + ' 下已记录的组会被一起删掉。', '移除');
        if (!ok) return;
        S.active.items.splice(i, 1);
        persistActive();
        refresh();
      }
    }, icon('trash', 17))
  );

  const grid = h('div', null,
    h('div', { class: 'set-head' },
      h('div', null, '#'), h('div', null, '重量 kg'), h('div', null, '次数'), h('div', null, 'RPE'), h('div', null, '')
    )
  );

  it.sets.forEach((s, j) => {
    const row = h('div', { class: 'set-row' + (s.done ? ' done' : '') });
    const w = h('input', {
      class: 'set-cell num', type: 'number', inputmode: 'decimal', placeholder: '0', value: s.weight,
      oninput: (e) => { s.weight = e.target.value; persistSoon(); }
    });
    const r = h('input', {
      class: 'set-cell num', type: 'number', inputmode: 'numeric', placeholder: '0', value: s.reps,
      oninput: (e) => { s.reps = e.target.value; persistSoon(); }
    });
    const p = h('input', {
      class: 'set-cell num', type: 'number', inputmode: 'decimal', placeholder: '—', value: s.rpe,
      oninput: (e) => { s.rpe = e.target.value; persistSoon(); }
    });
    const check = h('button', {
      class: 'set-check' + (s.done ? ' on' : ''),
      onclick: () => {
        if (!s.done && (!s.weight || !s.reps)) { toast('先填重量和次数'); return; }
        s.done = !s.done;
        if (s.done) startRest(90);
        persistActive();
        refresh();
      }
    }, icon('check', 17));

    row.append(
      h('div', { class: 'set-idx', onclick: () => {
        if (it.sets.length <= 1) return;
        it.sets.splice(j, 1);
        persistActive();
        refresh();
      } }, String(j + 1)),
      w, r, p, check
    );
    grid.append(row);
  });

  grid.append(h('button', {
    class: 'add-set',
    onclick: () => {
      const prev = it.sets[it.sets.length - 1];
      it.sets.push({ weight: prev ? prev.weight : '', reps: prev ? prev.reps : '', rpe: '', done: false });
      persistActive();
      refresh();
    }
  }, '＋ 加一组'));

  return h('div', { class: 'ex-card' }, head, grid);
}

function askFinish() {
  let rpe = 8;
  const seg = h('div', { class: 'seg' });
  [6, 7, 8, 9, 10].forEach((v) => {
    const b = h('button', { class: v === rpe ? 'on' : '' }, String(v));
    b.onclick = () => { rpe = v; [...seg.children].forEach((x) => x.classList.toggle('on', x.textContent === String(v))); };
    seg.append(b);
  });
  const note = h('input', { class: 'input', type: 'text', placeholder: '状态、疼痛、换动作…（可空）' });

  const s = openSheet({
    title: '完成训练',
    footer: h('div', { class: 'btn-row' },
      h('button', { class: 'btn ghost', style: { flex: '0 0 34%' }, onclick: () => s.close() }, '取消'),
      h('button', {
        class: 'btn',
        onclick: async () => {
          if (activeSetCount() === 0) { toast('一组都没勾，先记录再结束'); return; }
          const vol = activeVolume();
          const n = activeSetCount();
          await finishActive(rpe, note.value.trim());
          s.close();
          clearRest();
          toast(`已保存 · ${n} 组 · ${(vol / 1000).toFixed(1)} 吨`);
          refresh();
        }
      }, '保存')
    )
  });
  s.body.append(
    h('div', { class: 'stat-grid', style: { marginBottom: '14px' } },
      h('div', { class: 'stat' }, h('div', { class: 'k' }, '有效组'), h('div', { class: 'v' }, activeSetCount())),
      h('div', { class: 'stat' }, h('div', { class: 'k' }, '总容量'), h('div', { class: 'v' }, (activeVolume() / 1000).toFixed(1), h('span', { class: 'u' }, '吨')))
    ),
    h('div', { class: 'field' }, h('label', null, '今天整体有多累'), seg),
    h('div', { class: 'field' }, h('label', null, '备注'), note)
  );
}

export async function render() {
  const root = h('div', { class: 'fade-up' });
  if (S.active) renderActive(root);
  else renderIdle(root);
  return root;
}
