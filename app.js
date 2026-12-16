'use strict';

/* ================= Утиліти ================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const NF = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 2 });
const NF0 = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 2, useGrouping: false });
const r2 = x => Math.round((+x || 0) * 100) / 100;
const fmtN = x => NF.format(r2(x));
const fmtIn = x => NF0.format(r2(x));
const num = v => { const x = parseFloat(String(v).replace(/\s/g, '').replace(',', '.')); return Number.isFinite(x) ? x : 0; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const signed = x => (x > 0 ? '+' : '−') + fmtN(Math.abs(x));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const norm = s => String(s).toLowerCase().replace(/[’'ʼ`]/g, '').replace(/ё/g, 'е');

const dstr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => dstr(new Date());
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return dstr(d); };
const weekStart = s => addDays(s, -((parseD(s).getDay() + 6) % 7));
const fmtLong = s => parseD(s).toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long' });
const fmtDate = s => parseD(s).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: parseD(s).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
const fmtDM = s => { const d = parseD(s); return pad(d.getDate()) + '.' + pad(d.getMonth() + 1); };
const fmtDur = ms => { const m = Math.max(0, Math.round(ms / 60000)); const h = Math.floor(m / 60); return h ? `${h} год ${m % 60} хв` : `${m} хв`; };
const fmtClock = s => `${Math.floor(s / 60)}:${pad(s % 60)}`;
const plural = (n, one, few, many) => { const a = Math.abs(n) % 100, b = a % 10; return `${n} ${a > 10 && a < 20 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many}`; };
const fmtVol = v => v >= 1000 ? fmtN(v / 1000) + ' т' : fmtN(v) + ' кг';

/* ================= Іконки ================= */
const ic = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  cal: ic('<rect x="3" y="4.5" width="18" height="16.5" rx="3"/><path d="M8 2.5v4M16 2.5v4M3 10h18"/>'),
  list: ic('<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 8h6M9 12h6M9 16h4"/>'),
  dumb: ic('<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>'),
  chart: ic('<path d="M5 20V11M11 20V5M17 20v-6M3 20h18"/>'),
  gear: ic('<circle cx="12" cy="12" r="3"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>'),
  back: ic('<path d="M15 18l-6-6 6-6"/>'),
  right: ic('<path d="M9 18l6-6-6-6"/>'),
  plus: ic('<path d="M12 5v14M5 12h14"/>'),
  more: ic('<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>'),
  check: ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  x: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
  timer: ic('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.5l2.5 2M9.5 2.5h5"/>'),
  play: ic('<path d="M7.5 5v14l11-7z"/>'),
  star: ic('<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>'),
  search: ic('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
  edit: ic('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
  sort: ic('<path d="M7 4v16M3.5 7.5L7 4l3.5 3.5M17 20V4M13.5 16.5L17 20l3.5-3.5"/>'),
  trophy: ic('<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20.5h7M10 17h4"/>'),
};

/* ================= Дані ================= */
const DB_KEY = 'trenlog.v1';
const defaultSettings = () => ({ rest: 90, step: 2.5, sound: true, vibrate: true, wake: true });
const defaultDb = () => ({ version: 1, customExercises: [], templates: [], workouts: [], favorites: [], settings: defaultSettings(), timer: null });
function normalizeDb(d) {
  const base = defaultDb();
  return Object.assign(base, d, { settings: Object.assign(defaultSettings(), d.settings || {}) });
}
function loadDb() {
  try { const d = JSON.parse(localStorage.getItem(DB_KEY)); if (d && d.version) return normalizeDb(d); } catch (e) { /* пошкоджені дані */ }
  return defaultDb();
}
let db = loadDb();
function save() {
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
  catch (e) { toast('Не вдалося зберегти дані на пристрої'); }
}

const TYPES = {
  w: { wl: 'кг', rl: 'повт', wlong: 'Вага, кг', rlong: 'Повтори', ws: 'кг', rs: 'п', label: 'Вага × повтори' },
  b: { wl: '+кг', rl: 'повт', wlong: 'Дод. вага, кг', rlong: 'Повтори', ws: 'кг', rs: 'п', label: 'Власна вага' },
  t: { wl: 'кг', rl: 'сек', wlong: 'Вага, кг', rlong: 'Час, сек', ws: 'кг', rs: 'с', label: 'На час' },
  c: { wl: 'км', rl: 'хв', wlong: 'Дистанція, км', rlong: 'Час, хв', ws: 'км', rs: 'хв', label: 'Кардіо' },
};
const BUILTIN = EXERCISE_DATA.map(([id, name, group, type]) => ({ id, name, group, type }));
const BUILTIN_MAP = Object.fromEntries(BUILTIN.map(e => [e.id, e]));
const allEx = () => BUILTIN.concat(db.customExercises.filter(e => !e.deleted));
const getEx = id => BUILTIN_MAP[id] || db.customExercises.find(e => e.id === id) || { id, name: 'Невідома вправа', group: 'Інше', type: 'w' };
const getW = id => db.workouts.find(w => w.id === id);
const getT = id => db.templates.find(t => t.id === id);
const cont = (kind, id) => kind === 'w' ? getW(id) : getT(id);
const findItem = (kind, id, itemId) => { const c = cont(kind, id); return c ? c.items.find(i => i.id === itemId) : null; };

function stepFor(type, f) {
  if (f === 'w') return type === 'c' ? 0.5 : db.settings.step;
  if (f === 'r') return type === 't' ? 5 : 1;
  return 1;
}
function defaultSets(type) {
  const m = { w: [3, 20, 10], b: [3, 0, 10], t: [3, 0, 30], c: [1, 0, 20] }[type] || [3, 20, 10];
  return Array.from({ length: m[0] }, () => ({ w: m[1], r: m[2] }));
}

function setStr(s, type) {
  if (type === 'c') return `${fmtN(s.w)} км/${fmtN(s.r)} хв`;
  if (type === 't') return (s.w ? fmtN(s.w) + 'кг×' : '') + fmtN(s.r) + 'с';
  if (type === 'b') return (s.w ? '+' + fmtN(s.w) + '×' : '') + fmtN(s.r);
  return fmtN(s.w) + '×' + fmtN(s.r);
}
function setsSummary(sets, type, tpl = false) {
  if (!sets || !sets.length) return 'без підходів';
  const a = sets[0];
  const same = sets.every(s => s.w === a.w && s.r === a.r);
  if (same) {
    const n = sets.length;
    if (type === 'c') return (n > 1 ? n + ' × ' : '') + setStr(a, type);
    const reps = fmtN(a.r) + (type === 't' ? ' с' : '');
    const wt = type === 'w' ? (a.w || !tpl ? ` · ${fmtN(a.w)} кг` : ' · вага з мин. разу') : a.w ? ` · +${fmtN(a.w)} кг` : '';
    return `${n} × ${reps}${wt}`;
  }
  if (type !== 'c' && sets.every(s => s.w === a.w)) {
    const reps = sets.map(s => fmtN(s.r) + (type === 't' ? 'с' : '')).join(', ');
    if (type === 'w') return a.w || !tpl ? `${fmtN(a.w)} кг: ${reps}` : `${reps} · вага з мин. разу`;
    return a.w ? `+${fmtN(a.w)} кг: ${reps}` : reps;
  }
  return sets.map(s => setStr(s, type)).join(', ');
}

/* --- історія --- */
const countedSets = (w, it) => w.finishedAt ? it.sets : it.sets.filter(s => s.done);
function sortedDone() {
  return db.workouts.filter(w => w.finishedAt).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.startedAt - b.startedAt);
}
function exHistory(exId) {
  const out = [];
  for (const w of sortedDone()) {
    let entry = null;
    for (const it of w.items) {
      if (it.exId !== exId || !it.sets.length) continue;
      if (!entry) { entry = { date: w.date, wid: w.id, sets: [] }; out.push(entry); }
      entry.sets.push(...it.sets);
    }
  }
  return out;
}
function lastMap() {
  const m = {};
  for (const w of sortedDone()) for (const it of w.items) if (it.sets.length) m[it.exId] = { date: w.date, wid: w.id, sets: it.sets };
  return m;
}
function lastPerf(exId, excludeWid) {
  const list = sortedDone();
  for (let i = list.length - 1; i >= 0; i--) {
    const w = list[i];
    if (w.id === excludeWid) continue;
    const it = w.items.find(x => x.exId === exId && x.sets.length);
    if (it) return { date: w.date, wid: w.id, sets: it.sets };
  }
  return null;
}
function recentExIds() {
  const seen = []; const list = sortedDone().concat(db.workouts.filter(w => !w.finishedAt));
  for (let i = list.length - 1; i >= 0 && seen.length < 20; i--) for (const it of list[i].items) if (!seen.includes(it.exId)) seen.push(it.exId);
  return seen;
}
function wVolume(w) {
  let v = 0;
  for (const it of w.items) { const t = getEx(it.exId).type; if (t !== 'w' && t !== 'b') continue; for (const s of countedSets(w, it)) v += s.w * s.r; }
  return v;
}
const e1rm = s => s.r <= 0 ? 0 : s.r === 1 ? s.w : s.w * (1 + s.r / 30);
const METRICS = {
  maxW: { label: 'Макс. вага', unit: 'кг', f: s => Math.max(...s.map(x => x.w)) },
  e1rm: { label: '1ПМ (розрах.)', unit: 'кг', f: s => r2(Math.max(...s.map(e1rm))) },
  volume: { label: "Об'єм", unit: 'кг', f: s => s.reduce((a, x) => a + x.w * x.r, 0) },
  maxR: { label: 'Макс. повторів', unit: 'повт', f: s => Math.max(...s.map(x => x.r)) },
  totalR: { label: 'Всього повторів', unit: 'повт', f: s => s.reduce((a, x) => a + x.r, 0) },
  addW: { label: 'Дод. вага', unit: 'кг', f: s => Math.max(...s.map(x => x.w)) },
  maxT: { label: 'Макс. час', unit: 'с', f: s => Math.max(...s.map(x => x.r)) },
  dist: { label: 'Дистанція', unit: 'км', f: s => s.reduce((a, x) => a + x.w, 0) },
  time: { label: 'Час', unit: 'хв', f: s => s.reduce((a, x) => a + x.r, 0) },
};
const METRICS_BY_TYPE = { w: ['maxW', 'e1rm', 'volume'], b: ['maxR', 'totalR', 'addW'], t: ['maxT'], c: ['dist', 'time'] };

/* --- зміни відносно шаблону --- */
function diffHtml(it, i, type) {
  if (!it.tplSets) return '';
  const t = it.tplSets[i], s = it.sets[i];
  if (!s) return '';
  if (!t) return '<span class="bdg new">новий</span>';
  const T = TYPES[type], out = [];
  if (s.w !== t.w && !(type === 'w' && !t.w)) out.push(`<span class="bdg ${s.w > t.w ? 'up' : 'dn'}">${signed(s.w - t.w)}${T.ws}</span>`);
  if (s.r !== t.r) out.push(`<span class="bdg ${s.r > t.r ? 'up' : 'dn'}">${signed(s.r - t.r)}${T.rs}</span>`);
  return out.join('');
}
function changeSummary(it, type) {
  if (!it.tplSets) return 'додано, не з шаблону';
  const T = TYPES[type], parts = [];
  const n = Math.min(it.sets.length, it.tplSets.length);
  const dw = [], dr = [];
  for (let i = 0; i < n; i++) { dw.push(type === 'w' && !it.tplSets[i].w ? 0 : r2(it.sets[i].w - it.tplSets[i].w)); dr.push(r2(it.sets[i].r - it.tplSets[i].r)); }
  const fmtArr = (arr, unit) => arr.every(x => x === arr[0]) ? `${signed(arr[0])} ${unit}` : arr.map((x, i) => x ? `${i + 1}-й підх. ${signed(x)} ${unit}` : '').filter(Boolean).join(', ');
  if (dw.some(x => x)) parts.push(fmtArr(dw, T.ws));
  if (dr.some(x => x)) parts.push(fmtArr(dr, T.rl));
  const dn = it.sets.length - it.tplSets.length;
  if (dn) parts.push(`${signed(dn)} підх.`);
  return parts.join(', ');
}
function workoutChanges(w) {
  const out = [];
  for (const it of w.items) { const e = getEx(it.exId); const c = changeSummary(it, e.type); if (c) out.push(`${e.name}: ${c}`); }
  const skipped = (w.tplExIds || []).filter(id => !w.items.some(i => i.exId === id));
  if (skipped.length) out.push('пропущено: ' + skipped.map(id => getEx(id).name).join(', '));
  return out;
}

/* ================= Навігація ================= */
const ui = { tab: 'diary', date: today(), stack: [], pickF: 'all', pickSearch: '', exF: 'all', exSearch: '', progM: 'count' };
const SHEETS_T = ['picker', 'config', 'start', 'actions', 'customEx', 'exInfo', 'reorder'];
const isSheet = v => SHEETS_T.includes(v.type);
const topV = () => ui.stack[ui.stack.length - 1];
const popWaiters = [];

function push(v) { history.pushState({ n: ui.stack.length + 1 }, ''); ui.stack.push(v); render(); }
function replaceTop(v) { if (ui.stack.length) ui.stack[ui.stack.length - 1] = v; else return push(v); render(); }
function goBack(n = 1) {
  return new Promise(res => {
    n = Math.min(n, ui.stack.length);
    if (n <= 0) { res(); return; }
    popWaiters.push(res);
    history.go(-n);
  });
}
function closeSheets() {
  let n = 0;
  for (let i = ui.stack.length - 1; i >= 0 && isSheet(ui.stack[i]); i--) n++;
  return goBack(n);
}
window.addEventListener('popstate', e => {
  const n = (e.state && e.state.n) || 0;
  if (ui.stack.length > n) ui.stack.length = n;
  render();
  popWaiters.splice(0).forEach(f => f());
});

/* ================= Рендер ================= */
const scrollMem = {};
let lastKeys = {};

function render() {
  const view = $('#view');
  const sc = $('.scroll', view), sb = $('.sheet-body', view);
  if (sc && lastKeys.page) scrollMem[lastKeys.page] = sc.scrollTop;
  if (sb && lastKeys.sheet) scrollMem[lastKeys.sheet] = sb.scrollTop;

  const st = ui.stack;
  let pi = st.length - 1;
  while (pi >= 0 && isSheet(st[pi])) pi--;
  const page = pi >= 0 ? st[pi] : null;
  const sheet = st.length - 1 > pi ? st[st.length - 1] : null;

  let html = '<div class="screen">' + (page ? PAGES[page.type](page) : TABS[ui.tab]() + renderTabbar()) + '</div>';
  const pk = page ? page.type + ':' + (page.id || '') : 'tab:' + ui.tab;
  const sk = sheet ? sheet.type + ':' + (sheet.exId || sheet.id || '') : null;
  if (sheet) html += `<div class="sheet-bg${sk !== lastKeys.sheet ? ' anim' : ''}" data-a="back"></div>` + SHEETS[sheet.type](sheet).replace('class="sheet', `class="sheet${sk !== lastKeys.sheet ? ' anim' : ''}`);
  view.innerHTML = html;
  document.body.classList.toggle('with-tabs', !page);

  const nsc = $('.scroll', view), nsb = $('.sheet-body', view);
  if (nsc) nsc.scrollTop = scrollMem[pk] || 0;
  if (nsb) nsb.scrollTop = scrollMem[sk] || 0;
  lastKeys = { page: pk, sheet: sk };
  bindCharts();
  syncWake();
  tick();
}

function hdr(title, { back = false, sub = '', right = '' } = {}) {
  return `<header class="top">${back ? `<button class="icon-btn" data-a="back" aria-label="Назад">${I.back}</button>` : ''}<div class="top-title"><h1>${title}</h1>${sub ? `<small>${sub}</small>` : ''}</div><div class="top-right">${right}</div></header>`;
}
const sheetWrap = (inner, cls = '') => `<div class="sheet ${cls}" role="dialog" aria-modal="true">${inner}</div>`;

function renderTabbar() {
  const tabs = [['diary', 'Щоденник', I.cal], ['templates', 'Шаблони', I.list], ['exercises', 'Вправи', I.dumb], ['progress', 'Прогрес', I.chart]];
  return `<nav class="tabs">${tabs.map(([k, l, i]) => `<button class="tab${ui.tab === k ? ' on' : ''}" data-a="tab" data-k="${k}">${i}<span>${l}</span></button>`).join('')}</nav>`;
}

/* ---------- Щоденник ---------- */
function renderDiary() {
  const d = ui.date, t = today();
  const mon = weekStart(d);
  const has = new Set(db.workouts.map(w => w.date));
  const DN = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
  const strip = DN.map((n, i) => {
    const x = addDays(mon, i);
    return `<button class="day${x === d ? ' on' : ''}${x === t ? ' today' : ''}" data-a="setDate" data-d="${x}"><small>${n}</small><b>${parseD(x).getDate()}</b><i class="${has.has(x) ? 'dot' : ''}"></i></button>`;
  }).join('');
  const rel = d === t ? 'Сьогодні' : d === addDays(t, -1) ? 'Вчора' : d === addDays(t, 1) ? 'Завтра' : '';
  const long = cap(fmtLong(d));
  const active = db.workouts.filter(w => !w.finishedAt && w.date !== d);
  const list = db.workouts.filter(w => w.date === d).sort((a, b) => a.startedAt - b.startedAt);

  let body = `<div class="datebar"><button class="icon-btn" data-a="shiftDate" data-n="-1" aria-label="Попередній день">${I.back}</button>
    <button class="date-title" data-a="pickDate"><b>${rel || long}</b>${rel ? `<small>${long}</small>` : ''}</button>
    <button class="icon-btn" data-a="shiftDate" data-n="1" aria-label="Наступний день">${I.right}</button></div>
    <div class="week">${strip}</div>`;
  if (d !== t) body += `<button class="link center-block" data-a="setDate" data-d="${t}">↩ До сьогодні</button>`;
  body += active.map(w => `<button class="banner" data-a="openW" data-id="${w.id}"><span class="pulse"></span><span class="banner-txt"><b>Триває: ${esc(w.name)}</b><small>${fmtDM(w.date)} · ${fmtDur(Date.now() - w.startedAt)}</small></span><span class="banner-go">Продовжити</span></button>`).join('');

  if (list.length) {
    const vol = list.reduce((a, w) => a + wVolume(w), 0);
    const sets = list.reduce((a, w) => a + w.items.reduce((b, it) => b + countedSets(w, it).length, 0), 0);
    body += `<div class="daysum"><span><b>${list.length}</b> трен.</span><span><b>${sets}</b> підх.</span>${vol ? `<span><b>${fmtVol(vol)}</b> об'єм</span>` : ''}</div>`;
    body += list.map(workoutCard).join('');
  } else {
    body += `<div class="empty">${I.dumb}<p>Немає тренувань за цей день</p></div>`;
  }
  body += `<button class="btn primary big" data-a="startSheet">${I.plus} Почати тренування</button>`;
  return hdr('Щоденник', { right: `<button class="icon-btn" data-a="openSettings" aria-label="Налаштування">${I.gear}</button>` }) + `<main class="scroll">${body}</main>`;
}

function workoutCard(w) {
  const tpl = w.templateId && getT(w.templateId);
  const sets = w.items.reduce((a, it) => a + countedSets(w, it).length, 0);
  const vol = wVolume(w);
  const dur = w.finishedAt ? w.finishedAt - w.startedAt : 0;
  const status = w.finishedAt ? (dur > 0 && dur < 6 * 3600e3 ? fmtDur(dur) : 'завершено') : '<span class="live-txt">● триває</span>';
  const lines = w.items.map(it => {
    const e = getEx(it.exId);
    const ch = w.templateId ? changeSummary(it, e.type) : '';
    return `<li><span>${esc(e.name)}</span><small>${esc(setsSummary(it.sets, e.type))}</small>${ch ? `<em class="chg">≠ шаблон: ${esc(ch)}</em>` : ''}</li>`;
  }).join('');
  const skipped = (w.tplExIds || []).filter(id => !w.items.some(i => i.exId === id)).map(id => getEx(id).name);
  return `<div class="card wcard" role="button" tabindex="0" data-a="openW" data-id="${w.id}">
    <div class="wc-head"><b>${esc(w.name)}</b><span class="muted">${status}</span></div>
    ${w.templateId ? `<div class="tag">${I.list}<span>шаблон «${esc(tpl ? tpl.name : 'видалений')}»</span></div>` : ''}
    <div class="wc-stats"><span>${w.items.length} впр.</span><span>${sets} підх.</span>${vol ? `<span>${fmtVol(vol)}</span>` : ''}</div>
    ${lines ? `<ul class="wc-list">${lines}</ul>` : ''}
    ${skipped.length ? `<div class="chg">Пропущено з шаблону: ${esc(skipped.join(', '))}</div>` : ''}</div>`;
}

/* ---------- Тренування ---------- */
function renderWorkout(v) {
  const w = getW(v.id);
  if (!w) return hdr('Тренування', { back: true }) + '<main class="scroll"></main>';
  const tpl = w.templateId && getT(w.templateId);
  const live = !w.finishedAt;
  const sub = `${fmtDM(w.date)} · ${live ? `<span id="elapsed" data-start="${w.startedAt}">${fmtDur(Date.now() - w.startedAt)}</span>` : 'завершено'}`;
  const right = (w.items.length > 1 ? `<button class="icon-btn" data-a="reorder" data-kind="w" data-id="${w.id}" aria-label="Змінити порядок вправ">${I.sort}</button>` : '') + `<button class="icon-btn" data-a="timerStart" aria-label="Таймер відпочинку">${I.timer}</button><button class="icon-btn" data-a="wMenu" data-id="${w.id}" aria-label="Меню">${I.more}</button>`;
  let body = '';
  if (w.templateId) body += `<div class="note">${I.list}<span>За шаблоном «${esc(tpl ? tpl.name : 'видалений')}». Змінюйте вагу й повтори як завгодно — шаблон залишиться незмінним, а відмінності буде позначено.</span></div>`;
  body += w.items.map((it, idx) => itemCard('w', w, it, idx)).join('') || `<div class="empty">${I.dumb}<p>Додайте першу вправу з переліку</p></div>`;
  body += `<button class="btn big" data-a="addEx" data-kind="w" data-id="${w.id}">${I.plus} Додати вправу</button>`;
  if (live) body += `<button class="btn primary big" data-a="finishW" data-id="${w.id}">${I.check} Завершити тренування</button>`;
  return hdr(`<button class="title-btn" data-a="renameW" data-id="${w.id}">${esc(w.name)}</button>`, { back: true, sub, right }) + `<main class="scroll">${body}</main>`;
}

function itemCard(kind, c, it, idx) {
  const e = getEx(it.exId), T = TYPES[e.type];
  const isW = kind === 'w', live = isW && !c.finishedAt;
  const lp = lastPerf(it.exId, isW ? c.id : null);
  const hints = [];
  if (lp) hints.push(`Минулого разу ${fmtDM(lp.date)}: <b>${esc(setsSummary(lp.sets, e.type))}</b>`);
  if (isW && it.tplSets) hints.push(`Шаблон: ${esc(setsSummary(it.tplSets, e.type, true))}`);
  if (!isW && e.type === 'w' && it.sets.some(s => !s.w)) hints.push('Вага 0 — при старті підставиться вага з минулого тренування');
  if (isW && c.templateId && !it.tplSets) hints.push('Додано (немає в шаблоні)');
  const cls = live ? 'live' : (isW ? 'fin' : 'tpl');
  const ds = `data-kind="${kind}" data-id="${c.id}" data-item="${it.id}"`;
  const rows = it.sets.map((s, i) => `<div class="set-row ${cls}${live && s.done ? ' done' : ''}">
      <span class="sn">${i + 1}</span>
      <input class="num" inputmode="decimal" enterkeyhint="next" data-in="setw" ${ds} data-i="${i}" value="${fmtIn(s.w)}" aria-label="${T.wlong}, підхід ${i + 1}">
      <input class="num" inputmode="decimal" enterkeyhint="next" data-in="setr" ${ds} data-i="${i}" value="${fmtIn(s.r)}" aria-label="${T.rlong}, підхід ${i + 1}">
      ${isW ? `<span class="diff" id="df-${it.id}-${i}">${diffHtml(it, i, e.type)}</span>` : ''}
      ${live ? `<button class="chk${s.done ? ' on' : ''}" data-a="toggleDone" ${ds} data-i="${i}" aria-label="Підхід виконано">${I.check}</button>` : ''}
      <button class="del" data-a="delSet" ${ds} data-i="${i}" aria-label="Видалити підхід">${I.x}</button></div>`).join('');
  const head = `<div class="set-row ${cls} head"><span>#</span><span>${T.wl}</span><span>${T.rl}</span>${isW ? '<span></span>' : ''}${live ? '<span>✓</span>' : ''}<span></span></div>`;
  return `<div class="card ex-card">
    <div class="ex-head">${hasFig(e.id) ? `<button class="fthumb sm" data-a="exInfo" data-ex="${e.id}" aria-label="Як виконувати">${figSVG(e.id, 'b')}</button>` : ''}<button class="ex-name" data-a="exInfo" data-ex="${e.id}"><b>${idx + 1}. ${esc(e.name)}</b><small>${esc(e.group)}</small></button>
      <button class="icon-btn sm" data-a="itemMenu" ${ds} aria-label="Дії з вправою">${I.more}</button></div>
    ${hints.length ? `<div class="hint">${hints.join('<br>')}</div>` : ''}
    <div class="sets">${it.sets.length ? head + rows : '<p class="muted small">Немає підходів</p>'}</div>
    <div class="ex-actions"><button class="btn sm" data-a="addSet" ${ds}>${I.plus} Підхід</button><button class="btn sm" data-a="configItem" ${ds}>Налаштувати підходи…</button></div></div>`;
}

/* ---------- Шаблони ---------- */
function renderTemplates() {
  const runs = {};
  for (const w of sortedDone()) if (w.templateId) runs[w.templateId] = w.date;
  let body = '';
  if (!db.templates.length) {
    body = `<div class="empty">${I.list}<p>Шаблонів ще немає.<br>Створіть шаблон, наприклад «День ніг», щоб запускати тренування одним натиском.</p></div>`;
  } else {
    body = db.templates.map(t => `<div class="card tcard">
      <div class="tc-head" role="button" tabindex="0" data-a="openTpl" data-id="${t.id}"><b>${esc(t.name)}</b><small>${plural(t.items.length, 'вправа', 'вправи', 'вправ')} · ${runs[t.id] ? 'останнє ' + fmtDM(runs[t.id]) : 'ще не виконувався'}</small></div>
      ${t.items.length ? `<ul class="wc-list">${t.items.map(i => { const e = getEx(i.exId); return `<li><span>${esc(e.name)}</span><small>${esc(setsSummary(i.sets, e.type, true))}</small></li>`; }).join('')}</ul>` : ''}
      <div class="tc-actions"><button class="btn primary sm" data-a="tplStart" data-id="${t.id}">${I.play} Почати</button><button class="btn sm" data-a="openTpl" data-id="${t.id}">${I.edit} Редагувати</button><button class="icon-btn sm" data-a="tplMenu" data-id="${t.id}" aria-label="Ще">${I.more}</button></div></div>`).join('');
  }
  body += `<button class="btn big" data-a="newTpl">${I.plus} Новий шаблон</button>`;
  body += `<div class="sec-title">Готові програми</div>` + PROGRAMS.map(p => {
    const added = db.templates.some(t => t.programId === p.id);
    return `<div class="card prog"><b>${esc(p.name)}</b><p class="muted small">${esc(p.desc)}</p>
      <ul class="wc-list">${p.templates.map(t => `<li><span>${esc(t.name)}</span><small>${plural(t.items.length, 'вправа', 'вправи', 'вправ')}</small></li>`).join('')}</ul>
      <button class="btn ${added ? '' : 'primary '}wide" data-a="addProgram" data-id="${p.id}">${added ? '✓ Додано · додати ще раз' : I.plus + ' Додати в мої шаблони'}</button></div>`;
  }).join('');
  return hdr('Шаблони', { right: (db.templates.length > 1 ? `<button class="icon-btn" data-a="reorder" data-kind="tpls" data-id="" aria-label="Змінити порядок шаблонів">${I.sort}</button>` : '') + `<button class="icon-btn" data-a="newTpl" aria-label="Новий шаблон">${I.plus}</button>` }) + `<main class="scroll">${body}</main>`;
}

function renderTemplate(v) {
  const t = getT(v.id);
  if (!t) return hdr('Шаблон', { back: true }) + '<main class="scroll"></main>';
  const runs = db.workouts.filter(w => w.templateId === t.id && w.finishedAt).sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 10);
  let body = `<label class="lbl">Назва шаблону</label><input class="field" data-in="tplName" data-id="${t.id}" value="${esc(t.name)}">`;
  body += t.items.map((it, idx) => itemCard('t', t, it, idx)).join('') || `<div class="empty small"><p>Додайте вправи до шаблону</p></div>`;
  body += `<button class="btn big" data-a="addEx" data-kind="t" data-id="${t.id}">${I.plus} Додати вправу</button>`;
  if (t.items.length) body += `<button class="btn primary big" data-a="tplStart" data-id="${t.id}">${I.play} Почати тренування</button>`;
  if (runs.length) {
    body += `<div class="sec-title">Виконання за цим шаблоном</div>`;
    body += runs.map(w => { const ch = workoutChanges(w); return `<div class="card hrow" role="button" tabindex="0" data-a="openW" data-id="${w.id}"><b>${fmtDM(w.date)}</b><span>${ch.length ? esc(ch.join('; ')) : 'як у шаблоні'}</span></div>`; }).join('');
  }
  return hdr('Шаблон', { back: true, right: (t.items.length > 1 ? `<button class="icon-btn" data-a="reorder" data-kind="t" data-id="${t.id}" aria-label="Змінити порядок вправ">${I.sort}</button>` : '') + `<button class="icon-btn" data-a="tplMenu" data-id="${t.id}" aria-label="Ще">${I.more}</button>` }) + `<main class="scroll">${body}</main>`;
}

/* ---------- Вправи ---------- */
function filterEx(q, f) {
  let list = allEx();
  if (f === 'fav') list = list.filter(e => db.favorites.includes(e.id));
  else if (f === 'recent') list = recentExIds().map(getEx);
  else if (f !== 'all') list = list.filter(e => e.group === f);
  const words = norm(q).split(/\s+/).filter(Boolean);
  if (words.length) list = list.filter(e => { const h = norm(e.name + ' ' + e.group); return words.every(w => h.includes(w)); });
  return list;
}
function chipsHtml(action, cur) {
  const chips = [['all', 'Усі'], ['fav', '★ Улюблені'], ['recent', 'Нещодавні'], ...GROUPS.map(g => [g, g])];
  return `<div class="chips">${chips.map(([k, l]) => `<button class="chip${cur === k ? ' on' : ''}" data-a="${action}" data-k="${esc(k)}">${esc(l)}</button>`).join('')}</div>`;
}
function exRow(e, lm, action) {
  const lp = lm[e.id];
  return `<div class="ex-row">${hasFig(e.id) ? `<button class="fthumb" data-a="exInfo" data-ex="${e.id}" aria-label="Як виконувати">${figSVG(e.id, 'b')}</button>` : '<span class="fthumb empty"></span>'}<button class="ex-main" data-a="${action}" data-ex="${e.id}"><b>${esc(e.name)}</b><small>${esc(e.group)}${e.custom ? ' · своя' : ''}${lp ? ' · ' + fmtDM(lp.date) + ': ' + esc(setsSummary(lp.sets, e.type)) : ''}</small></button><button class="star${db.favorites.includes(e.id) ? ' on' : ''}" data-a="star" data-ex="${e.id}" aria-label="Улюблена" aria-pressed="${db.favorites.includes(e.id)}">${I.star}</button></div>`;
}
function exListHtml(q, f, action) {
  const list = filterEx(q, f), lm = lastMap();
  let html = '';
  if (!list.length) html = `<div class="empty small"><p>${f === 'fav' ? 'Позначте вправи зірочкою, щоб вони з’явились тут' : f === 'recent' ? 'Тут з’являться вправи з ваших тренувань' : 'Нічого не знайдено'}</p></div>`;
  else if (f === 'all' && !q.trim()) {
    for (const g of GROUPS) { const gl = list.filter(e => e.group === g); if (gl.length) html += `<div class="sec-title">${esc(g)}</div>` + gl.map(e => exRow(e, lm, action)).join(''); }
  } else html = list.map(e => exRow(e, lm, action)).join('');
  html += `<button class="btn big" data-a="newCx" data-name="${esc(q.trim())}">${I.plus} ${q.trim() ? `Створити вправу «${esc(q.trim())}»` : 'Створити свою вправу'}</button>`;
  return html;
}
function renderExercises() {
  return hdr('Вправи', { right: `<button class="icon-btn" data-a="newCx" aria-label="Нова вправа">${I.plus}</button>` }) +
    `<main class="scroll"><div class="search">${I.search}<input type="search" placeholder="Пошук вправи…" data-in="exSearch" value="${esc(ui.exSearch)}" autocomplete="off"></div>${chipsHtml('exF', ui.exF)}<div id="exList">${exListHtml(ui.exSearch, ui.exF, 'openEx')}</div></main>`;
}

function renderExercise(v) {
  const e = getEx(v.id), T = TYPES[e.type];
  const hist = exHistory(e.id);
  const mets = METRICS_BY_TYPE[e.type];
  const mk = mets.includes(v.metric) ? v.metric : mets[0];
  const M = METRICS[mk];
  const fav = db.favorites.includes(e.id);
  const right = `<button class="icon-btn star${fav ? ' on' : ''}" data-a="star" data-ex="${e.id}" aria-label="Улюблена">${I.star}</button>` + (e.custom && !e.deleted ? `<button class="icon-btn" data-a="editCx" data-ex="${e.id}" aria-label="Редагувати">${I.edit}</button>` : '');
  let body = `<div class="muted small">${esc(e.group)} · ${T.label}</div>` + figPanel(e.id, true);
  if (!hist.length) {
    body += `<div class="empty">${I.chart}<p>Ви ще не виконували цю вправу.<br>Після першого тренування тут з’являться рекорди й графік.</p></div>`;
  } else {
    const all = hist.flatMap(h => h.sets);
    const tiles = [];
    if (e.type === 'w') {
      const best = Math.max(...all.map(s => s.w));
      tiles.push(['Рекорд ваги', fmtN(best) + ' кг'], ['1ПМ (розрах.)', fmtN(Math.max(...all.map(e1rm))) + ' кг']);
    } else if (e.type === 'b') {
      tiles.push(['Макс. повторів', fmtN(Math.max(...all.map(s => s.r)))]);
      const aw = Math.max(...all.map(s => s.w)); if (aw) tiles.push(['Макс. дод. вага', '+' + fmtN(aw) + ' кг']);
    } else if (e.type === 't') tiles.push(['Макс. час', fmtN(Math.max(...all.map(s => s.r))) + ' с']);
    else tiles.push(['Макс. дистанція', fmtN(Math.max(...hist.map(h => METRICS.dist.f(h.sets)))) + ' км']);
    tiles.push(['Тренувань', hist.length], ['Останнє', fmtDM(hist[hist.length - 1].date)]);
    body += `<div class="tiles">${tiles.map(([l, val]) => `<div class="tile"><small>${l}</small><b>${val}</b></div>`).join('')}</div>`;
    body += `<div class="card">`;
    if (mets.length > 1) body += `<div class="seg small">${mets.map(k => `<button class="${k === mk ? 'on' : ''}" data-a="metric" data-k="${k}">${METRICS[k].label}</button>`).join('')}</div>`;
    else body += `<div class="card-title">${M.label}</div>`;
    body += lineChart(hist.map(h => ({ d: h.date, y: M.f(h.sets), t: setsSummary(h.sets, e.type) })), M.unit) + `</div>`;
    body += `<div class="sec-title">Історія</div>`;
    body += hist.slice().reverse().map(h => {
      const vol = (e.type === 'w' || e.type === 'b') ? METRICS.volume.f(h.sets) : 0;
      return `<div class="card hrow" role="button" tabindex="0" data-a="openW" data-id="${h.wid}"><b>${fmtDM(h.date)}</b><span>${esc(setsSummary(h.sets, e.type))}</span>${vol ? `<small>${fmtVol(vol)}</small>` : ''}</div>`;
    }).join('');
  }
  return hdr(esc(e.name), { back: true, right }) + `<main class="scroll">${body}</main>`;
}

/* ---------- Прогрес ---------- */
function renderProgress() {
  const done = sortedDone();
  const t = today(), mon = weekStart(t);
  const thisWeek = done.filter(w => w.date >= mon && w.date <= addDays(mon, 6)).length;
  const d30 = addDays(t, -29);
  const last30 = done.filter(w => w.date >= d30 && w.date <= t);
  const vol30 = last30.reduce((a, w) => a + wVolume(w), 0);
  let body = `<div class="tiles">
    <div class="tile"><small>Цього тижня</small><b>${thisWeek}</b></div>
    <div class="tile"><small>За 30 днів</small><b>${last30.length}</b></div>
    <div class="tile"><small>Об'єм за 30 днів</small><b>${fmtVol(vol30)}</b></div>
    <div class="tile"><small>Усього тренувань</small><b>${done.length}</b></div></div>`;
  const metric = ui.progM;
  const bars = [];
  for (let i = 11; i >= 0; i--) {
    const ws = addDays(mon, -7 * i), we = addDays(ws, 6);
    const list = done.filter(w => w.date >= ws && w.date <= we);
    const y = metric === 'count' ? list.length : list.reduce((a, w) => a + wVolume(w), 0);
    bars.push({ label: fmtDM(ws), y, lab: metric === 'count' ? `${y} трен.` : fmtVol(y), sub: `тиждень ${fmtDM(ws)}–${fmtDM(we)}` });
  }
  body += `<div class="card"><div class="seg small"><button class="${metric === 'count' ? 'on' : ''}" data-a="progM" data-k="count">Тренувань на тиждень</button><button class="${metric === 'volume' ? 'on' : ''}" data-a="progM" data-k="volume">Об'єм на тиждень</button></div>${barChart(bars, metric === 'count' ? '' : 'кг')}</div>`;

  const stats = {};
  for (const w of done) for (const it of w.items) {
    if (!it.sets.length) continue;
    const s = stats[it.exId] || (stats[it.exId] = { n: 0, last: '', best: 0 });
    s.n++; s.last = w.date;
    s.best = Math.max(s.best, ...it.sets.map(x => getEx(it.exId).type === 'w' ? x.w : x.r));
  }
  const ids = Object.keys(stats).sort((a, b) => stats[a].last < stats[b].last ? 1 : stats[a].last > stats[b].last ? -1 : stats[b].n - stats[a].n);
  body += `<div class="sec-title">Мої вправи</div>`;
  if (!ids.length) body += `<div class="empty small"><p>Завершіть перше тренування, щоб побачити прогрес.</p></div>`;
  body += ids.map(id => {
    const e = getEx(id), s = stats[id], T = TYPES[e.type];
    const best = e.type === 'w' ? `рекорд ${fmtN(s.best)} кг` : e.type === 'c' ? '' : `макс. ${fmtN(s.best)} ${T.rl}`;
    return `<div class="ex-row"><button class="ex-main" data-a="openEx" data-ex="${id}"><b>${esc(e.name)}</b><small>${s.n} трен. · останнє ${fmtDM(s.last)}${best ? ' · ' + best : ''}</small></button><span class="chev">${I.right}</span></div>`;
  }).join('');
  return hdr('Прогрес') + `<main class="scroll">${body}</main>`;
}

/* ---------- Налаштування ---------- */
function renderSettings() {
  const s = db.settings;
  const sw = (k, label, hint = '') => `<div class="set-line"><div><b>${label}</b>${hint ? `<small>${hint}</small>` : ''}</div><button class="switch${s[k] ? ' on' : ''}" data-a="toggleSet" data-k="${k}" role="switch" aria-checked="${!!s[k]}" aria-label="${label}"><i></i></button></div>`;
  const body = `
    <div class="sec-title">Таймер відпочинку</div>
    <div class="card">
      <div class="set-line"><div><b>Тривалість</b><small>Запускається, коли ви відмічаєте підхід ✓. 0 — не запускати.</small></div>
        <div class="stp mini"><button data-a="setRest" data-d="-15" aria-label="Менше">−</button><span>${s.rest ? fmtClock(s.rest) : 'вимк.'}</span><button data-a="setRest" data-d="15" aria-label="Більше">+</button></div></div>
      ${sw('sound', 'Звуковий сигнал')}
      ${sw('vibrate', 'Вібрація')}
      ${sw('wake', 'Не вимикати екран', 'Під час незавершеного тренування')}
    </div>
    <div class="sec-title">Вага</div>
    <div class="card"><div class="set-line"><div><b>Крок кнопок +/−</b></div><div class="chips nowrap">${[1, 1.25, 2.5, 5].map(v => `<button class="chip${s.step === v ? ' on' : ''}" data-a="setStep" data-v="${v}">${fmtN(v)}</button>`).join('')}</div></div></div>
    <div class="sec-title">Дані</div>
    <div class="card">
      <p class="muted small">Усі дані зберігаються лише на цьому пристрої: ${db.workouts.length} тренувань, ${db.templates.length} шаблонів, ${db.customExercises.filter(e => !e.deleted).length} своїх вправ. Робіть резервну копію, щоб не втратити їх.</p>
      <div class="btn-col"><button class="btn" data-a="exportData">Експорт (резервна копія)</button><button class="btn" data-a="importData">Імпорт з файлу</button><button class="btn danger" data-a="wipeData">Видалити всі дані</button></div>
    </div>
    <div class="sec-title">Встановлення на телефон</div>
    <div class="card"><p class="small">Android (Chrome): меню ⋮ → «Додати на головний екран» / «Встановити застосунок».<br>iPhone (Safari): «Поділитися» → «На екран “Додому”».<br>Після цього застосунок відкривається як звичайний і працює без інтернету.</p></div>`;
  return hdr('Налаштування', { back: true }) + `<main class="scroll">${body}</main>`;
}

/* ---------- Аркуші (bottom sheets) ---------- */
function renderStart() {
  const d = ui.date;
  const tpls = db.templates.map(t => `<button class="row" data-a="startW" data-tpl="${t.id}"><span><b>${esc(t.name)}</b><small>${plural(t.items.length, 'вправа', 'вправи', 'вправ')}${t.items.length ? ' · ' + esc(t.items.slice(0, 3).map(i => getEx(i.exId).name).join(', ')) + (t.items.length > 3 ? '…' : '') : ''}</small></span>${I.play}</button>`).join('');
  return sheetWrap(`<div class="sheet-head"><h2>Нове тренування</h2><small>${cap(fmtLong(d))}</small></div>
    <div class="sheet-body"><button class="row accent" data-a="startW" data-tpl=""><span><b>Порожнє тренування</b><small>Додавайте вправи з переліку</small></span>${I.plus}</button>
    ${tpls ? `<div class="sec-title">З шаблону</div>${tpls}` : `<p class="hint">Шаблонів ще немає — створіть їх на вкладці «Шаблони» або збережіть тренування як шаблон через меню ⋯.</p>`}</div>`);
}

function renderPicker(v) {
  return sheetWrap(`<div class="sheet-head"><h2>${v.replaceItem ? 'Замінити вправу' : 'Додати вправу'}</h2>
    <div class="search">${I.search}<input type="search" placeholder="Пошук вправи…" data-in="pickSearch" value="${esc(ui.pickSearch)}" autocomplete="off"></div>${chipsHtml('pickF', ui.pickF)}</div>
    <div class="sheet-body" id="pickList">${exListHtml(ui.pickSearch, ui.pickF, 'pickEx')}</div>`, 'tall');
}

function stepper(label, f, val, unit) {
  return `<div class="stepper"><label>${label}</label><div class="stp"><button data-a="cfgStep" data-f="${f}" data-d="-1" aria-label="Менше">−</button><input class="num" inputmode="decimal" data-in="cfgSame" data-f="${f}" value="${fmtIn(val)}" aria-label="${label}"><button data-a="cfgStep" data-f="${f}" data-d="1" aria-label="Більше">+</button></div>${unit ? `<small>${unit}</small>` : ''}</div>`;
}
function makeConfig(target, exId, itemId) {
  const e = getEx(exId);
  let sets;
  if (itemId) { const it = findItem(target.kind, target.id, itemId); sets = it ? it.sets.map(s => ({ w: s.w, r: s.r })) : []; }
  else { const lp = lastPerf(exId, target.kind === 'w' ? target.id : null); sets = lp ? lp.sets.map(s => ({ w: s.w, r: s.r })) : []; }
  if (!sets.length) sets = defaultSets(e.type);
  const same = sets.every(s => s.w === sets[0].w && s.r === sets[0].r);
  return { type: 'config', target, exId, itemId, mode: same ? 'same' : 'each', sets, same: { n: sets.length, w: sets[0].w, r: sets[0].r } };
}
function renderConfig(v) {
  const e = getEx(v.exId), T = TYPES[e.type];
  const lp = lastPerf(v.exId, v.target.kind === 'w' ? v.target.id : null);
  let body = '';
  body += figPanel(v.exId, false, true);
  if (lp) body += `<div class="hint row-between"><span>Минулого разу ${fmtDM(lp.date)}:<br><b>${esc(setsSummary(lp.sets, e.type))}</b></span><button class="btn sm" data-a="cfgUseLast">Як минулого разу</button></div>`;
  body += `<div class="seg"><button class="${v.mode === 'same' ? 'on' : ''}" data-a="cfgMode" data-m="same">Однаково для всіх</button><button class="${v.mode === 'each' ? 'on' : ''}" data-a="cfgMode" data-m="each">Кожен підхід окремо</button></div>`;
  if (v.mode === 'same') {
    body += `<div class="steppers">${stepper('Підходи', 'n', v.same.n, '')}${stepper(T.rlong, 'r', v.same.r, '')}${stepper(T.wlong, 'w', v.same.w, '')}</div>`;
    body += `<p class="muted small center">Щоб зробити, наприклад, 3 × 12 і четвертий на 10 — оберіть «Кожен підхід окремо».</p>`;
  } else {
    body += `<div class="each"><div class="each-row head"><span>#</span><span>${T.wl}</span><span>${T.rl}</span><span></span></div>
      ${v.sets.map((s, i) => `<div class="each-row"><span class="sn">${i + 1}</span><input class="num" inputmode="decimal" data-in="cfgEach" data-i="${i}" data-f="w" value="${fmtIn(s.w)}" aria-label="${T.wlong}, підхід ${i + 1}"><input class="num" inputmode="decimal" data-in="cfgEach" data-i="${i}" data-f="r" value="${fmtIn(s.r)}" aria-label="${T.rlong}, підхід ${i + 1}"><button class="del" data-a="cfgDelRow" data-i="${i}" aria-label="Видалити підхід" ${v.sets.length < 2 ? 'disabled' : ''}>${I.x}</button></div>`).join('')}</div>
      <button class="btn wide" data-a="cfgAddRow">${I.plus} Додати підхід</button>`;
  }
  return sheetWrap(`<div class="sheet-head"><h2>${esc(e.name)}</h2><small>${esc(e.group)}</small></div><div class="sheet-body">${body}</div>
    <div class="sheet-foot"><button class="btn" data-a="back">Скасувати</button><button class="btn primary" data-a="cfgSave">${v.itemId ? 'Зберегти' : 'Додати'}</button></div>`);
}

function renderActions(v) {
  return sheetWrap(`<div class="sheet-head"><h2>${esc(v.title)}</h2></div><div class="sheet-body">${v.items.map((it, i) => `<button class="row${it.danger ? ' danger' : ''}" data-a="runAct" data-i="${i}"><span><b>${esc(it.label)}</b>${it.hint ? `<small>${esc(it.hint)}</small>` : ''}</span></button>`).join('')}</div>`);
}

function renderCustomEx(v) {
  return sheetWrap(`<div class="sheet-head"><h2>${v.id ? 'Редагувати вправу' : 'Нова вправа'}</h2></div><div class="sheet-body">
    <label class="lbl">Назва</label><input class="field" data-in="cxName" value="${esc(v.name)}" placeholder="Напр. Жим у Сміті на похилій">
    <label class="lbl">Група м’язів</label><div class="chips wrap">${GROUPS.map(g => `<button class="chip${v.group === g ? ' on' : ''}" data-a="cxGroup" data-k="${esc(g)}">${esc(g)}</button>`).join('')}</div>
    <label class="lbl">Що записувати</label><div class="chips wrap">${Object.entries(TYPES).map(([k, t]) => `<button class="chip${v.etype === k ? ' on' : ''}" data-a="cxType" data-k="${k}">${t.label} <small>(${t.wl}/${t.rl})</small></button>`).join('')}</div>
    ${v.id ? `<button class="btn danger wide" data-a="cxDel">Видалити вправу</button>` : ''}</div>
    <div class="sheet-foot"><button class="btn" data-a="back">Скасувати</button><button class="btn primary" data-a="cxSave">Зберегти</button></div>`);
}

/* ---------- Ілюстрація вправи ---------- */
function figPanel(exId, withTip = false, compact = false) {
  if (!hasFig(exId)) return '';
  const pat = figPattern(exId);
  return `<div class="figpanel${compact ? ' compact' : ''}" data-ex="${exId}">
    <div class="figpair"><figure>${figSVG(exId, 'a')}<figcaption>Початок</figcaption></figure><figure>${figSVG(exId, 'b')}<figcaption>Кінець</figcaption></figure></div>
    <button class="btn sm fig-play" data-a="figPlay">${I.play} Показати рух</button>
    ${withTip && pat.tip ? `<p class="fig-tip">${esc(pat.tip)}</p>` : ''}</div>`;
}
function toggleFigAnim(panel) {
  if (!panel) return;
  const pair = $('.figpair', panel), btn = $('.fig-play', panel), exId = panel.dataset.ex;
  if (panel.classList.toggle('playing')) {
    pair.innerHTML = `<figure class="figanim"><svg class="fig" viewBox="${figViewBox(exId)}" aria-hidden="true"></svg><figcaption>Рух</figcaption></figure>`;
    btn.innerHTML = `${I.x} Початок і кінець`;
    const svg = $('svg', pair), cap = $('figcaption', pair);
    const t0 = performance.now(), P = 3200;
    const ease = x => 0.5 - Math.cos(Math.PI * x) / 2;
    const frame = now => {
      if (!panel.isConnected || !panel.classList.contains('playing')) return;
      const k = ((now - t0) % P) / P;
      let t, lab;
      if (k < 0.15) { t = 0; lab = 'Початок'; }
      else if (k < 0.5) { t = ease((k - 0.15) / 0.35); lab = 'Рух'; }
      else if (k < 0.65) { t = 1; lab = 'Кінець'; }
      else { t = 1 - ease((k - 0.65) / 0.35); lab = 'Повернення'; }
      svg.innerHTML = figInner(exId, t);
      if (cap.textContent !== lab) cap.textContent = lab;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  } else {
    pair.innerHTML = `<figure>${figSVG(exId, 'a')}<figcaption>Початок</figcaption></figure><figure>${figSVG(exId, 'b')}<figcaption>Кінець</figcaption></figure>`;
    btn.innerHTML = `${I.play} Показати рух`;
  }
}
function renderExInfo(v) {
  const e = getEx(v.id), T = TYPES[e.type];
  const body = (hasFig(e.id) ? figPanel(e.id, true) : `<div class="empty small"><p>Для цієї вправи немає ілюстрації</p></div>`);
  return sheetWrap(`<div class="sheet-head"><h2>${esc(e.name)}</h2><small>${esc(e.group)} · ${T.label}</small></div><div class="sheet-body">${body}</div>
    <div class="sheet-foot"><button class="btn" data-a="exInfoOpen">${I.chart} Прогрес</button>${v.from ? `<button class="btn primary" data-a="exInfoAdd">${I.plus} Додати</button>` : `<button class="btn primary" data-a="back">Закрити</button>`}</div>`);
}

/* ---------- Зміна порядку ---------- */
function reorderList(v) {
  if (v.kind === 'tpls') return db.templates;
  const c = cont(v.kind, v.id);
  return c ? c.items : null;
}
function renderReorder(v) {
  const list = reorderList(v) || [];
  const rows = list.map((x, i) => {
    const name = v.kind === 'tpls' ? x.name : getEx(x.exId).name;
    const sub = v.kind === 'tpls' ? plural(x.items.length, 'вправа', 'вправи', 'вправ') : setsSummary(x.sets, getEx(x.exId).type, v.kind === 't');
    return `<div class="ro-row" data-id="${x.id}"><span class="ro-handle" data-drag aria-label="Перетягнути">${I.more.replace('viewBox', 'style="transform:rotate(90deg)" viewBox')}</span>
      <span class="ro-name"><b>${i + 1}. ${esc(name)}</b><small>${esc(sub)}</small></span>
      <button class="ro-btn" data-a="roMove" data-i="${i}" data-d="-1" aria-label="Вгору" ${i === 0 ? 'disabled' : ''}>↑</button>
      <button class="ro-btn" data-a="roMove" data-i="${i}" data-d="1" aria-label="Вниз" ${i === list.length - 1 ? 'disabled' : ''}>↓</button></div>`;
  }).join('');
  return sheetWrap(`<div class="sheet-head"><h2>${v.kind === 'tpls' ? 'Порядок шаблонів' : 'Порядок вправ'}</h2><small>Перетягніть за ⋮ або натискайте ↑↓</small></div>
    <div class="sheet-body"><div class="ro-list">${rows}</div></div>
    <div class="sheet-foot"><button class="btn primary" data-a="back">Готово</button></div>`, 'tall');
}

/* перетягування */
let drag = null;
document.addEventListener('pointerdown', e => {
  const h = e.target.closest('[data-drag]'); if (!h) return;
  const row = h.closest('.ro-row'), listEl = row.parentElement;
  e.preventDefault();
  drag = { row, listEl, scroller: row.closest('.sheet-body'), id: e.pointerId };
  row.classList.add('dragging');
  h.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const y = e.clientY;
  const sb = drag.scroller.getBoundingClientRect();
  if (y < sb.top + 40) drag.scroller.scrollTop -= 8; else if (y > sb.bottom - 40) drag.scroller.scrollTop += 8;
  const rows = [...drag.listEl.children].filter(r => r !== drag.row);
  const before = rows.find(r => { const b = r.getBoundingClientRect(); return y < b.top + b.height / 2; });
  if (before) { if (drag.row.nextElementSibling !== before) drag.listEl.insertBefore(drag.row, before); }
  else if (drag.listEl.lastElementChild !== drag.row) drag.listEl.appendChild(drag.row);
});
const endDrag = e => {
  if (!drag || e.pointerId !== drag.id) return;
  const order = [...drag.listEl.children].map(r => r.dataset.id);
  drag.row.classList.remove('dragging');
  drag = null;
  const list = reorderList(topV()); if (!list) return;
  const byId = Object.fromEntries(list.map(x => [x.id, x]));
  const sorted = order.map(id => byId[id]).filter(Boolean);
  if (sorted.length === list.length) { list.splice(0, list.length, ...sorted); save(); }
  render();
};
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);

const TABS = { diary: renderDiary, templates: renderTemplates, exercises: renderExercises, progress: renderProgress };
const PAGES = { workout: renderWorkout, template: renderTemplate, exercise: renderExercise, settings: renderSettings };
const SHEETS = { start: renderStart, picker: renderPicker, config: renderConfig, actions: renderActions, customEx: renderCustomEx, exInfo: renderExInfo, reorder: renderReorder };

/* ================= Графіки ================= */
function niceTicks(lo, hi, count, minStep = 0) {
  const span = hi - lo || 1;
  const step0 = span / count, mag = Math.pow(10, Math.floor(Math.log10(step0))), err = step0 / mag;
  const step = Math.max(minStep, (err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1) * mag);
  const out = [];
  for (let v = Math.floor(lo / step) * step; v <= Math.ceil(hi / step) * step + step / 2; v += step) out.push(+v.toFixed(6));
  return out;
}
const axNum = v => Math.abs(v) >= 10000 ? fmtN(v / 1000) + 'k' : fmtN(v);

function lineChart(pts, unit) {
  if (!pts.length) return '';
  const W = 340, H = 180, L = 40, R = 12, T = 14, B = 24;
  const xs = pts.map(p => parseD(p.d).getTime());
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  let lo = Math.min(...pts.map(p => p.y)), hi = Math.max(...pts.map(p => p.y));
  if (lo === hi) { const pd = Math.max(1, Math.abs(lo) * 0.1); lo -= pd; hi += pd; }
  const ticks = niceTicks(lo, hi, 4); lo = ticks[0]; hi = ticks[ticks.length - 1];
  const sx = t => x1 === x0 ? (L + W - R) / 2 : L + (t - x0) / (x1 - x0) * (W - R - L);
  const sy = v => T + (hi - v) / (hi - lo) * (H - T - B);
  const P = pts.map((p, i) => ({ x: r2(sx(xs[i])), y: r2(sy(p.y)), lab: `${fmtDM(p.d)}: ${fmtN(p.y)}${unit ? ' ' + unit : ''}`, sub: p.t || '' }));
  const grid = ticks.map(v => `<line class="grid" x1="${L}" x2="${W - R}" y1="${sy(v)}" y2="${sy(v)}"/><text class="ax" x="${L - 6}" y="${sy(v) + 3.5}" text-anchor="end">${axNum(v)}</text>`).join('');
  const xl = [[P[0], 'start', pts[0].d]];
  if (P.length > 1) xl.push([P[P.length - 1], 'end', pts[pts.length - 1].d]);
  const xlab = xl.map(([p, a, d]) => `<text class="ax" x="${P.length === 1 ? p.x : a === 'start' ? L : W - R}" y="${H - 6}" text-anchor="${P.length === 1 ? 'middle' : a}">${fmtDM(d)}</text>`).join('');
  const path = P.map((p, i) => (i ? 'L' : 'M') + p.x + ',' + p.y).join('');
  const area = P.length > 1 ? `<path class="ar" d="${path}L${P[P.length - 1].x},${H - B}L${P[0].x},${H - B}Z"/>` : '';
  const dots = P.length <= 40 ? P.map(p => `<circle class="dt" cx="${p.x}" cy="${p.y}" r="4"/>`).join('') : '';
  return `<div class="chart" data-w="${W}" data-h="${H}" data-pts="${esc(JSON.stringify(P))}">
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Графік: ${esc(P.map(p => p.lab).join('; '))}">${grid}${xlab}${area}<path class="ln" d="${path}"/>${dots}
    <line class="xh" x1="0" x2="0" y1="${T}" y2="${H - B}" style="display:none"/><circle class="hl" r="5.5" style="display:none"/></svg><div class="tip" hidden></div></div>`;
}

function barChart(bars, unit) {
  const W = 340, H = 170, L = 36, R = 8, T = 12, B = 22;
  const max = Math.max(0, ...bars.map(b => b.y));
  const ticks = niceTicks(0, max || 1, 3, unit ? 0 : 1), hi = ticks[ticks.length - 1];
  const sy = v => T + (hi - v) / hi * (H - T - B);
  const n = bars.length, slot = (W - L - R) / n, bw = Math.max(6, slot * 0.62);
  const grid = ticks.map(v => `<line class="grid" x1="${L}" x2="${W - R}" y1="${sy(v)}" y2="${sy(v)}"/><text class="ax" x="${L - 6}" y="${sy(v) + 3.5}" text-anchor="end">${axNum(v)}</text>`).join('');
  const lstep = Math.ceil(n / 4);
  const P = [];
  const rects = bars.map((b, i) => {
    const x = L + i * slot + (slot - bw) / 2, base = H - B, y = sy(b.y), h = base - y;
    P.push({ x: r2(x + bw / 2), y: r2(Math.min(y, base - 2)), lab: `${b.lab}`, sub: b.sub });
    const lab = (n - 1 - i) % lstep === 0 ? `<text class="ax" x="${x + bw / 2}" y="${H - 6}" text-anchor="middle">${b.label}</text>` : '';
    if (h <= 0.5) return lab;
    const r = Math.min(4, h, bw / 2);
    return `<path class="bar" data-i="${i}" d="M${r2(x)},${base}V${r2(y + r)}Q${r2(x)},${r2(y)} ${r2(x + r)},${r2(y)}H${r2(x + bw - r)}Q${r2(x + bw)},${r2(y)} ${r2(x + bw)},${r2(y + r)}V${base}Z"/>${lab}`;
  }).join('');
  return `<div class="chart bars" data-w="${W}" data-h="${H}" data-pts="${esc(JSON.stringify(P))}">
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(bars.map(b => b.sub + ': ' + b.lab).join('; '))}">${grid}<line class="base" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/>${rects}</svg><div class="tip" hidden></div></div>`;
}

function bindCharts() {
  $$('.chart').forEach(ch => {
    const P = JSON.parse(ch.dataset.pts || '[]'); if (!P.length) return;
    const W = +ch.dataset.w, H = +ch.dataset.h;
    const svg = $('svg', ch), tip = $('.tip', ch), xh = $('.xh', ch), hl = $('.hl', ch);
    const move = e => {
      const r = svg.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * W;
      let bi = 0; P.forEach((p, i) => { if (Math.abs(p.x - x) < Math.abs(P[bi].x - x)) bi = i; });
      const p = P[bi];
      if (xh) { xh.setAttribute('x1', p.x); xh.setAttribute('x2', p.x); xh.style.display = ''; }
      if (hl) { hl.setAttribute('cx', p.x); hl.setAttribute('cy', p.y); hl.style.display = ''; }
      ch.classList.add('hovering');
      $$('.bar', ch).forEach(b => b.classList.toggle('on', +b.dataset.i === bi));
      tip.innerHTML = `<b>${esc(p.lab)}</b>${p.sub ? `<br><span>${esc(p.sub)}</span>` : ''}`;
      tip.hidden = false;
      const px = p.x / W * r.width;
      const half = tip.offsetWidth / 2 + 4;
      tip.style.left = clamp(px, half, r.width - half) + 'px';
      tip.style.top = (p.y / H * r.height) + 'px';
    };
    const leave = () => { tip.hidden = true; ch.classList.remove('hovering'); if (xh) xh.style.display = 'none'; if (hl) hl.style.display = 'none'; };
    svg.addEventListener('pointermove', move);
    svg.addEventListener('pointerdown', move);
    svg.addEventListener('pointerleave', leave);
  });
}

/* ================= Дії ================= */
function addProgramTemplates(p) {
  for (const pt of p.templates) db.templates.push({ id: uid(), programId: p.id, name: pt.name, items: pt.items.map(([exId, n, r, w = 0]) => ({ id: uid(), exId, sets: Array.from({ length: n }, () => ({ w, r })) })) });
}
// Готові програми додаються в «Мої шаблони» один раз; якщо користувач їх видалить — більше не повертаються.
function seedPrograms() {
  db.seeded = db.seeded || [];
  let changed = false;
  for (const p of PROGRAMS) {
    if (db.seeded.includes(p.id)) continue;
    if (!db.templates.some(t => t.programId === p.id)) addProgramTemplates(p);
    db.seeded.push(p.id); changed = true;
  }
  if (changed) save();
}

function createWorkout(tplId, date) {
  const t = tplId ? getT(tplId) : null;
  const w = {
    id: uid(), date, name: t ? t.name : 'Тренування', templateId: t ? t.id : null, startedAt: Date.now(), finishedAt: null,
    items: t ? t.items.map(i => {
      const lp = getEx(i.exId).type === 'w' && i.sets.some(s => !s.w) ? lastPerf(i.exId) : null;
      const lw = k => lp ? (lp.sets[k] || lp.sets[lp.sets.length - 1]).w : 0;
      return { id: uid(), exId: i.exId, tplSets: i.sets.map(s => ({ w: s.w, r: s.r })), sets: i.sets.map((s, k) => ({ w: s.w || lw(k), r: s.r, done: false })) };
    }) : [],
    tplExIds: t ? t.items.map(i => i.exId) : null,
  };
  db.workouts.push(w); save();
  return w;
}

async function finishWorkout(w) {
  const undone = w.items.reduce((a, it) => a + it.sets.filter(s => !s.done).length, 0);
  if (undone) {
    const r = await dlg({ title: 'Завершити тренування?', text: `Не відмічено ✓ підходів: ${undone}.`, buttons: [{ label: 'Зарахувати всі як виконані', value: 'all', kind: 'primary' }, { label: 'Видалити невідмічені', value: 'drop' }, { label: 'Скасувати', value: null }] });
    if (!r.value) return;
    w.items.forEach(it => { if (r.value === 'all') it.sets.forEach(s => { s.done = true; }); else it.sets = it.sets.filter(s => s.done); });
  } else if (!w.items.length) {
    if (!await confirmDlg('Тренування порожнє', 'Немає жодної вправи. Видалити це тренування?', 'Видалити', true)) return;
    db.workouts = db.workouts.filter(x => x !== w); save();
    await goBack(); return;
  }
  w.items = w.items.filter(it => it.sets.length);
  const prs = [];
  for (const it of w.items) {
    const e = getEx(it.exId);
    if (e.type !== 'w') continue;
    const prev = exHistory(it.exId);
    if (!prev.length) continue;
    const pmax = Math.max(...prev.flatMap(h => h.sets.map(s => s.w)));
    const cur = Math.max(...it.sets.map(s => s.w));
    if (cur > pmax) prs.push(`${e.name} — ${fmtN(cur)} кг`);
  }
  w.finishedAt = Date.now();
  db.timer = null; save();
  ui.date = w.date; ui.tab = 'diary';
  await goBack(ui.stack.length);
  toast(prs.length ? `🏆 Новий рекорд: ${prs.join(', ')}` : 'Тренування збережено 💪', prs.length ? 5000 : 2500);
}

function wMenuItems(w) {
  const t = w.templateId && getT(w.templateId);
  return [
    { label: 'Зберегти як новий шаблон', run: async () => {
      const n = await promptDlg('Назва шаблону', w.name); if (!n || !n.trim()) return;
      db.templates.push({ id: uid(), name: n.trim(), items: w.items.map(i => ({ id: uid(), exId: i.exId, sets: i.sets.map(s => ({ w: s.w, r: s.r })) })) });
      save(); toast('Шаблон збережено');
    } },
    t && { label: `Оновити шаблон «${t.name}»`, hint: 'Записати в шаблон вагу й повтори з цього тренування', run: async () => {
      if (!await confirmDlg('Оновити шаблон?', `Шаблон «${esc(t.name)}» отримає вправи, вагу й повтори з цього тренування. Минулі тренування не зміняться.`, 'Оновити')) return;
      t.items = w.items.map(i => ({ id: uid(), exId: i.exId, sets: i.sets.map(s => ({ w: s.w, r: s.r })) }));
      save(); render(); toast('Шаблон оновлено');
    } },
    { label: 'Змінити дату', run: async () => { const d = await promptDlg('Дата тренування', w.date, 'date'); if (d) { w.date = d; save(); render(); } } },
    w.finishedAt && { label: 'Продовжити тренування', hint: 'Знову зробити його активним', run: () => { w.finishedAt = null; save(); render(); } },
    { label: 'Видалити тренування', danger: true, run: async () => {
      if (!await confirmDlg('Видалити тренування?', 'Цю дію не можна скасувати.', 'Видалити', true)) return;
      db.workouts = db.workouts.filter(x => x !== w); save(); await goBack();
    } },
  ].filter(Boolean);
}

function saveConfig() {
  const v = topV();
  const src = v.mode === 'same' ? Array.from({ length: clamp(Math.round(v.same.n) || 1, 1, 30) }, () => ({ w: v.same.w, r: v.same.r })) : v.sets;
  const sets = src.map(s => ({ w: r2(s.w), r: r2(s.r) }));
  const c = cont(v.target.kind, v.target.id);
  if (!c) return closeSheets();
  const isW = v.target.kind === 'w';
  if (v.itemId) {
    const it = c.items.find(i => i.id === v.itemId);
    if (it) it.sets = sets.map((s, i) => isW ? { ...s, done: !!(it.sets[i] && it.sets[i].done) || !!c.finishedAt } : s);
  } else {
    // Прес лишається в кінці: нова вправа (якщо це не прес) стає перед ним.
    let at = c.items.length;
    if (getEx(v.exId).group !== 'Прес') while (at > 0 && getEx(c.items[at - 1].exId).group === 'Прес') at--;
    c.items.splice(at, 0, { id: uid(), exId: v.exId, sets: isW ? sets.map(s => ({ ...s, done: !!c.finishedAt })) : sets });
  }
  save();
  closeSheets();
}

function saveCustomEx() {
  const v = topV();
  const name = (v.name || '').trim();
  if (!name) { toast('Вкажіть назву вправи'); return; }
  let id = v.id;
  if (id) { const e = db.customExercises.find(x => x.id === id); Object.assign(e, { name, group: v.group, type: v.etype }); }
  else { id = 'c-' + uid(); db.customExercises.push({ id, name, group: v.group, type: v.etype, custom: true }); }
  save();
  if (v.fromPick && !v.id) replaceTop(makeConfig(v.fromPick, id, null));
  else goBack();
}

function itemAndCtx(el) {
  const { kind, id, item } = el.dataset;
  const c = cont(kind, id);
  const it = c && c.items.find(i => i.id === item);
  return { kind, id, c, it };
}

const A = {
  noop() {},
  back: () => goBack(),
  tab: el => { ui.tab = el.dataset.k; render(); },
  setDate: el => { ui.date = el.dataset.d; render(); },
  shiftDate: el => { ui.date = addDays(ui.date, +el.dataset.n); render(); },
  pickDate: async () => { const r = await promptDlg('Перейти до дати', ui.date, 'date'); if (r) { ui.date = r; render(); } },
  openSettings: () => push({ type: 'settings' }),
  startSheet: () => push({ type: 'start' }),
  startW: el => { const w = createWorkout(el.dataset.tpl || null, ui.date); replaceTop({ type: 'workout', id: w.id }); },
  openW: el => { if (getW(el.dataset.id)) push({ type: 'workout', id: el.dataset.id }); },
  renameW: async el => { const w = getW(el.dataset.id); const r = await promptDlg('Назва тренування', w.name); if (r && r.trim()) { w.name = r.trim(); save(); render(); } },
  wMenu: el => { const w = getW(el.dataset.id); push({ type: 'actions', title: w.name, items: wMenuItems(w) }); },
  addEx: el => { ui.pickSearch = ''; push({ type: 'picker', target: { kind: el.dataset.kind, id: el.dataset.id } }); },
  pickEx: el => {
    const v = topV();
    if (v.replaceItem) { const it = findItem(v.target.kind, v.target.id, v.replaceItem); if (it) { it.exId = el.dataset.ex; save(); } closeSheets(); return; }
    push(makeConfig(v.target, el.dataset.ex, null));
  },
  configItem: el => { const { kind, id, it } = itemAndCtx(el); if (it) push(makeConfig({ kind, id }, it.exId, it.id)); },
  addSet: el => {
    const { kind, c, it } = itemAndCtx(el); if (!it) return;
    const last = it.sets[it.sets.length - 1] || defaultSets(getEx(it.exId).type)[0];
    it.sets.push(kind === 'w' ? { w: last.w, r: last.r, done: !!c.finishedAt } : { w: last.w, r: last.r });
    save(); render();
  },
  delSet: el => { const { it } = itemAndCtx(el); if (!it) return; it.sets.splice(+el.dataset.i, 1); save(); render(); },
  toggleDone: el => {
    const { it } = itemAndCtx(el); if (!it) return;
    const s = it.sets[+el.dataset.i]; s.done = !s.done; save();
    el.classList.toggle('on', s.done); el.closest('.set-row').classList.toggle('done', s.done);
    if (s.done && db.settings.rest > 0) startRest(db.settings.rest);
  },
  itemMenu: el => {
    const { kind, id, c, it } = itemAndCtx(el); if (!it) return;
    const idx = c.items.indexOf(it), e = getEx(it.exId);
    const mv = d => () => { const [x] = c.items.splice(idx, 1); c.items.splice(idx + d, 0, x); save(); render(); };
    push({ type: 'actions', title: e.name, items: [
      { label: 'Налаштувати підходи', replace: () => makeConfig({ kind, id }, it.exId, it.id) },
      c.items.length > 1 && { label: 'Змінити порядок вправ', hint: 'Перетягніть вправи або стрілками ↑↓', replace: () => ({ type: 'reorder', kind, id }) },
      { label: 'Як виконувати', replace: () => ({ type: 'exInfo', id: e.id }) },
      idx > 0 && { label: 'Перемістити вгору', run: mv(-1) },
      idx < c.items.length - 1 && { label: 'Перемістити вниз', run: mv(1) },
      { label: 'Замінити вправу', hint: 'Підходи залишаться', replace: () => { ui.pickSearch = ''; return { type: 'picker', target: { kind, id }, replaceItem: it.id }; } },
      { label: 'Історія та прогрес', replace: () => ({ type: 'exercise', id: e.id }) },
      { label: 'Видалити вправу', danger: true, run: () => { c.items.splice(c.items.indexOf(it), 1); save(); render(); } },
    ].filter(Boolean) });
  },
  runAct: el => {
    const v = topV(); const it = v.items[+el.dataset.i];
    if (it.replace) { replaceTop(it.replace()); return; }
    goBack().then(() => it.run && it.run());
  },
  finishW: el => finishWorkout(getW(el.dataset.id)),
  timerStart: () => startRest(db.settings.rest || 90),
  timerAdd: el => { const t = db.timer; if (!t) return; const d = +el.dataset.d; t.end = Math.max(Date.now() + 1000, t.end + d * 1000); t.total = Math.max(1, t.total + d); t.fired = false; save(); tick(); },
  timerStop: () => { db.timer = null; save(); tick(); },

  cfgMode: el => {
    const v = topV(), m = el.dataset.m; if (m === v.mode) return;
    if (m === 'each') v.sets = Array.from({ length: clamp(Math.round(v.same.n) || 1, 1, 30) }, () => ({ w: v.same.w, r: v.same.r }));
    else { const s = v.sets[0] || { w: 0, r: 0 }; v.same = { n: v.sets.length || 1, w: s.w, r: s.r }; }
    v.mode = m; render();
  },
  cfgStep: el => {
    const v = topV(), f = el.dataset.f, d = +el.dataset.d, type = getEx(v.exId).type;
    if (f === 'n') v.same.n = clamp((Math.round(v.same.n) || 1) + d, 1, 30);
    else v.same[f] = Math.max(0, r2(v.same[f] + d * stepFor(type, f)));
    render();
  },
  cfgAddRow: () => { const v = topV(); const l = v.sets[v.sets.length - 1] || { w: 0, r: 10 }; v.sets.push({ w: l.w, r: l.r }); render(); },
  cfgDelRow: el => { const v = topV(); if (v.sets.length > 1) { v.sets.splice(+el.dataset.i, 1); render(); } },
  cfgUseLast: () => {
    const v = topV(); const lp = lastPerf(v.exId, v.target.kind === 'w' ? v.target.id : null); if (!lp) return;
    v.sets = lp.sets.map(s => ({ w: s.w, r: s.r }));
    const same = v.sets.every(s => s.w === v.sets[0].w && s.r === v.sets[0].r);
    v.mode = same ? 'same' : 'each'; v.same = { n: v.sets.length, w: v.sets[0].w, r: v.sets[0].r }; render();
  },
  cfgSave: () => saveConfig(),

  star: el => { const id = el.dataset.ex; const i = db.favorites.indexOf(id); if (i >= 0) db.favorites.splice(i, 1); else db.favorites.push(id); save(); render(); },
  pickF: el => { ui.pickF = el.dataset.k; render(); },
  exF: el => { ui.exF = el.dataset.k; render(); },
  openEx: el => push({ type: 'exercise', id: el.dataset.ex }),
  metric: el => { topV().metric = el.dataset.k; render(); },
  newCx: el => { const t = topV(); push({ type: 'customEx', id: null, name: el.dataset.name || '', group: GROUPS.includes(ui.pickF) && t && t.type === 'picker' ? ui.pickF : 'Інше', etype: 'w', fromPick: t && t.type === 'picker' && !t.replaceItem ? t.target : null }); },
  editCx: el => { const e = db.customExercises.find(x => x.id === el.dataset.ex); if (e) push({ type: 'customEx', id: e.id, name: e.name, group: e.group, etype: e.type }); },
  cxGroup: el => { topV().group = el.dataset.k; render(); },
  cxType: el => { topV().etype = el.dataset.k; render(); },
  cxSave: () => saveCustomEx(),
  cxDel: async () => {
    const v = topV();
    if (!await confirmDlg('Видалити вправу?', 'Вона зникне з переліку. Записи в минулих тренуваннях залишаться.', 'Видалити', true)) return;
    const e = db.customExercises.find(x => x.id === v.id); if (e) e.deleted = true;
    save(); await goBack();
    if (topV() && topV().type === 'exercise' && topV().id === v.id) await goBack();
  },

  newTpl: () => { const t = { id: uid(), name: 'Новий шаблон', items: [] }; db.templates.push(t); save(); push({ type: 'template', id: t.id }); },
  openTpl: el => push({ type: 'template', id: el.dataset.id }),
  tplStart: el => { ui.date = today(); const w = createWorkout(el.dataset.id, today()); push({ type: 'workout', id: w.id }); },
  tplMenu: el => {
    const t = getT(el.dataset.id); if (!t) return;
    push({ type: 'actions', title: t.name, items: [
      { label: 'Почати тренування', replace: () => { ui.date = today(); return { type: 'workout', id: createWorkout(t.id, today()).id }; } },
      { label: 'Дублювати', run: () => { db.templates.push({ id: uid(), name: t.name + ' (копія)', items: t.items.map(i => ({ id: uid(), exId: i.exId, sets: i.sets.map(s => ({ ...s })) })) }); save(); render(); toast('Копію створено'); } },
      { label: 'Видалити шаблон', danger: true, run: async () => {
        if (!await confirmDlg('Видалити шаблон?', `«${esc(t.name)}» буде видалено. Тренування, виконані за ним, залишаться.`, 'Видалити', true)) return;
        db.templates = db.templates.filter(x => x !== t); save();
        if (topV() && topV().type === 'template' && topV().id === t.id) await goBack(); else render();
      } },
    ] });
  },
  addProgram: async el => {
    const p = PROGRAMS.find(x => x.id === el.dataset.id); if (!p) return;
    if (db.templates.some(t => t.programId === p.id) && !await confirmDlg('Додати ще раз?', 'Шаблони цієї програми вже є у вас. Додати ще одну копію?', 'Додати')) return;
    addProgramTemplates(p);
    save(); render(); toast(`Додано шаблонів: ${p.templates.length}`);
  },
  exInfo: el => { const t = topV(); push({ type: 'exInfo', id: el.dataset.ex, from: t && t.type === 'picker' && !t.replaceItem ? t.target : null }); },
  exInfoAdd: () => { const v = topV(); replaceTop(makeConfig(v.from, v.id, null)); },
  exInfoOpen: () => replaceTop({ type: 'exercise', id: topV().id }),
  figPlay: el => toggleFigAnim(el.closest('.figpanel')),
  reorder: el => push({ type: 'reorder', kind: el.dataset.kind, id: el.dataset.id }),
  roMove: el => { const list = reorderList(topV()); if (!list) return; const i = +el.dataset.i, j = i + +el.dataset.d; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; save(); render(); },
  progM: el => { ui.progM = el.dataset.k; render(); },
  setRest: el => { db.settings.rest = clamp(db.settings.rest + +el.dataset.d, 0, 600); save(); render(); },
  setStep: el => { db.settings.step = +el.dataset.v; save(); render(); },
  toggleSet: el => { const k = el.dataset.k; db.settings[k] = !db.settings[k]; save(); render(); },
  exportData: () => {
    const blob = new Blob([JSON.stringify(db, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `trenuvannya-${today()}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  importData: () => $('#importFile').click(),
  wipeData: async () => {
    if (!await confirmDlg('Видалити всі дані?', 'Усі тренування, шаблони та власні вправи буде видалено назавжди. Спершу зробіть експорт, якщо хочете зберегти копію.', 'Видалити все', true)) return;
    db = defaultDb(); save(); await goBack(ui.stack.length); toast('Дані видалено');
  },
};

const H_IN = {
  setw: el => setField(el, 'w'),
  setr: el => setField(el, 'r'),
  tplName: el => { const t = getT(el.dataset.id); if (t) { t.name = el.value; save(); } },
  pickSearch: el => { ui.pickSearch = el.value; const l = $('#pickList'); l.innerHTML = exListHtml(ui.pickSearch, ui.pickF, 'pickEx'); l.scrollTop = 0; },
  exSearch: el => { ui.exSearch = el.value; $('#exList').innerHTML = exListHtml(ui.exSearch, ui.exF, 'openEx'); },
  cfgSame: el => { const v = topV(), f = el.dataset.f; v.same[f] = f === 'n' ? clamp(Math.round(num(el.value)) || 1, 1, 30) : Math.max(0, num(el.value)); },
  cfgEach: el => { const v = topV(); v.sets[+el.dataset.i][el.dataset.f] = Math.max(0, num(el.value)); },
  cxName: el => { topV().name = el.value; },
};
function setField(el, f) {
  const { it } = itemAndCtx(el); if (!it) return;
  const i = +el.dataset.i;
  it.sets[i][f] = Math.max(0, num(el.value));
  save();
  const d = document.getElementById(`df-${it.id}-${i}`);
  if (d) d.innerHTML = diffHtml(it, i, getEx(it.exId).type);
}

document.addEventListener('click', e => {
  unlockAudio();
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const f = A[el.dataset.a];
  if (f) { e.preventDefault(); f(el, e); }
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-a]')) { e.preventDefault(); e.target.click(); }
  if (e.key === 'Enter' && e.target.classList.contains('num')) {
    const nums = $$('.num', e.target.closest('.sheet') || $('#view .screen'));
    const n = nums[nums.indexOf(e.target) + 1];
    if (n) n.focus(); else e.target.blur();
  }
});
document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.in; if (k && H_IN[k]) H_IN[k](e.target); });
document.addEventListener('focusin', e => { if (e.target.classList && e.target.classList.contains('num')) setTimeout(() => { try { e.target.select(); } catch (_) { /* ignore */ } }, 0); });
document.addEventListener('change', e => { if (e.target.classList && e.target.classList.contains('num')) e.target.value = fmtIn(num(e.target.value)); });

$('#importFile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (!d || !Array.isArray(d.workouts)) throw new Error('bad');
    if (!await confirmDlg('Імпортувати дані?', `У файлі: ${d.workouts.length} тренувань, ${(d.templates || []).length} шаблонів. Поточні дані на цьому пристрої буде замінено.`, 'Імпортувати', true)) return;
    db = normalizeDb(Object.assign({ version: 1 }, d)); save(); render(); toast('Дані імпортовано');
  } catch (_) { toast('Не вдалося прочитати файл'); }
});

/* ================= Діалоги й сповіщення ================= */
function dlg({ title, text = '', input = null, buttons }) {
  return new Promise(res => {
    const el = $('#dialog');
    el.innerHTML = `<div class="dlg-back"><div class="dlg" role="alertdialog" aria-modal="true"><h3>${esc(title)}</h3>${text ? `<p>${text}</p>` : ''}
      ${input ? `<input id="dlgInput" class="field" type="${input.type || 'text'}" value="${esc(input.value || '')}">` : ''}
      <div class="dlg-btns${buttons.length > 2 ? ' col' : ''}">${buttons.map((b, i) => `<button class="btn ${b.kind || ''}" data-dlg="${i}">${esc(b.label)}</button>`).join('')}</div></div></div>`;
    el.hidden = false;
    const inp = $('#dlgInput');
    if (inp) { inp.focus(); if (inp.type === 'text') inp.select(); inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); finish(buttons.findIndex(b => b.kind === 'primary' || b.kind === 'primary danger')); } }); }
    function finish(i) {
      const b = buttons[i] || { value: null };
      const val = inp ? inp.value : undefined;
      el.hidden = true; el.innerHTML = ''; el.onclick = null;
      res({ value: b.value, input: val });
    }
    el.onclick = ev => {
      const b = ev.target.closest('[data-dlg]');
      if (b) finish(+b.dataset.dlg);
      else if (ev.target.classList.contains('dlg-back')) finish(buttons.findIndex(x => x.value === null));
    };
  });
}
async function confirmDlg(title, text, ok = 'OK', danger = false) {
  const r = await dlg({ title, text, buttons: [{ label: 'Скасувати', value: null }, { label: ok, value: true, kind: danger ? 'primary danger' : 'primary' }] });
  return r.value === true;
}
async function promptDlg(title, value = '', type = 'text') {
  const r = await dlg({ title, input: { value, type }, buttons: [{ label: 'Скасувати', value: null }, { label: 'OK', value: true, kind: 'primary' }] });
  return r.value ? r.input : null;
}
let toastT;
function toast(msg, ms = 2500) {
  const el = $('#toast'); el.textContent = msg; el.hidden = false; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => { el.classList.remove('show'); setTimeout(() => { el.hidden = true; }, 250); }, ms);
}

/* ================= Таймер відпочинку ================= */
let actx = null;
function unlockAudio() {
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
  } catch (_) { /* без звуку */ }
}
function alarm() {
  if (db.settings.vibrate && navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 500]);
  if (!db.settings.sound || !actx) return;
  const t0 = actx.currentTime;
  [0, 0.28, 0.56].forEach((dt, i) => {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.value = i === 2 ? 1320 : 880;
    o.connect(g); g.connect(actx.destination);
    g.gain.setValueAtTime(0.0001, t0 + dt);
    g.gain.exponentialRampToValueAtTime(0.35, t0 + dt + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + (i === 2 ? 0.45 : 0.22));
    o.start(t0 + dt); o.stop(t0 + dt + 0.5);
  });
}
function startRest(sec) { db.timer = { end: Date.now() + sec * 1000, total: sec, fired: false }; save(); tick(); }
function buildTimerBar() {
  $('#timerbar').innerHTML = `<div class="tb-prog"><i></i></div><div class="tb-row">${I.timer}<span class="tb-label">Відпочинок</span><b class="tb-time">0:00</b>
    <button class="tb-btn" data-a="timerAdd" data-d="-15">−15</button><button class="tb-btn" data-a="timerAdd" data-d="15">+15</button><button class="tb-btn x" data-a="timerStop" aria-label="Зупинити таймер">${I.x}</button></div>`;
}
function tick() {
  const el = $('#elapsed');
  if (el) { const s = fmtDur(Date.now() - +el.dataset.start); if (el.textContent !== s) el.textContent = s; }
  const bar = $('#timerbar'), t = db.timer;
  if (!t) { bar.hidden = true; return; }
  const left = Math.ceil((t.end - Date.now()) / 1000);
  if (left <= 0 && !t.fired) { t.fired = true; save(); alarm(); }
  if (left < -60) { db.timer = null; save(); bar.hidden = true; return; }
  bar.hidden = false;
  bar.classList.toggle('over', left <= 0);
  $('.tb-label', bar).textContent = left > 0 ? 'Відпочинок' : 'Час для наступного підходу!';
  $('.tb-time', bar).textContent = left > 0 ? fmtClock(left) : '';
  $('.tb-prog i', bar).style.width = (left > 0 ? clamp(left / t.total, 0, 1) * 100 : 0) + '%';
}

/* ================= Не вимикати екран ================= */
let wakeLock = null, wakeBusy = false;
async function syncWake() {
  if (!('wakeLock' in navigator) || wakeBusy) return;
  const st = ui.stack; let pi = st.length - 1; while (pi >= 0 && isSheet(st[pi])) pi--;
  const page = pi >= 0 ? st[pi] : null;
  const w = page && page.type === 'workout' ? getW(page.id) : null;
  const want = db.settings.wake && w && !w.finishedAt && document.visibilityState === 'visible';
  wakeBusy = true;
  try {
    if (want && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); }
    else if (!want && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (_) { /* не підтримується */ }
  wakeBusy = false;
}
document.addEventListener('visibilitychange', () => { syncWake(); tick(); });

/* ================= Старт ================= */
history.replaceState({ n: 0 }, '');
seedPrograms();
buildTimerBar();
render();
setInterval(tick, 250);
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  // Коли встановилася нова версія — один раз перезавантажити сторінку, щоб показати її.
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloaded) return;
    reloaded = true;
    location.reload();
  });
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {}));
}
