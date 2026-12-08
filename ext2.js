// ---------- Добавление клиента к уже существующей тренировке ----------
(function () {
var TT = ['Персональная', 'Сплит', 'Мини-группа'];
var BUSY_OFF = ['Отмена', 'Перенос', 'Не пришла', 'Скрыто'];
function $y(id) { return document.getElementById(id); }
function e3(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function mins(t) { var m = String(t || '').match(/(\d{1,2})[:.](\d{2})/); return m ? +m[1] * 60 + +m[2] : null; }
function low(a) { return a.map(function (x) { return String(x).toLowerCase(); }); }
function typeFor(n, cur) { return n >= 3 ? 'Мини-группа' : n === 2 ? 'Сплит' : (cur === 'Сплит' || cur === 'Мини-группа' ? 'Персональная' : cur); }
function curType() { var b = document.querySelector('#fType button.on'); return b ? b.dataset.v : ''; }
function pickType(t) { var b = document.querySelector('#fType button[data-v="' + t + '"]'); if (b && !b.classList.contains('on')) b.click(); }

// 1. Тип сам меняется по числу клиентов: 2 → Сплит, 3 → Мини-группа
var lastN = null;
function syncType() {
var t = curType(); if (TT.indexOf(t) < 0) return;
var n = formClients().length;
if (n === lastN) return; lastN = n;
if (n >= 1) pickType(typeFor(n, t));
}
var box = $y('fClients');
if (box) {
box.addEventListener('input', function () { setTimeout(syncType, 0); });
box.addEventListener('change', function () { setTimeout(syncType, 0); });
document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.ac-list, #fClients')) setTimeout(syncType, 50); });
new MutationObserver(function () { setTimeout(syncType, 0); }).observe(box, { childList: true, subtree: true });
}
var sf = $y('shForm');
if (sf) new MutationObserver(function () { if (sf.classList.contains('on')) lastN = formClients().length; })
.observe(sf, { attributes: true, attributeFilter: ['class'] });

// 2. Окно выбора: добавить к существующей тренировке или создать отдельно
var sh = document.createElement('div'); sh.className = 'sheet'; sh.id = 'shJoin';
sh.innerHTML = '<div class="panel"><div class="mTop"><h3>На это время уже есть тренировка</h3><button class="mX" aria-label="Закрыть">✕</button></div>' +
'<div class="muted" id="jHead"></div><div id="jList"></div>' +
'<button class="btn w" id="jNew" style="margin-top:10px">Создать отдельную запись</button>' +
'<button class="btn w" id="jCancel" style="margin-top:8px">Отмена</button></div>';
document.body.appendChild(sh);
var st = document.createElement('style');
st.textContent = '#jList .btn{width:100%;text-align:left;margin-top:8px;padding:12px;line-height:1.35;border:2px solid var(--line)}#jList .btn b{display:block}#jList small{color:var(--muted)}';
document.head.appendChild(st);
function jClose() { sh.classList.remove('on'); }
sh.addEventListener('click', function (e) { if (e.target === sh) jClose(); });
sh.querySelector('.mX').onclick = jClose; $y('jCancel').onclick = jClose;

var orig = window.saveForm;
window.saveForm = async function (force) {
var type = segVal('fType'), date = $y('fDate').value, time = $y('fTime').value, cl = formClients();
if (force || S.edit || TT.indexOf(type) < 0 || !date || !time || !cl.length) return orig.apply(this, arguments);
var day;
try { day = await api('getDay', date); } catch (e) { return orig.apply(this, arguments); }
var m = mins(time), mine = low(cl);
var same = (day || []).filter(function (s) {
return mins(s.time) === m && TT.indexOf(s.type) >= 0 && BUSY_OFF.indexOf(s.status) < 0;
});
// Тот же человек уже записан на это время
var dup = same.filter(function (s) { return low(s.clients).some(function (c) { return mine.indexOf(c) >= 0; }); });
if (dup.length) {
var who = cl.filter(function (c) { return dup.some(function (s) { return low(s.clients).indexOf(c.toLowerCase()) >= 0; }); });
if (!confirm(who.join(', ') + ' уже записан(а) на ' + time + '. Всё равно создать ещё одну запись?')) return;
return orig.call(this, true);
}
var cand = same.filter(function (s) { return s.clients.length + cl.length <= 3; });
if (!same.length) return orig.apply(this, arguments);
$y('jHead').textContent = 'Добавить «' + cl.join(', ') + '» к тренировке в ' + time + '?';
$y('jList').innerHTML = cand.map(function (s, i) {
var n = s.clients.length + cl.length;
return '<button class="btn" data-i="' + i + '"><b>➕ ' + e3(s.clients.join(', ')) + ' + ' + e3(cl.join(', ')) + '</b>' +
'<small>' + e3(s.type) + ' → ' + typeFor(n, s.type) + ' · ' + e3(s.status) + '</small></button>';
}).join('') + (same.length > cand.length ? '<div class="muted" style="margin-top:8px">В тренировке может быть максимум 3 человека.</div>' : '');
$y('jList').onclick = async function (e) {
var b = e.target.closest('button[data-i]'); if (!b) return;
var s = cand[+b.dataset.i]; jClose();
var all = s.clients.concat(cl.filter(function (c) { return low(s.clients).indexOf(c.toLowerCase()) < 0; }));
var newOnes = cl.filter(function (c) { return low(S.clients).indexOf(c.toLowerCase()) < 0; });
if (newOnes.length && !confirm('Добавить нового клиента: ' + newOnes.join(', ') + '?')) return;
var pay = s.pay, fp = $y('fPay').value;
if (fp !== '' && pay !== '' && !isNaN(+pay) && !isNaN(+fp)) pay = +pay + +fp; else if (pay === '') pay = fp;
var note = [s.note, $y('fNote').value.trim()].filter(Boolean).join(' | ');
busy(true);
try {
await api('saveSession', { row: s.row, date: s.date, time: s.time, dur: s.dur, clients: all, type: typeFor(all.length, s.type),
status: s.status, pay: pay, method: s.method || $y('fMethod').value, note: note, moved: s.moved || '', force: true });
newOnes.forEach(function (n) { S.clients.push(n); }); fillClientList();
closeSheet('shForm'); toast('Добавлено: ' + all.join(', '));
setDay(s.date);
} catch (e2) {} finally { busy(false); }
};
$y('jNew').onclick = function () { jClose(); orig.call(window, true); };
sh.classList.add('on'); sh.querySelector('.panel').scrollTop = 0;
};

// 3. Кнопка «Добавить человека» в окне тренировки
var acts = document.querySelector('#shAct .acts');
if (acts) {
var ab = document.createElement('button'); ab.className = 'btn w'; ab.id = 'aAddCl'; ab.style.marginTop = '8px';
ab.textContent = '👥 Добавить человека';
acts.parentNode.insertBefore(ab, acts.nextSibling);
ab.onclick = function () {
var s = S.cur; if (!s) return;
if (s.clients.length >= 3) { toast('В тренировке уже 3 человека'); return; }
openForm(null, s); addClientInput('');
setTimeout(function () { var ins = $y('fClients').querySelectorAll('input'); if (ins.length) ins[ins.length - 1].focus(); }, 80);
};
var oAct = window.openAct;
window.openAct = function (row) {
oAct.apply(this, arguments);
var s = S.cur; ab.hidden = !s || TT.indexOf(s.type) < 0;
};
}
})();
