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

// ---------- Деньги: автосумма и статистика ----------
(function () {
var st = document.createElement('style');
st.textContent = '.money{background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px;margin:10px 0}' +
'.money .big{font-size:28px;font-weight:700}.money .lbl{font-size:13px;color:var(--muted)}' +
'.money .split{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}' +
'.money .split div{border-radius:10px;padding:10px}.money .tr{background:#e3f3e8}.money .gy{background:#f1edf6}' +
'.money .split b{font-size:20px;display:block}.money .sub{font-size:13px;color:var(--muted);margin-top:8px}';
document.head.appendChild(st);
function fmt(n) { return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
function prices() { try { return S.prices || {}; } catch (e) { return {}; } }

// Автосумма в форме: при «Проведена» подставить цену, если поле пустое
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
// Новая форма — сбросить признак автосуммы
var sh = document.getElementById('shForm');
if (sh) new MutationObserver(function () { if (sh.classList.contains('on')) { auto = false; setTimeout(fillPay, 50); } })
.observe(sh, { attributes: true, attributeFilter: ['class'] });

// Деньги в статистике
var origApi = window.api;
window.api = async function (fn) {
var r = await origApi.apply(this, arguments);
if (fn === 'getInit' && r && r.prices) { try { S.prices = r.prices; } catch (e) {} }
if (fn === 'getMonthStats' && r && r.money) setTimeout(function () { showMoney(r.money); }, 0);
return r;
};
// Цены загружаются при старте раньше этого файла — подтянуть их отдельно
setTimeout(function () {
try { if (!S.prices && localStorage.getItem('apiKey')) origApi('getInit').then(function (r) { if (r && r.prices) S.prices = r.prices; }).catch(function () {}); } catch (e) {}
}, 1500);
function showMoney(m) {
var body = document.getElementById('sBody'); if (!body) return;
var old = body.querySelector('.money'); if (old) old.remove();
var pct = Math.round((m.share || 0.45) * 100);
var d = document.createElement('div'); d.className = 'money';
d.innerHTML = '<div class="lbl">Приход за месяц</div><div class="big">' + fmt(m.sum) + ' грн</div>' +
'<div class="split"><div class="tr"><span class="lbl">Тренеру ' + pct + '%</span><b>' + fmt(m.trainer) + ' грн</b></div>' +
'<div class="gy"><span class="lbl">Залу ' + (100 - pct) + '%</span><b>' + fmt(m.gym) + ' грн</b></div></div>' +
'<div class="sub">' + m.paid + ' тренировок · ' + m.people + ' человеко-занятий · средний чек ' + fmt(m.avg) + ' грн</div>';
body.insertBefore(d, body.firstChild);
}
})();
