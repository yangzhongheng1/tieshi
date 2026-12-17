/* 入口：路由 / 底部导航 / Service Worker */

import { boot, S } from './state.js';
import { h, icon } from './ui.js';
import * as today from './views/today.js';
import * as plan from './views/plan.js';
import * as train from './views/train.js';
import * as trends from './views/trends.js';
import * as me from './views/me.js';
import { clearRest } from './views/train.js';

const VIEWS = { today, plan, train, trends, me };
const TABS = [
  { k: 'today', label: '今日', ico: 'today' },
  { k: 'plan', label: '计划', ico: 'plan' },
  { k: 'train', label: '训练', ico: 'train' },
  { k: 'trends', label: '趋势', ico: 'trends' },
  { k: 'me', label: '我的', ico: 'me' }
];

let prevView = null;

function renderTabs() {
  const bar = document.getElementById('tabbar');
  bar.innerHTML = '';
  for (const t of TABS) {
    bar.append(h('button', {
      class: 'tab' + (S.view === t.k ? ' on' : ''),
      'aria-label': t.label,
      onclick: () => {
        if (S.view !== t.k) location.hash = '#/' + t.k;
      }
    }, icon(t.ico, 22), h('span', null, t.label)));
  }
}

async function show() {
  const hash = (location.hash || '').replace(/^#\/?/, '') || 'today';
  const next = VIEWS[hash] ? hash : 'today';
  if (prevView && prevView !== next) clearRest();
  prevView = next;
  S.view = next;

  const root = document.getElementById('view');
  root.innerHTML = '';
  try {
    const el = await VIEWS[next].render();
    root.append(el);
  } catch (err) {
    console.error(err);
    root.append(h('div', { class: 'empty', style: { paddingTop: '80px' } },
      h('div', { class: 'empty-ico' }, '⚠️'),
      h('h3', null, '页面出错了'),
      h('p', null, String((err && err.message) || err))
    ));
  }
  renderTabs();
  root.scrollTop = 0;
}

document.addEventListener('app:refresh', () => { show(); });
window.addEventListener('hashchange', () => { show(); });

function isDev() { return /[?&]dev/.test(location.search); }

/* 开发模式：注销 SW 并清掉缓存，避免改代码后看到旧版本 */
async function devKillSW() {
  if (!isDev()) return;
  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      for (const r of regs) await r.unregister();
    }
    if (window.caches) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  } catch (e) { /* ignore */ }
}

function registerSW() {
  if (isDev()) return;
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
  navigator.serviceWorker.register('./sw.js').catch((e) => console.warn('SW 注册失败', e));
}

(async function main() {
  await devKillSW();
  if (!location.hash) history.replaceState(null, '', '#/today');
  try {
    await boot();
  } catch (err) {
    console.error('boot failed', err);
  }
  await show();
  registerSW();
})();
