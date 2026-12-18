/* 我的：资料 / 目标 / 食物库 / 备份 */

import { h, icon, fmt, refresh, toast, openSheet, confirmSheet, todayISO } from '../ui.js';
import {
  S, computeTargets, logTargets, saveFood, exportAll, importAll, markExported,
  daysSinceExport, needsBackup, ACTIVITY, GOALS, setSetting, reloadFoods
} from '../state.js';
import { db, uid } from '../db.js';
import { openCustomFood } from '../sheets.js';

function topbar() {
  return h('div', { class: 'topbar' },
    h('div', { class: 'brand' },
      h('div', { class: 'brand-mark' }, '铁'),
      h('div', null,
        h('div', { class: 'brand-name' }, '我的'),
        h('div', { class: 'brand-sub' }, '参数 · 数据 · 备份')
      )
    )
  );
}

/* ---------- 资料 ---------- */
function openProfileSheet() {
  const p = { ...S.profile };
  const sexSeg = h('div', { class: 'seg' });
  [['m', '男'], ['f', '女']].forEach(([v, l]) => {
    const b = h('button', { class: p.sex === v ? 'on' : '' }, l);
    b.onclick = () => { p.sex = v; [...sexSeg.children].forEach((x) => x.classList.toggle('on', x.textContent === l)); };
    sexSeg.append(b);
  });

  const goalSeg = h('div', { class: 'seg' });
  Object.entries(GOALS).forEach(([k, g]) => {
    const b = h('button', { class: p.goal === k ? 'on' : '' }, g.label);
    b.onclick = () => {
      p.goal = k;
      [...goalSeg.children].forEach((x) => x.classList.toggle('on', x.textContent === g.label));
      rateInput.value = g.rate;
    };
    goalSeg.append(b);
  });

  const num = (v, step = '1') => h('input', { class: 'input', type: 'number', inputmode: 'decimal', step, value: v });
  const ageI = num(p.age), hI = num(p.height, '0.1'), wI = num(p.weight, '0.1'), rI = num(p.rate, '0.05');
  const rateInput = rI;

  const actSel = h('select', { class: 'input' },
    ...ACTIVITY.map((a) => h('option', { value: a.v, selected: a.v === p.activity }, `${a.label} · ${a.hint}（×${a.v}）`))
  );

  const s = openSheet({
    title: '身体参数',
    footer: h('button', {
      class: 'btn',
      onclick: async () => {
        p.age = Number(ageI.value) || 20;
        p.height = Number(hI.value) || 175;
        p.weight = Number(wI.value) || 70;
        p.rate = Number(rI.value) || 0;
        p.activity = Number(actSel.value) || 1.6;
        S.profile = p;
        await setSetting('profile', p);
        const nx = computeTargets(p);
        await logTargets(S.targets, nx, 'recompute');
        S.targets = nx;
        await setSetting('targets', nx);
        s.close();
        toast('已按新参数重算目标');
        refresh();
      }
    }, '保存并重算目标')
  });

  s.body.append(
    h('div', { class: 'hint', style: { marginBottom: '14px' } }, '这些参数只影响初始目标。真正准的数，要靠你两周的实际摄入和体重反推。'),
    h('div', { class: 'field' }, h('label', null, '性别'), sexSeg),
    h('div', { class: 'field-2' },
      h('div', { class: 'field' }, h('label', null, '年龄'), ageI),
      h('div', { class: 'field' }, h('label', null, '身高 cm'), hI)
    ),
    h('div', { class: 'field-2' },
      h('div', { class: 'field' }, h('label', null, '体重 kg'), wI),
      h('div', { class: 'field' }, h('label', null, '目标速率 kg/周'), rI)
    ),
    h('div', { class: 'field' }, h('label', null, '活动量'), actSel),
    h('div', { class: 'field' }, h('label', null, '目标'), goalSeg)
  );
}

function profileCard() {
  const p = S.profile;
  return h('div', { class: 'card', onclick: openProfileSheet, style: { cursor: 'pointer' } },
    h('div', { class: 'card-head' },
      h('div', { class: 'card-title' }, '身体参数'),
      h('div', { class: 'card-sub' }, '点击修改 ›')
    ),
    h('div', { class: 'stat-grid' },
      h('div', { class: 'stat' }, h('div', { class: 'k' }, '身高'), h('div', { class: 'v num' }, p.height, h('span', { class: 'u' }, 'cm'))),
      h('div', { class: 'stat' }, h('div', { class: 'k' }, '体重'), h('div', { class: 'v num' }, p.weight, h('span', { class: 'u' }, 'kg'))),
      h('div', { class: 'stat' }, h('div', { class: 'k' }, '目标'), h('div', { class: 'v' }, GOALS[p.goal]?.label || '增肌')),
      h('div', { class: 'stat' }, h('div', { class: 'k' }, '估算 TDEE'), h('div', { class: 'v num' }, S.targets.tdee, h('span', { class: 'u' }, 'kcal')))
    )
  );
}

/* ---------- 目标 ---------- */
function targetCard() {
  const t = S.targets;
  const mk = (label, key) => {
    const inp = h('input', { class: 'input num', type: 'number', inputmode: 'numeric', value: t[key] });
    return { inp, el: h('div', { class: 'field', style: { marginBottom: '0' } }, h('label', null, label), inp) };
  };
  const kcal = mk('热量 kcal', 'kcal');
  const p = mk('蛋白 g', 'p');
  const f = mk('脂肪 g', 'f');
  const c = mk('碳水 g', 'c');

  return h('div', { class: 'card' },
    h('div', { class: 'card-head' },
      h('div', { class: 'card-title' }, '每日目标'),
      h('div', { class: 'card-sub' }, '可以手动改')
    ),
    kcal.el,
    h('div', { class: 'field-2', style: { gap: '10px', marginTop: '10px' } }, p.el, f.el),
    h('div', { style: { marginTop: '10px' } }, c.el),
    h('div', { class: 'btn-row', style: { marginTop: '14px' } },
      h('button', {
        class: 'btn ghost',
        onclick: async () => {
          const nx = computeTargets(S.profile);
          await logTargets(S.targets, nx, 'recompute');
          S.targets = nx;
          await setSetting('targets', nx);
          toast('已按参数重算');
          refresh();
        }
      }, '按参数重算'),
      h('button', {
        class: 'btn',
        onclick: async () => {
          const nx = {
            ...S.targets,
            kcal: Number(kcal.inp.value) || 0,
            p: Number(p.inp.value) || 0,
            f: Number(f.inp.value) || 0,
            c: Number(c.inp.value) || 0
          };
          const rec = await logTargets(S.targets, nx, 'manual');
          S.targets = nx;
          await setSetting('targets', nx);
          toast(rec ? '目标已保存' : '目标没有变化');
          refresh();
        }
      }, '保存')
    ),
    h('div', { class: 'hint', style: { marginTop: '10px' } },
      `蛋白质建议 1.6–2.2 g/kg（现在 ${(t.p / S.profile.weight).toFixed(1)} g/kg）· 脂肪不低于 ${Math.round(S.profile.weight * 0.7)} g`)
  );
}

/* ---------- 食物库 ---------- */
function openFoodList() {
  const s = openSheet({ title: '食物库 · ' + S.foods.length + ' 条' });
  const search = h('input', {
    class: 'search-input', type: 'text', placeholder: '搜索…',
    oninput: (e) => fill(e.target.value)
  });
  const list = h('div');
  s.body.append(h('div', { class: 'search-wrap' }, icon('search', 17), search), list);

  function fill(q) {
    list.innerHTML = '';
    const key = (q || '').trim().toLowerCase();
    const arr = S.foods.filter((f) => !key || f.name.toLowerCase().includes(key)).slice(0, 300);
    for (const f of arr) {
      list.append(h('div', { class: 'row' },
        h('div', { class: 'row-main' },
          h('div', { class: 'row-title' }, f.name),
          h('div', { class: 'row-sub num' }, `${fmt(f.kcal)} kcal · 蛋 ${fmt(f.p, 1)} · 脂 ${fmt(f.f, 1)} · 碳 ${fmt(f.c, 1)}${f.custom ? ' · 自建' : ''}`)
        ),
        f.custom
          ? h('button', {
              class: 'chev', style: { padding: '6px' },
              onclick: async () => {
                const ok = await confirmSheet('删除这个食物？', f.name + ' 会从食物库移除，已有记录不受影响。', '删除');
                if (!ok) return;
                await db.del('foods', f.id);
                await reloadFoods();
                s.close();
                refresh();
              }
            }, icon('trash', 16))
          : null
      ));
    }
  }
  fill('');
}

/* ---------- 备份 ---------- */
function download(name, text, type = 'application/json') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function doExport() {
  const data = await exportAll();
  const name = `tieshi-${todayISO()}.json`;
  download(name, JSON.stringify(data, null, 1));
  await markExported();
  toast('已导出 ' + name);
  refresh();
}

function doImport() {
  const inp = h('input', { type: 'file', accept: 'application/json,.json', style: { display: 'none' } });
  document.body.append(inp);
  inp.onchange = async () => {
    const file = inp.files && inp.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const obj = JSON.parse(text);
      const ok = await confirmSheet(
        '导入数据？',
        `文件里 ${obj?.data?.entries?.length || 0} 条饮食记录、${obj?.data?.sessions?.length || 0} 次训练。\n点「合并」保留现有数据，点「取消」再选。`,
        '合并导入'
      );
      if (!ok) { inp.remove(); return; }
      await importAll(obj, 'merge');
      toast('导入完成');
      inp.remove();
      refresh();
    } catch (err) {
      toast('导入失败：' + err.message);
      inp.remove();
    }
  };
  inp.click();
}

async function clearAll() {
  const ok = await confirmSheet('清空所有数据？', '饮食、体重、训练记录会全部删除，食物库恢复初始状态。这个操作不可恢复，建议先导出备份。', '全部清空');
  if (!ok) return;
  for (const st of ['foods', 'entries', 'days', 'exercises', 'sessions', 'sets', 'settings']) {
    await db.clear(st);
  }
  location.reload();
}

function dataCard() {
  const n = S.allEntries.length;
  const days = new Set(S.allEntries.map((e) => e.date)).size;
  return h('div', { class: 'card flush' },
    h('div', { style: { padding: '14px 16px 8px' } },
      h('div', { class: 'card-title' }, '数据与备份'),
      h('div', { class: 'card-sub', style: { marginTop: '2px' } },
        `${n} 条饮食 · ${days} 天 · ${S.sessions.length} 次训练`)
    ),
    h('div', { class: 'row', onclick: doExport },
      h('div', { class: 'row-main' },
        h('div', { class: 'row-title' }, '导出备份'),
        h('div', { class: 'row-sub' }, S.meta.lastExport ? `上次导出：${daysSinceExport()} 天前` : '还没导出过，建议每周一次')
      ),
      h('div', { class: 'chev' }, icon('down', 17))
    ),
    h('div', { class: 'row', onclick: doImport },
      h('div', { class: 'row-main' },
        h('div', { class: 'row-title' }, '导入 / 恢复到新手机'),
        h('div', { class: 'row-sub' }, '选一个之前导出的 .json 文件')
      ),
      h('div', { class: 'chev' }, icon('up', 17))
    ),
    h('div', { class: 'row', onclick: clearAll },
      h('div', { class: 'row-main' }, h('div', { class: 'row-title', style: { color: 'var(--red)' } }, '清空所有数据')),
      h('div', { class: 'chev' }, icon('chev', 17))
    )
  );
}

/* ---------- 页面 ---------- */
export async function render() {
  const root = h('div', { class: 'fade-up' });
  root.append(topbar());

  if (needsBackup()) {
    root.append(h('div', { class: 'banner' },
      h('span', null, '超过 7 天没备份了'),
      h('button', { onclick: doExport }, '立即导出')
    ));
  }

  root.append(profileCard());
  root.append(targetCard());

  root.append(h('div', { class: 'card flush' },
    h('div', { class: 'row', onclick: openFoodList },
      h('div', { class: 'row-main' },
        h('div', { class: 'row-title' }, '食物库'),
        h('div', { class: 'row-sub' }, S.foods.length + ' 种 · 含生熟换算，可自建')
      ),
      h('div', { class: 'chev' }, icon('chev', 17))
    ),
    h('div', { class: 'row', onclick: () => openCustomFood(() => refresh()) },
      h('div', { class: 'row-main' },
        h('div', { class: 'row-title' }, '新建自定义食物'),
        h('div', { class: 'row-sub' }, '按每 100g 填，包装食品照标签换算')
      ),
      h('div', { class: 'chev' }, icon('plus', 17))
    )
  ));

  root.append(dataCard());

  root.append(h('div', { class: 'card' },
    h('div', { class: 'card-head' }, h('div', { class: 'card-title' }, '关于')),
    h('div', { class: 'hint' },
      '铁食 v0.2.3 · 本地优先，数据只存在这台手机上。\n',
      '加到桌面：浏览器菜单 →「添加到主屏幕」。\n',
      '安装后断网也能用。'
    )
  ));

  root.append(h('div', { style: { height: '20px' } }));
  return root;
}
