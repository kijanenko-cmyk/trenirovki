(function () {
var st = document.createElement('style');
st.textContent = '.cl-row{position:relative}' +
'.ac-list{position:absolute;left:0;right:48px;top:100%;z-index:40;background:#fff;border:1px solid var(--line);border-radius:12px;box-shadow:0 8px 22px rgba(0,0,0,.18);max-height:260px;overflow:auto;margin-top:4px}' +
'.ac-list button{display:block;width:100%;text-align:left;border:0;background:none;padding:12px 14px;font-size:16px;border-bottom:1px solid var(--line);color:var(--ink)}' +
'.ac-list button:last-child{border-bottom:0}.ac-list button:active{background:#f1edf6}' +
'.ac-list .ac-new{color:var(--acc2);font-weight:600}';
document.head.appendChild(st);

var box = null, picking = false;
function close() { if (box) { box.remove(); box = null; } }
function norm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е').trim(); }
function clients() { try { return S.clients || []; } catch (e) { return []; } }

function show(inp) {
close();
var q = norm(inp.value);
var used = [].slice.call(document.querySelectorAll('.cl-row input'))
.filter(function (x) { return x !== inp; }).map(function (x) { return norm(x.value); });
var all = clients();
var starts = [], contains = [];
all.forEach(function (c) {
var n = norm(c);
if (used.indexOf(n) >= 0) return;
if (!q || n.indexOf(q) === 0 || n.split(/[\s(]+/).some(function (w) { return w.indexOf(q) === 0; })) starts.push(c);
else if (n.indexOf(q) >= 0) contains.push(c);
});
var items = starts.concat(contains);
var exact = all.some(function (c) { return norm(c) === q; });
if (!items.length && (!q || exact)) return;
box = document.createElement('div');
box.className = 'ac-list';
box.addEventListener('mousedown', function (e) { e.preventDefault(); });
items.forEach(function (c) {
var b = document.createElement('button');
b.type = 'button'; b.textContent = c;
b.onclick = function () { pick(inp, c); };
box.appendChild(b);
});
if (q && !exact) {
var nb = document.createElement('button');
var name = inp.value.trim();
nb.type = 'button'; nb.className = 'ac-new';
nb.textContent = '+ Новый клиент «' + name + '»';
nb.onclick = function () { addNew(inp, name); };
box.appendChild(nb);
}
inp.parentNode.appendChild(box);
}

function pick(inp, name) {
picking = true;
inp.value = name;
inp.dispatchEvent(new Event('input', { bubbles: true }));
picking = false;
close();
inp.blur();
}

async function addNew(inp, name) {
name = name.charAt(0).toUpperCase() + name.slice(1);
close();
try {
await api('addClient', { name: name });
clients().push(name);
try { fillClientList(); } catch (e) {}
toast('Клиент «' + name + '» добавлен');
} catch (e) { return; }
pick(inp, name);
}

document.addEventListener('focusin', function (e) {
var t = e.target;
if (t.matches && t.matches('.cl-row input')) { t.removeAttribute('list'); show(t); }
else if (!(t.closest && t.closest('.ac-list'))) close();
});
document.addEventListener('input', function (e) {
if (!picking && e.target.matches && e.target.matches('.cl-row input')) show(e.target);
});
document.addEventListener('pointerdown', function (e) {
if (!(e.target.closest && e.target.closest('.cl-row'))) close();
});
})();

// ---------- Своя длительность ----------
(function () {
var st = document.createElement('style');
st.textContent = '#fDurIn{width:110px;font-size:16px;padding:8px 10px;border:1px solid var(--line);border-radius:20px;text-align:center}' +
'#fDurHint{font-size:12px;color:var(--muted);align-self:center}';
document.head.appendChild(st);
var dur = document.getElementById('fDur');
if (!dur) return;
var PRESETS = ['45', '60', '90'];

function label(v) {
v = Number(v);
if (!v) return 'Своё…';
if (v >= 60 && v % 60 === 0) return (v / 60) + ' ч';
if (v > 60) return Math.floor(v / 60) + ' ч ' + (v % 60) + ' мин';
return v + ' мин';
}
function hideInput() {
var i = document.getElementById('fDurIn'), h = document.getElementById('fDurHint');
if (i) i.remove(); if (h) h.remove();
}
function showInput(btn) {
if (document.getElementById('fDurIn')) { document.getElementById('fDurIn').focus(); return; }
var inp = document.createElement('input');
inp.id = 'fDurIn'; inp.type = 'number'; inp.inputMode = 'numeric'; inp.min = '1'; inp.max = '600';
inp.placeholder = 'минут'; inp.value = btn.dataset.v || '';
var hint = document.createElement('span');
hint.id = 'fDurHint'; hint.textContent = 'напр. 10, 30, 120 = 2 ч';
inp.oninput = function () {
var v = Math.max(0, Math.min(600, parseInt(inp.value, 10) || 0));
btn.dataset.v = v ? String(v) : '';
btn.textContent = label(v);
};
dur.appendChild(inp); dur.appendChild(hint);
inp.focus();
}
function addCustom() {
if (dur.querySelector('.dur-custom')) return;
var b = document.createElement('button');
b.type = 'button'; b.className = 'dur-custom'; b.dataset.v = '';
b.textContent = 'Своё…';
var cur = '';
try { if (S.edit && PRESETS.indexOf(String(S.edit.dur)) < 0) cur = String(S.edit.dur || ''); } catch (e) {}
if (cur && !dur.querySelector('button.on')) { b.dataset.v = cur; b.textContent = label(cur); b.classList.add('on'); }
b.onclick = function () {
dur.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
showInput(b);
};
dur.appendChild(b);
}
dur.addEventListener('click', function (e) {
var t = e.target;
if (t.tagName === 'BUTTON' && !t.classList.contains('dur-custom')) {
hideInput();
var c = dur.querySelector('.dur-custom');
if (c && !c.dataset.v) c.textContent = 'Своё…';
}
});
new MutationObserver(function () { addCustom(); }).observe(dur, { childList: true });
addCustom();
})();

// ---------- Автосумма в форме ----------
(function () {
function prices() { try { return S.prices || {}; } catch (e) { return {}; } }
var auto = false;
function fillPay() {
var pay = document.getElementById('fPay'); if (!pay) return;
var st = document.querySelector('#fStatus button.on'), ty = document.querySelector('#fType button.on');
if (!st || st.dataset.v !== 'Проведена' || !ty) { if (auto) { pay.value = ''; auto = false; } return; }
if (pay.value !== '' && !auto) return;
var p = prices()[ty.dataset.v]; if (!p) { if (auto) { pay.value = ''; auto = false; } return; }
var n = [].slice.call(document.querySelectorAll('.cl-row input')).filter(function (i) { return i.value.trim(); }).length;
pay.value = p * Math.max(1, n); auto = true;
}
document.addEventListener('click', function (e) {
if (e.target.closest && e.target.closest('#fStatus, #fType, .cl-row, #fAddCl, .ac-list')) setTimeout(fillPay, 0);
});
document.addEventListener('input', function (e) {
if (e.target.id === 'fPay') auto = false;
else if (e.target.matches && e.target.matches('.cl-row input')) setTimeout(fillPay, 0);
});
var sh = document.getElementById('shForm');
if (sh) new MutationObserver(function () { if (sh.classList.contains('on')) { auto = false; setTimeout(fillPay, 50); } })
.observe(sh, { attributes: true, attributeFilter: ['class'] });
var origApi = window.api;
window.api = async function (fn) {
var r = await origApi.apply(this, arguments);
if (fn === 'getInit' && r && r.prices) { try { S.prices = r.prices; } catch (e) {} }
return r;
};
setTimeout(function () {
try { if (!S.prices && localStorage.getItem('apiKey')) origApi('getInit').then(function (r) { if (r && r.prices) S.prices = r.prices; }).catch(function () {}); } catch (e) {}
}, 1500);
})();

// ---------- Главный экран, календарь, заработок ----------
(function () {
var css = document.createElement('style');
css.textContent = [
'.tabs{display:none}',
'#topbar{display:flex;align-items:center;height:52px;padding:0 6px}',
'#topbar .bk{background:none;border:0;color:#fff;font-size:30px;width:44px;height:44px;line-height:1;padding:0 0 4px}',
'#topbar .tt{flex:1;font-size:18px;font-weight:600;text-align:center;margin-right:44px;color:#fff}',
'#topbar.home .bk{visibility:hidden}',
'.hello{margin:8px 2px 16px}.hello b{font-size:24px;display:block}.hello span{color:var(--muted);font-size:15px}',
'.tiles{display:grid;grid-template-columns:1fr 1fr;gap:12px}',
'.tile{background:#fff;border:1px solid var(--line);border-radius:18px;padding:16px 14px;text-align:left;min-height:124px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 2px 10px rgba(69,51,90,.07);font-family:inherit;color:var(--ink);cursor:pointer}',
'.tile:active{transform:scale(.97)}',
'.tile .ic{width:44px;height:44px;border-radius:13px;display:flex;align-items:center;justify-content:center;font-size:23px}',
'.tile b{font-size:17px;display:block;margin-top:10px}',
'.tile small{color:var(--muted);font-size:13px;display:block;margin-top:2px}',
'.tile.wide{grid-column:1/-1;flex-direction:row;align-items:center;justify-content:flex-start;min-height:0;gap:14px;background:var(--acc);border-color:var(--acc);color:#fff}',
'.tile.wide b{margin:0}.tile.wide small{color:#d9cfe6}',
'.mnav{display:flex;align-items:center;gap:8px;margin-bottom:10px}.mnav b{flex:1;text-align:center;font-size:19px}',
'.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;background:#fff;border:1px solid var(--line);border-radius:16px;padding:8px 6px}',
'.cal .wd{text-align:center;font-size:12px;color:var(--muted);padding:2px 0 6px}',
'.cal .dd{min-height:58px;border-radius:12px;border:0;background:none;display:flex;flex-direction:column;align-items:center;padding:5px 0 4px;font-size:16px;color:var(--ink);font-family:inherit;cursor:pointer}',
'.cal .dd .n{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center}',
'.cal .dd.we .n{color:#a0597a}',
'.cal .dd.today .n{background:var(--acc);color:#fff;font-weight:600}',
'.cal .dd.sel{background:#ece5f5}',
'.cal .dd i{font-style:normal;font-size:11px;font-weight:600;margin-top:3px;padding:1px 7px;border-radius:9px}',
'.cal .dd i.ok{background:var(--okbg);color:var(--ok)}.cal .dd i.plan{background:var(--planbg);color:var(--plan)}',
'.dlist{margin-top:14px}.dlist h4{margin:0 0 8px;font-size:17px}',
'.dit{display:flex;gap:10px;align-items:flex-start;background:#fff;border:1px solid var(--line);border-left:4px solid var(--acc2);border-radius:10px;padding:9px 10px;margin-bottom:6px;cursor:pointer}',
'.dit .tm{font-weight:600;width:46px;flex:none}.dit .bd{flex:1}.dit small{display:block;color:var(--muted);font-size:13px;margin-top:2px}',
'.dit.ok{border-left-color:var(--ok)}.dit.no{border-left-color:var(--no);opacity:.75}.dit.mv{border-left-color:var(--mv)}.dit.plan{border-left-color:var(--plan)}.dit.hid{border-left-color:#bbb;color:var(--muted)}',
'.money{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px;margin:0 0 12px}',
'.money .big{font-size:30px;font-weight:700}.money .lbl{font-size:13px;color:var(--muted)}',
'.money .split{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}',
'.money .split div{border-radius:12px;padding:10px}.money .tr{background:var(--okbg)}.money .gy{background:#f1edf6}',
'.money .split b{font-size:20px;display:block}.money .sub{font-size:13px;color:var(--muted);margin-top:8px}',
'.box{background:#fff;border:1px solid var(--line);border-radius:16px;margin:0 0 12px;overflow:hidden}',
'.box h4{margin:0;padding:12px 14px 8px;font-size:16px}',
'.mrow{display:grid;grid-template-columns:1.1fr 1fr 1fr 1fr;gap:4px;padding:10px 14px;font-size:14px;border-top:1px solid var(--line);text-align:right;cursor:pointer}',
'.mrow>:first-child{text-align:left}.mrow.h{font-size:12px;color:var(--muted);cursor:default}.mrow.t{font-weight:700;cursor:default}.mrow.cur{background:#f4f0f9}',
'.prow{display:flex;align-items:center;gap:8px;padding:11px 14px;border-top:1px solid var(--line)}',
'.prow .nm{flex:1}.prow .nm small{display:block;color:var(--muted);font-size:12px}',
'.prow .pv{font-weight:700;font-size:17px}.prow input{width:86px;padding:7px 8px;text-align:right}',
'.hint{color:var(--muted);font-size:13px;padding:0 4px 12px}'
].join('\n');
document.head.appendChild(css);

var MN = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
var WDS = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
var TITLES = { home: 'Тренировки', day: 'День', cal: 'Календарь', clients: 'Клиенты', earn: 'Заработок', stats: 'Статистика' };
var CANCEL = ['Отмена', 'Перенос', 'Не пришла', 'Скрыто'];
function fmt(n) { return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
function pl(n, a, b, c) { var m = n % 10, h = n % 100; return n + ' ' + (m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c); }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function todayIso() { if (S.today) return S.today; var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function ymShift(ym, n) { var y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1 + n; y += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return y + '-' + pad(m + 1); }
function ymTitle(ym) { return MN[+ym.slice(5, 7) - 1] + ' ' + ym.slice(0, 4); }
function isTrain(s) { return TRAIN_TYPES.indexOf(s.type) >= 0; }
function lsg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lss(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
async function cached(fn, arg) {
var k = 'c2:' + fn + ':' + (arg || '');
try { var r = arg === undefined ? await api(fn) : await api(fn, arg); lss(k, JSON.stringify(r)); return r; }
catch (e) { var c = lsg(k); if (c) { setOffline(true); return JSON.parse(c); } throw e; }
}

// Шапка с кнопкой «назад» и разделы
var hdr = document.querySelector('header');
var tb = document.createElement('div'); tb.id = 'topbar'; tb.className = 'home';
tb.innerHTML = '<button class="bk" aria-label="Назад">‹</button><div class="tt">Тренировки</div>';
hdr.appendChild(tb);
var main = $('main');
function sec(id, html) { var s = document.createElement('section'); s.id = id; s.hidden = true; s.innerHTML = html; main.insertBefore(s, main.firstChild); }
sec('v-earn', '<div class="mnav"><button class="btn" data-em="-1">‹</button><b id="eTitle"></b><button class="btn" data-em="1">›</button></div><div id="eBody"></div>');
sec('v-cal', '<div class="mnav"><button class="btn" data-cm="-1">‹</button><b id="cTitle"></b><button class="btn" data-cm="1">›</button></div><div class="muted" id="cSum" style="text-align:center;margin:-4px 0 10px"></div><div class="cal" id="cGrid"></div><div class="dlist" id="cDay"></div>');
sec('v-home', '<div class="hello"><b>Привет, Ангелина!</b><span id="hDate"></span></div><div class="tiles" id="tiles"></div>');

var cur = 'home', todayList = null, earn = null;
try { earn = JSON.parse(lsg('c2:getEarnings:') || 'null'); } catch (e) {}

function go(v, push) {
cur = v;
['home', 'cal', 'earn'].forEach(function (x) { $('v-' + x).hidden = x !== v; });
if (v === 'day' || v === 'clients' || v === 'stats') document.querySelector('.tabs button[data-v="' + v + '"]').click();
else { ['day', 'clients', 'stats'].forEach(function (x) { $('v-' + x).hidden = true; }); $('fab').style.display = 'none'; }
tb.className = v === 'home' ? 'home' : '';
tb.querySelector('.tt').textContent = TITLES[v];
if (v === 'home') renderHome();
if (v === 'cal') loadCal();
if (v === 'earn') loadEarn();
if (push !== false) { try { history.pushState({ v: v }, ''); } catch (e) {} }
window.scrollTo(0, 0);
}
tb.querySelector('.bk').onclick = function () {
if (history.state && history.state.v && history.state.v !== 'home') history.back(); else go('home', false);
};
window.addEventListener('popstate', function (e) {
document.querySelectorAll('.sheet.on').forEach(function (s) { s.classList.remove('on'); });
go((e.state && e.state.v) || 'home', false);
});

// ----- Главный экран -----
function todaySub() {
var list = todayList || (S.today && S.day === S.today ? S.items : null);
if (!list) return 'Расписание на день';
var n = list.filter(function (s) { return isTrain(s) && CANCEL.indexOf(s.status) < 0; }).length;
return n ? pl(n, 'тренировка', 'тренировки', 'тренировок') : 'Тренировок нет';
}
function earnSub() {
if (!earn) return 'Приход, доля, цены';
var ym = todayIso().slice(0, 7), m = earn.months.filter(function (x) { return x.ym === ym; })[0];
return MN[+ym.slice(5, 7) - 1] + ': ' + fmt(m ? m.trainer : 0) + ' грн';
}
function tile(v, ic, bg, title, sub, cls) {
return '<button class="tile ' + (cls || '') + '" data-go="' + v + '"><span class="ic" style="background:' + bg + '">' + ic + '</span>' +
'<span><b>' + title + '</b><small>' + sub + '</small></span></button>';
}
function renderHome() {
var d = new Date(todayIso() + 'T12:00:00');
$('hDate').textContent = cap(WD[d.getDay()]) + ', ' + d.getDate() + ' ' + MON[d.getMonth()];
$('tiles').innerHTML =
tile('new', '＋', 'rgba(255,255,255,.18)', 'Новая запись', 'Записать тренировку', 'wide') +
tile('day', '🕘', '#e5edfb', 'Сегодня', todaySub()) +
tile('cal', '📅', '#efe9f6', 'Календарь', 'Весь месяц по дням') +
tile('clients', '👥', '#fff3d6', 'Клиенты', (S.clients && S.clients.length ? S.clients.length + ' в базе' : 'Список и карточки')) +
tile('earn', '💰', '#e3f3e8', 'Заработок', earnSub()) +
tile('stats', '📊', '#fbe4e2', 'Статистика', 'Отмены, дни, топ');
}

// ----- Календарь -----
var calYm = null, calSel = null, monthData = {};
async function loadCal() {
if (!calYm) calYm = todayIso().slice(0, 7);
if (!calSel || calSel.slice(0, 7) !== calYm) calSel = todayIso().slice(0, 7) === calYm ? todayIso() : calYm + '-01';
renderCal();
var ym = calYm;
try { monthData[ym] = await cached('getMonth', ym); if (ym === calYm && cur === 'cal') renderCal(); } catch (e) {}
}
function byDay() {
var o = {}; (monthData[calYm] || []).forEach(function (s) { (o[s.date] = o[s.date] || []).push(s); }); return o;
}
function renderCal() {
var list = monthData[calYm], bd = byDay();
var y = +calYm.slice(0, 4), m = +calYm.slice(5, 7) - 1;
$('cTitle').textContent = ymTitle(calYm);
var off = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate(), t = todayIso();
var h = WDS.map(function (w) { return '<div class="wd">' + w + '</div>'; }).join(''), done = 0, plan = 0;
for (var i = 0; i < off; i++) h += '<div></div>';
for (var d = 1; d <= days; d++) {
var iso = calYm + '-' + pad(d), arr = (bd[iso] || []).filter(isTrain);
var nd = arr.filter(function (s) { return s.status === 'Проведена'; }).length;
var np = arr.filter(function (s) { return s.status === 'Запланирована'; }).length;
done += nd; plan += np;
var wd = (off + d - 1) % 7;
var cls = 'dd' + (wd >= 5 ? ' we' : '') + (iso === t ? ' today' : '') + (iso === calSel ? ' sel' : '');
var badge = nd + np ? '<i class="' + (np && !nd ? 'plan' : 'ok') + '">' + (nd + np) + '</i>' : '';
h += '<button class="' + cls + '" data-day="' + iso + '"><span class="n">' + d + '</span>' + badge + '</button>';
}
$('cGrid').innerHTML = h;
$('cSum').textContent = list ? 'Проведено: ' + done + ' · запланировано: ' + plan : 'Загрузка…';
renderCalDay();
}
function renderCalDay() {
var arr = (byDay()[calSel] || []).slice().sort(function (a, b) { return (a.time || '').localeCompare(b.time || ''); });
var d = new Date(calSel + 'T12:00:00');
var html = '<h4>' + cap(WD[d.getDay()]) + ', ' + d.getDate() + ' ' + MON[d.getMonth()] + '</h4>';
html += arr.map(function (s) {
var who = s.clients.length ? s.clients.join(', ') : (s.note || s.type);
var meta = s.type === 'Заметка' ? 'Заметка' : [s.type, s.dur + ' мин', s.pay ? s.pay + ' грн' : ''].filter(Boolean).join(' · ');
var chip = s.status ? '<span class="chip c-' + sc(s.status) + '">' + esc(s.status) + '</span>' : '';
return '<div class="dit ' + (s.status ? sc(s.status) : 'hid') + '" data-open="' + s.date + '"><span class="tm">' + esc(s.time || '📝') + '</span>' +
'<div class="bd">' + esc(who) + chip + '<small>' + esc(meta) + '</small></div></div>';
}).join('') || '<div class="muted" style="padding:6px 2px 10px">Записей нет</div>';
html += '<div class="row" style="margin-top:8px"><button class="btn" data-open="' + calSel + '">Открыть день</button><button class="btn p" data-add="' + calSel + '">+ Запись</button></div>';
$('cDay').innerHTML = html;
}

// ----- Заработок -----
var earnYm = null, editing = null;
async function loadEarn() {
if (!earnYm) earnYm = todayIso().slice(0, 7);
editing = null; renderEarn();
try { earn = await cached('getEarnings'); if (cur === 'earn') renderEarn(); } catch (e) {}
}
function renderEarn() {
$('eTitle').textContent = ymTitle(earnYm);
if (!earn) { $('eBody').innerHTML = '<div class="muted" style="text-align:center;padding:20px">Загрузка…</div>'; return; }
var pct = Math.round(earn.share * 100);
var mo = earn.months.filter(function (x) { return x.ym === earnYm; })[0] || { count: 0, people: 0, sum: 0, trainer: 0, gym: 0, avg: 0 };
var h = '<div class="money"><div class="lbl">Приход за месяц</div><div class="big">' + fmt(mo.sum) + ' грн</div>' +
'<div class="split"><div class="tr"><span class="lbl">Ангелине ' + pct + '%</span><b>' + fmt(mo.trainer) + ' грн</b></div>' +
'<div class="gy"><span class="lbl">Залу ' + (100 - pct) + '%</span><b>' + fmt(mo.gym) + ' грн</b></div></div>' +
'<div class="sub">' + pl(mo.count, 'тренировка', 'тренировки', 'тренировок') + ' · ' + mo.people + ' чел.-занятий · средний чек ' + fmt(mo.avg) + ' грн</div></div>';
var tot = { sum: 0, trainer: 0, gym: 0 };
h += '<div class="box"><h4>По месяцам</h4><div class="mrow h"><span>Месяц</span><span>Приход</span><span>Ангелине</span><span>Залу</span></div>' +
earn.months.map(function (x) {
tot.sum += x.sum; tot.trainer += x.trainer; tot.gym += x.gym;
return '<div class="mrow' + (x.ym === earnYm ? ' cur' : '') + '" data-ym="' + x.ym + '"><span>' + MN[+x.ym.slice(5, 7) - 1].slice(0, 3) + ' ' + x.ym.slice(2, 4) + '</span><span>' + fmt(x.sum) + '</span><span>' + fmt(x.trainer) + '</span><span>' + fmt(x.gym) + '</span></div>';
}).join('') +
'<div class="mrow t"><span>Всего</span><span>' + fmt(tot.sum) + '</span><span>' + fmt(tot.trainer) + '</span><span>' + fmt(tot.gym) + '</span></div></div>';
h += '<div class="box"><h4>Цены</h4>' + earn.prices.map(function (p) {
var per = /Персональ/.test(p.type) ? 'за занятие' : 'с человека';
var val = editing === 'p:' + p.type
? '<input type="number" inputmode="numeric" id="eIn" value="' + p.price + '"><button class="btn sm p" data-save-price="' + esc(p.type) + '">OK</button>'
: '<span class="pv">' + fmt(p.price) + ' грн</span><button class="btn sm" data-edit="p:' + esc(p.type) + '">Изменить</button>';
return '<div class="prow"><div class="nm">' + esc(p.type) + '<small>' + per + '</small></div>' + val + '</div>';
}).join('');
h += '<div class="prow"><div class="nm">Доля Ангелины<small>остальное — залу</small></div>' + (editing === 'share'
? '<input type="number" inputmode="numeric" id="eIn" value="' + pct + '"><button class="btn sm p" data-save-share>OK</button>'
: '<span class="pv">' + pct + '%</span><button class="btn sm" data-edit="share">Изменить</button>') + '</div></div>';
h += '<div class="hint">Новая цена действует для новых тренировок. Прошлые месяцы не пересчитываются.</div>';
$('eBody').innerHTML = h;
var inp = $('eIn'); if (inp) { inp.focus(); inp.select(); }
}
async function savePrice(type) {
var v = parseInt($('eIn').value, 10);
if (!(v > 0)) { toast('Введите цену'); return; }
busy(true);
try { earn = await api('updatePrice', type, v); try { S.prices[type] = v; } catch (e) {} editing = null; renderEarn(); toast('Цена сохранена'); }
catch (e) {} finally { busy(false); }
}
async function saveShare() {
var v = parseInt($('eIn').value, 10);
if (!(v > 0 && v < 100)) { toast('Введите процент от 1 до 99'); return; }
busy(true);
try { earn = await api('setShare', v / 100); editing = null; renderEarn(); toast('Доля сохранена'); }
catch (e) {} finally { busy(false); }
}

// ----- Нажатия -----
main.addEventListener('click', function (e) {
var t = e.target.closest ? e.target.closest('[data-go],[data-cm],[data-day],[data-open],[data-add],[data-em],[data-ym],[data-edit],[data-save-price],[data-save-share]') : null;
if (!t) return;
var ds = t.dataset;
if (ds.go) {
if (ds.go === 'new') { openForm(); return; }
go(ds.go);
if (ds.go === 'day') goToday();
} else if (ds.cm) { calYm = ymShift(calYm, +ds.cm); calSel = null; loadCal(); }
else if (ds.day) { calSel = ds.day; renderCal(); }
else if (ds.open) { go('day'); setDay(ds.open); }
else if (ds.add) { go('day'); setDay(ds.add); openForm(); }
else if (ds.em) { earnYm = ymShift(earnYm, +ds.em); renderEarn(); }
else if (ds.ym) { earnYm = ds.ym; renderEarn(); window.scrollTo(0, 0); }
else if (ds.edit) { editing = ds.edit; renderEarn(); }
else if (ds.savePrice) savePrice(ds.savePrice);
else if (t.hasAttribute('data-save-share')) saveShare();
});
main.addEventListener('keydown', function (e) {
if (e.key === 'Enter' && e.target.id === 'eIn') { var b = e.target.parentNode.querySelector('[data-save-price],[data-save-share]'); if (b) b.click(); }
});

// Следим за данными: сегодняшний день и заработок для плиток
var prevApi = window.api;
window.api = async function (fn, a) {
var r = await prevApi.apply(this, arguments);
if (fn === 'getDay' && a && a === S.today) { todayList = r; if (cur === 'home') renderHome(); }
if (fn === 'getInit' && cur === 'home') renderHome();
return r;
};
var tries = 0, iv = setInterval(function () {
if (S.today || ++tries > 40) {
clearInterval(iv);
if (cur === 'home') renderHome();
if (S.today) cached('getEarnings').then(function (r) { earn = r; if (cur === 'home') renderHome(); }).catch(function () {});
}
}, 500);

window.UI = { loadCal: loadCal, loadEarn: loadEarn, renderHome: renderHome, editing: function () { return editing; } }; try { history.replaceState({ v: 'home' }, ''); } catch (e) {}
go('home', false);
})();

// ---------- Обновление данных ----------
(function () {
var st = document.createElement('style');
st.textContent = '#topbar{position:relative}#topbar .rf{position:absolute;right:6px;top:4px;background:none;border:0;color:#fff;font-size:24px;width:44px;height:44px}' +
'#topbar .rf.spin{animation:rfspin .8s linear infinite}@keyframes rfspin{to{transform:rotate(360deg)}}';
document.head.appendChild(st);
var tb = document.getElementById('topbar'); if (!tb || !window.UI) return;
var btn = document.createElement('button'); btn.className = 'rf'; btn.setAttribute('aria-label', 'Обновить'); btn.textContent = '⟳';
tb.appendChild(btn);
var last = Date.now(), running = false;
function view() { return ['home', 'day', 'cal', 'earn', 'clients', 'stats'].filter(function (x) { var e = document.getElementById('v-' + x); return e && !e.hidden; })[0] || 'home'; }
function sheetOpen() { return !!document.querySelector('.sheet.on'); }
function typing() { var a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName); }
async function refresh(mode) { // mode: 'manual' | 'wake' | 'timer'
if (running) return; running = true; btn.classList.add('spin');
try {
var v = view();
if (mode !== 'timer' || v === 'home') {
var r = await api('getInit');
S.today = r.today; S.clients = r.clients; if (r.prices) S.prices = r.prices;
try { fillClientList(); } catch (e) {}
}
if (v === 'day' && S.day) { S.items = await api('getDay', S.day); if (!sheetOpen()) renderDay(); }
else if (v === 'home') { if (S.today) await api('getDay', S.today); await UI.loadEarn(); UI.renderHome(); }
else if (v === 'cal') await UI.loadCal();
else if (v === 'earn') { if (!UI.editing()) await UI.loadEarn(); }
else if (v === 'clients' && mode !== 'timer') await loadClients();
else if (v === 'stats' && mode !== 'timer') await loadStats();
last = Date.now();
if (mode === 'manual') toast('Обновлено');
} catch (e) {} finally { running = false; btn.classList.remove('spin'); }
}
btn.onclick = function () { refresh('manual'); };
function auto(mode) { if (document.hidden || sheetOpen() || typing() || !navigator.onLine || !localStorage.getItem('apiKey')) return; refresh(mode); }
// Раз в минуту, пока приложение открыто
setInterval(function () { if (Date.now() - last >= 60000) auto('timer'); }, 15000);
// Когда вернулись в приложение или появился интернет
document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - last > 15000) auto('wake'); });
window.addEventListener('focus', function () { if (Date.now() - last > 15000) auto('wake'); });
window.addEventListener('online', function () { auto('wake'); }); var ps = document.createElement('style'); ps.textContent = '#ptr{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 56px);transform:translate(-50%,0);width:38px;height:38px;border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.25);color:var(--acc);font-size:22px;display:flex;align-items:center;justify-content:center;opacity:0;z-index:15;pointer-events:none;transition:opacity .2s}'; document.head.appendChild(ps); var ptr = document.createElement('div'); ptr.id = 'ptr'; ptr.textContent = '⟳'; document.body.appendChild(ptr); var y0 = null, dy = 0; document.addEventListener('touchstart', function (e) { y0 = (window.scrollY <= 0 && !sheetOpen() && e.touches.length === 1) ? e.touches[0].clientY : null; dy = 0; }, { passive: true }); document.addEventListener('touchmove', function (e) { if (y0 === null) return; dy = e.touches[0].clientY - y0; if (dy <= 0 || window.scrollY > 0) { ptr.style.opacity = 0; return; } var d = Math.min(dy, 140); ptr.style.transform = 'translate(-50%,' + (d * 0.5) + 'px) rotate(' + (d * 3) + 'deg)'; ptr.style.opacity = Math.min(1, d / 80); }, { passive: true }); document.addEventListener('touchend', function () { if (y0 !== null && dy > 90) refresh('manual'); y0 = null; dy = 0; ptr.style.transform = 'translate(-50%,0)'; ptr.style.opacity = 0; }, { passive: true });
})();

// ---------- Восстановление кода по почте ----------
(function () {
var lg = document.getElementById('login'); if (!lg) return;
var st = document.createElement('style');
st.textContent = '#lgForgot{background:none!important;border:0;color:#d9cfe6!important;font-size:15px!important;text-decoration:underline;padding:4px!important;font-weight:400!important}' +
'#lgRec{display:none;flex-direction:column;align-items:center;gap:10px}#lgRec input{letter-spacing:0!important;font-size:17px!important;width:260px!important}';
document.head.appendChild(st);
var a = document.createElement('button'); a.id = 'lgForgot'; a.textContent = 'Забыли код?';
var box = document.createElement('div'); box.id = 'lgRec';
box.innerHTML = '<div>Введите вашу почту — код придёт письмом</div><input id="lgMail" type="email" inputmode="email" autocomplete="email" placeholder="почта@gmail.com">' +
'<button id="lgSend">Отправить код</button><small id="lgRecMsg"></small>';
lg.appendChild(a); lg.appendChild(box);
a.onclick = function () { box.style.display = 'flex'; a.style.display = 'none'; document.getElementById('lgMail').focus(); };
document.getElementById('lgSend').onclick = async function () {
var em = document.getElementById('lgMail').value.trim(), msg = document.getElementById('lgRecMsg');
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { msg.textContent = 'Введите правильную почту'; return; }
msg.textContent = 'Отправляю…';
try {
var r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: 'recoverCode', args: [em] }) });
var j = await r.json();
msg.textContent = j.ok ? 'Если эта почта привязана к приложению, письмо с кодом придёт в течение минуты. Проверьте и «Спам».' : 'Не получилось, попробуйте позже';
} catch (e) { msg.textContent = 'Нет интернета'; }
};
})();

// ---------- Вся база в телефоне (просмотр без интернета) ----------
(function () {
var SNAP = 'snap:v1', snap = null;
try { snap = JSON.parse(localStorage.getItem(SNAP) || 'null'); } catch (e) {}
function save(s) { snap = s; try { localStorage.setItem(SNAP, JSON.stringify(s)); } catch (e) {} }
var WRITES = ['saveSession', 'setStatus', 'deleteSession', 'addClient', 'updateClient', 'updatePrice', 'setShare'];
var LOCAL = ['getInit', 'getDay', 'getMonth', 'getMonthStats', 'getEarnings', 'getClients', 'getClientCard'];
var prevApi = window.api, lastSnap = 0, loading = false;

async function refreshSnap() {
if (loading || !navigator.onLine || !localStorage.getItem('apiKey')) return;
loading = true;
try { var s = await prevApi('getSnapshot'); if (s && s.trains) { save(s); lastSnap = Date.now(); } } catch (e) {} finally { loading = false; }
}
function banner() {
var b = document.getElementById('offline');
if (b && snap) b.textContent = 'Нет интернета — данные сохранены на телефоне ' + snap.at;
}

// --- расчёты по сохранённой копии (как на сервере) ---
function num(p) { var s = String(p == null ? '' : p).replace(/\s/g, '').replace(',', '.'); return s === '' || isNaN(+s) ? null : +s; }
function sum(s) {
if (s.status !== 'Проведена') return 0;
var p = num(s.pay); if (p !== null) return p;
var pr = snap.prices[s.type]; return pr ? pr * Math.max(1, s.clients.length) : 0;
}
function mins(t) { var m = String(t || '').match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : 0; }
function local(fn, a) {
var T = snap.trains, today = new Date(), pad = function (n) { return (n < 10 ? '0' : '') + n; };
var tIso = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate());
if (fn === 'getInit') return { today: tIso, clients: snap.clients.filter(function (c) { return c.active; }).map(function (c) { return c.name; }).sort(function (x, y) { return x.localeCompare(y, 'ru'); }), types: snap.types, statuses: snap.statuses, methods: snap.methods, prices: snap.prices };
if (fn === 'getDay') return T.filter(function (s) { return s.date === a; }).sort(function (x, y) { return mins(x.time) - mins(y.time); });
if (fn === 'getMonth') return T.filter(function (s) { return s.date.slice(0, 7) === a; }).sort(function (x, y) { return (x.date + x.time).localeCompare(y.date + y.time); });
if (fn === 'getClients') return snap.clients.slice().sort(function (x, y) { return x.name.localeCompare(y.name, 'ru'); });
if (fn === 'getClientCard') {
var c = snap.clients.filter(function (x) { return x.name === a; })[0]; if (!c) throw new Error('Клиент не найден');
var h = T.filter(function (s) { return s.clients.indexOf(a) >= 0; }).sort(function (x, y) { return (y.date + y.time).localeCompare(x.date + x.time); });
var cnt = {}; h.forEach(function (s) { cnt[s.status] = (cnt[s.status] || 0) + 1; });
return Object.assign({}, c, { stats: cnt, history: h.slice(0, 15) });
}
if (fn === 'getEarnings') {
var by = {};
T.forEach(function (s) { var m = sum(s); if (!(m > 0) || !s.date) return; var k = s.date.slice(0, 7); var o = by[k] || (by[k] = { ym: k, count: 0, people: 0, sum: 0 }); o.count++; o.people += Math.max(1, s.clients.length); o.sum += m; });
return { share: snap.share, prices: snap.priceList, months: Object.keys(by).sort().reverse().map(function (k) { var o = by[k]; o.trainer = Math.round(o.sum * snap.share); o.gym = o.sum - o.trainer; o.avg = Math.round(o.sum / o.count); return o; }) };
}
if (fn === 'getMonthStats') {
var list = T.filter(function (s) { return s.date.slice(0, 7) === a && s.type !== 'Заметка'; });
var bs = {}, bc = {}, wd = [0, 0, 0, 0, 0, 0, 0], tot = 0, ppl = 0, paid = 0;
list.forEach(function (s) {
bs[s.status] = (bs[s.status] || 0) + 1;
var m = sum(s); if (m > 0) { tot += m; paid++; ppl += Math.max(1, s.clients.length); }
if (s.status === 'Проведена') { s.clients.forEach(function (n) { bc[n] = (bc[n] || 0) + 1; }); wd[(new Date(s.date + 'T12:00:00').getDay() + 6) % 7]++; }
});
var tr = Math.round(tot * snap.share);
return { total: list.length, byStatus: bs, byWeekday: wd,
top: Object.keys(bc).map(function (k) { return [k, bc[k]]; }).sort(function (x, y) { return y[1] - x[1]; }).slice(0, 10),
money: { sum: tot, trainer: tr, gym: tot - tr, share: snap.share, people: ppl, paid: paid, avg: paid ? Math.round(tot / paid) : 0 } };
}
}

window.api = async function (fn, a) {
if (snap && LOCAL.indexOf(fn) >= 0 && !navigator.onLine) { setOffline(true); banner(); return local(fn, a); }
try {
var r = await prevApi.apply(this, arguments);
if (WRITES.indexOf(fn) >= 0) setTimeout(refreshSnap, 500);
else if (Date.now() - lastSnap > 5 * 60000) setTimeout(refreshSnap, 1500);
return r;
} catch (e) {
if (snap && LOCAL.indexOf(fn) >= 0 && String(e && e.message) !== 'BADKEY') { setOffline(true); banner(); return local(fn, a); }
throw e;
}
};
window.addEventListener('online', function () { setTimeout(refreshSnap, 1000); });
setTimeout(refreshSnap, 3000);
})();

// ---------- Выход из приложения ----------
(function () {
var home = document.getElementById('v-home'); if (!home) return;
var st = document.createElement('style');
st.textContent = '#logout{display:block;margin:28px auto 8px;background:none;border:1px solid var(--line);border-radius:20px;padding:10px 22px;color:var(--muted);font-size:15px;font-family:inherit}';
document.head.appendChild(st);
var b = document.createElement('button'); b.id = 'logout'; b.textContent = 'Выйти из приложения';
home.appendChild(b);
b.onclick = function () {
if (!confirm('Выйти из приложения?\nДля входа снова понадобится код доступа. Сохранённые на телефоне данные будут удалены.')) return;
try {
var del = [];
for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k === 'apiKey' || k === 'snap:v1' || k.indexOf('c2:') === 0 || k.indexOf('c:') === 0) del.push(k); }
del.forEach(function (k) { localStorage.removeItem(k); });
} catch (e) {}
location.reload();
};
})();
