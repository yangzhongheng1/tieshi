/* DOM / 格式化 / 图标 / 弹层 / Toast */

export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'value') el.value = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k in el && typeof v !== 'string') el[k] = v;
      else el.setAttribute(k, v);
    }
  }
  for (const kid of kids.flat(20)) {
    if (kid === null || kid === undefined || kid === false) continue;
    el.appendChild(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

export const $ = (sel, root = document) => root.querySelector(sel);

export function fmt(n, digits = 0) {
  if (!isFinite(n)) return '0';
  return Number(n).toFixed(digits);
}

export function round(n, digits = 0) {
  const f = Math.pow(10, digits);
  return Math.round(n * f) / f;
}

/* ---------- 日期 ---------- */
export function isoOf(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const da = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${da}`;
}
export function todayISO() { return isoOf(new Date()); }
export function addDaysISO(iso, n) {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return isoOf(d);
}
export function diffDays(a, b) {
  return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000);
}
const WD = ['日', '一', '二', '三', '四', '五', '六'];
export function weekday(iso) { return '周' + WD[new Date(iso + 'T12:00:00').getDay()]; }
export function humanDate(iso) {
  const t = todayISO();
  if (iso === t) return '今天';
  if (iso === addDaysISO(t, -1)) return '昨天';
  if (iso === addDaysISO(t, 1)) return '明天';
  const d = new Date(iso + 'T12:00:00');
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return `${sameYear ? '' : d.getFullYear() + '年'}${d.getMonth() + 1}月${d.getDate()}日`;
}
export function shortDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  return `${d.getMonth() + 1}/${d.getDate()}`;
}
export function clock(ts) {
  const d = new Date(ts);
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

/* ---------- 图标 ---------- */
const ICONS = {
  today: '<path d="M4 11h16a8 8 0 0 1-16 0Z"/><path d="M8 7c0-1 1-1.5 1-2.5"/><path d="M12 7c0-1 1-1.5 1-2.5"/><path d="M16 7c0-1 1-1.5 1-2.5"/>',
  train: '<path d="M4 9v6"/><path d="M7 7v10"/><path d="M17 7v10"/><path d="M20 9v6"/><path d="M7 12h10"/>',
  trends: '<path d="M4 19V5"/><path d="M4 19h16"/><path d="M7 15l4-5 3 3 5-7"/>',
  me: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6"/>',
  plan: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 9.5h6"/><path d="M9 13h6"/><path d="M9 16.5h3.5"/>',
  plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  x: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  check: '<path d="M5 13l4 4 10-10"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  left: '<path d="M15 6l-6 6 6 6"/>',
  right: '<path d="M9 6l6 6-6 6"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.2-4.2"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M7 7l1 13h8l1-13"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/>',
  scale: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M8 11a4 4 0 0 1 8 0"/><path d="M12 11l2-2"/>',
  down: '<path d="M12 5v14"/><path d="M6 13l6 6 6-6"/>',
  up: '<path d="M12 19V5"/><path d="M6 11l6-6 6 6"/>'
};

export function icon(name, size = 22) {
  const p = ICONS[name] || '';
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  el.setAttribute('viewBox', '0 0 24 24');
  el.setAttribute('width', size);
  el.setAttribute('height', size);
  el.setAttribute('fill', 'none');
  el.setAttribute('stroke', 'currentColor');
  el.setAttribute('stroke-linecap', 'round');
  el.setAttribute('stroke-linejoin', 'round');
  el.innerHTML = p;
  return el;
}

/* ---------- Toast ---------- */
export function toast(msg, ms = 1900) {  const root = document.getElementById('toast-root');
  const t = h('div', { class: 'toast' }, msg);
  root.appendChild(t);
  setTimeout(() => {
    t.style.transition = 'opacity .25s ease, transform .25s ease';
    t.style.opacity = '0';
    t.style.transform = 'translateY(-6px)';
    setTimeout(() => t.remove(), 260);
  }, ms);
}

/* 触发当前页面重绘（不走 hash） */
export function refresh() {
  document.dispatchEvent(new CustomEvent('app:refresh'));
}

/* ---------- 底部弹层 ---------- */
export function openSheet(opts = {}) {
  const root = document.getElementById('sheet-root');
  const back = h('div', { class: 'sheet-backdrop' });
  const panel = h('div', { class: 'sheet' });
  const head = h('div', { class: 'sheet-head' },
    h('div', { class: 'sheet-title' }, opts.title || ''),
    h('button', { class: 'sheet-close', 'aria-label': '关闭', onclick: () => close() }, icon('x', 18))
  );
  const body = h('div', { class: 'sheet-body' });
  panel.append(h('div', { class: 'sheet-grab' }), head, body);
  if (opts.footer) panel.append(h('div', { class: 'sheet-foot' }, opts.footer));
  root.append(back, panel);
  requestAnimationFrame(() => { back.classList.add('on'); panel.classList.add('on'); });

  let closed = false;
  function close() {
    if (closed) return;
    closed = true;
    back.classList.remove('on');
    panel.classList.remove('on');
    setTimeout(() => { back.remove(); panel.remove(); }, 320);
    if (opts.onClose) opts.onClose();
  }
  back.addEventListener('click', close);
  return { panel, body, head, close, setTitle(t) { head.firstChild.textContent = t; } };
}

/* ---------- 确认框 ---------- */
export function confirmSheet(title, message, okText = '确定', danger = true) {
  return new Promise((resolve) => {
    let done = false;
    const s = openSheet({
      title,
      onClose: () => { if (!done) resolve(false); },
      footer: h('div', { class: 'btn-row' },
        h('button', { class: 'btn ghost', onclick: () => { done = true; resolve(false); s.close(); } }, '取消'),
        h('button', { class: 'btn' + (danger ? ' danger' : ''), onclick: () => { done = true; resolve(true); s.close(); } }, okText)
      )
    });
    s.body.append(h('p', { class: 'dim', style: { margin: '2px 0 6px', fontSize: '13.5px', lineHeight: '1.7' } }, message));
  });
}
