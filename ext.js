// ---------- Объединение клиентов (карточка клиента) ----------
(function () {
var card = document.getElementById('shClient'); if (!card) return;
var hist = document.getElementById('kHist');
var st = document.createElement('style');
st.textContent = '#mBtn{width:100%;margin:12px 0 4px}' +
'.mTop{position:sticky;top:-16px;z-index:5;display:flex;align-items:center;gap:8px;background:#fff;margin:-16px -16px 8px;padding:10px 10px 10px 16px;border-bottom:1px solid var(--line)}' +
'.mTop h3{flex:1;margin:0;font-size:16px}.mX{width:44px;height:44px;border-radius:50%;border:0;background:#f1edf6;font-size:22px;color:var(--ink);flex:none}' +
'#mList{max-height:38vh;overflow:auto;border:1px solid var(--line);border-radius:12px;margin:6px 0}' +
'#mList label,#mNames label{display:flex;gap:10px;align-items:center;margin:0;padding:11px 12px;border-bottom:1px solid var(--line);font-size:15px;color:var(--ink)}' +
'#mList label:last-child{border-bottom:0}#mList input,#mNames input[type=radio]{width:auto;flex:none}#mList small{margin-left:auto;color:var(--muted)}' +
'#mNames{border:1px solid var(--line);border-radius:12px}#mNames label:last-child{border-bottom:0}#mOwn{flex:1}' +
'#mSum{background:#f4f0f9;border-radius:12px;padding:10px 12px;margin:10px 0;font-size:14px}';
document.head.appendChild(st);

var btn = document.createElement('button'); btn.id = 'mBtn'; btn.className = 'btn'; btn.hidden = true;
btn.textContent = '🔗 Объединить с другим клиентом';
hist.parentNode.insertBefore(btn, hist);

var sh = document.createElement('div'); sh.className = 'sheet'; sh.id = 'shMerge';
sh.innerHTML = '<div class="panel"><div class="mTop"><h3>Объединить клиентов</h3><button class="mX" aria-label="Закрыть">✕</button></div>' +
'<div class="muted" id="mHead"></div>' +
'<label>1. Отметьте, кто ещё это тот же человек</label>' +
'<input id="mSearch" placeholder="Поиск по имени">' +
'<div id="mList"></div>' +
'<label>2. Как теперь будет называться клиент</label>' +
'<div id="mNames"></div>' +
'<div id="mSum"></div>' +
'<div class="row"><button class="btn" id="mCancel">Отмена</button><button class="btn p" id="mGo">Объединить</button></div></div>';
document.body.appendChild(sh);
function $m(id) { return document.getElementById(id); }
function esc2(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

var cur = null, all = [], picked = [];
function close() { if (history.state && history.state.merge) history.back(); else sh.classList.remove('on'); }
sh.addEventListener('click', function (e) { if (e.target === sh) close(); });
sh.querySelector('.mX').onclick = close; $m('mCancel').onclick = close;
window.addEventListener('popstate', function () { sh.classList.remove('on'); });

// Кнопка видна только в карточке существующего клиента
var origOpen = window.openClient;
window.openClient = async function (name) { btn.hidden = true; await origOpen.apply(this, arguments); cur = name; btn.hidden = false; };
var origForm = window.openClientForm;
window.openClientForm = function () { btn.hidden = true; cur = null; return origForm.apply(this, arguments); };

btn.onclick = async function () {
if (!cur) return;
try { all = (S.cl && S.cl.length) ? S.cl : await api('getClients'); } catch (e) { return; }
picked = []; $m('mSearch').value = '';
$m('mHead').innerHTML = 'Клиент: <b>' + esc2(cur) + '</b>';
renderList(); renderNames();
sh.classList.add('on'); sh.querySelector('.panel').scrollTop = 0;
try { history.pushState({ v: 'clients', merge: 1 }, ''); } catch (e) {}
};

function norm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/і/g, 'и').replace(/[ʼ'’]/g, ''); }
function renderList() {
var q = norm($m('mSearch').value.trim()), first = norm(cur).split(/[\s(]+/)[0];
var list = all.filter(function (c) { return c.name !== cur && (!q || norm(c.name).indexOf(q) >= 0); });
// Сначала похожие по имени
list.sort(function (a, b) {
var sa = norm(a.name).indexOf(first) === 0 ? 0 : 1, sb = norm(b.name).indexOf(first) === 0 ? 0 : 1;
return sa - sb || a.name.localeCompare(b.name, 'ru');
});
$m('mList').innerHTML = list.map(function (c) {
return '<label><input type="checkbox" value="' + esc2(c.name) + '"' + (picked.indexOf(c.name) >= 0 ? ' checked' : '') + '> ' +
esc2(c.name) + '<small>' + c.done + ' зан.</small></label>';
}).join('') || '<div class="muted" style="padding:10px">Никого не найдено</div>';
}
function chosenName() {
var r = sh.querySelector('input[name=mName]:checked'); if (!r) return '';
return r.value === '__own' ? $m('mOwn').value.trim() : r.value;
}
function renderNames() {
var prev = chosenName(), names = [cur].concat(picked), own = $m('mOwn') ? $m('mOwn').value : '';
if (names.indexOf(prev) < 0 && prev !== own) prev = '';
if (!prev) prev = names.slice().sort(function (a, b) { return b.length - a.length; })[0];
$m('mNames').innerHTML = names.map(function (n) {
return '<label><input type="radio" name="mName" value="' + esc2(n) + '"' + (n === prev ? ' checked' : '') + '> ' + esc2(n) + '</label>';
}).join('') +
'<label><input type="radio" name="mName" value="__own"' + (own && prev === own ? ' checked' : '') + '> <input id="mOwn" placeholder="Другое имя, например: Аня Малиновская"></label>';
$m('mOwn').value = own;
summary();
}
function summary() {
var n = chosenName();
$m('mSum').innerHTML = picked.length
? 'Будут объединены: <b>' + esc2([cur].concat(picked).join(', ')) + '</b><br>Итоговое имя: <b>' + esc2(n || '—') + '</b>. Все их тренировки перейдут к этому клиенту, лишние карточки исчезнут.'
: (n && n !== cur ? 'Клиент будет переименован в <b>' + esc2(n) + '</b> (и во всех тренировках).' : 'Отметьте в списке других клиентов или впишите новое имя, чтобы переименовать.');
}
$m('mSearch').oninput = renderList;
$m('mList').addEventListener('change', function (e) {
var v = e.target.value; if (!v) return;
if (e.target.checked) { if (picked.indexOf(v) < 0) picked.push(v); } else picked = picked.filter(function (x) { return x !== v; });
renderNames();
});
$m('mNames').addEventListener('change', summary);
$m('mNames').addEventListener('input', function (e) {
if (e.target.id === 'mOwn') { sh.querySelector('input[name=mName][value=__own]').checked = true; summary(); }
});

$m('mGo').onclick = async function () {
var name = chosenName();
if (!name) { toast('Выберите или впишите имя'); return; }
if (!picked.length && name === cur) { toast('Отметьте, с кем объединить'); return; }
var msg = picked.length
? 'Объединить ' + [cur].concat(picked).join(', ') + ' в одного клиента «' + name + '»?\nВсе тренировки перейдут к нему. Отменить это нельзя (но старые данные останутся в резервной копии).'
: 'Переименовать «' + cur + '» в «' + name + '»?';
if (!confirm(msg)) return;
var row = S.kRow;
busy(true);
try {
var r = await api('mergeClients', { row: row, others: picked, name: name });
try { var init = await api('getInit'); S.clients = init.clients; fillClientList(); } catch (e) {}
sh.classList.remove('on'); try { closeSheet('shClient'); } catch (e) {}
if (history.state && history.state.merge) history.back();
toast(picked.length ? 'Объединено. Тренировок перенесено: ' + r.trains : 'Переименовано');
try { await loadClients(); } catch (e) {}
setTimeout(function () { openClient(r.name); }, 400);
} catch (e) {} finally { busy(false); }
};
})();

// ---------- Крестик в окнах, разделение клиентов, архив ----------
(function () {
function $x(id) { return document.getElementById(id); }
function e2(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function norm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/і/g, 'и').replace(/ї/g, 'и').replace(/[ʼ'’]/g, '').replace(/\s+/g, ' ').trim(); }
var st = document.createElement('style');
st.textContent = '.xBar{position:sticky;top:-16px;height:0;z-index:6}' +
'.xBar button{position:absolute;right:-6px;top:-6px;width:40px;height:40px;border-radius:50%;border:0;background:#f1edf6;font-size:20px;line-height:40px;padding:0;color:var(--ink);box-shadow:0 1px 4px rgba(0,0,0,.12)}' +
'.panel h3{padding-right:44px}' +
'#kBtns{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0 4px}#kBtns .btn{width:auto;margin:0;padding:10px 6px;font-size:14px}' +
'#cArchBtn{width:100%;margin:0 0 8px}#cArchNote{background:#f4f0f9;border-radius:10px;padding:8px 10px;margin-bottom:8px;font-size:14px}' +
'.chip.arch{background:#eee;color:#666}' +
'#spParts .sp{border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin:6px 0}' +
'#spParts .sp div{display:flex;gap:6px;align-items:center}#spParts .sp input{flex:1}' +
'#spParts .sp button{flex:none;width:40px;height:40px;border:0;border-radius:50%;background:#f6eef0;font-size:18px}' +
'#spParts small{display:block;margin-top:4px;color:var(--muted)}#spParts small.new{color:#a06200}' +
'#spSum{background:#f4f0f9;border-radius:12px;padding:10px 12px;margin:10px 0;font-size:14px}';
document.head.appendChild(st);

// 1. Крестик сверху в обычных окнах (запись, действия, карточка клиента)
['shForm', 'shAct', 'shClient'].forEach(function (id) {
var p = document.querySelector('#' + id + ' .panel'); if (!p) return;
var b = document.createElement('div'); b.className = 'xBar';
b.innerHTML = '<button type="button" aria-label="Закрыть">✕</button>';
b.firstChild.onclick = function () { closeSheet(id); };
p.insertBefore(b, p.firstChild);
});

// 2. Кнопки в карточке: Объединить / Разделить / Архив
var mBtn = $x('mBtn'), hist = $x('kHist');
var row = document.createElement('div'); row.id = 'kBtns'; row.hidden = true;
hist.parentNode.insertBefore(row, hist);
var rBtn = document.createElement('button'); rBtn.className = 'btn'; rBtn.textContent = '✏️ Переименовать'; row.appendChild(rBtn);
if (mBtn) { mBtn.textContent = '🔗 Объединить'; row.appendChild(mBtn); }
var sBtn = document.createElement('button'); sBtn.className = 'btn'; sBtn.textContent = '✂️ Разделить'; row.appendChild(sBtn);
var aBtn = document.createElement('button'); aBtn.id = 'kArch'; aBtn.className = 'btn'; row.appendChild(aBtn);
$x('kActBox').style.display = 'none';

var cur = null;
var o1 = window.openClient;
window.openClient = async function (name) {
row.hidden = true; cur = null;
await o1.apply(this, arguments);
cur = name; row.hidden = false;
if (mBtn) mBtn.hidden = false;
aBtn.textContent = $x('kActive').checked ? '📦 В архив' : '↩️ Из архива';
};
var o2 = window.openClientForm;
window.openClientForm = function () { row.hidden = true; cur = null; return o2.apply(this, arguments); };

async function refreshAll(card) {
try { var init = await api('getInit'); S.clients = init.clients; fillClientList(); } catch (e) {}
try { await loadClients(); } catch (e) {}
if (card) setTimeout(function () { openClient(card); }, 300);
}

// Переименование: имя меняется в карточке и во всех тренировках
rBtn.onclick = async function () {
if (!S.kRow || !cur) return;
var n = prompt('Новое имя клиента «' + cur + '»:', cur);
if (n == null) return;
n = n.replace(/\s+/g, ' ').trim();
if (!n || n === cur) return;
busy(true);
try {
var r = await api('mergeClients', { row: S.kRow, others: [], name: n });
closeSheet('shClient');
toast('Переименовано в «' + r.name + '»');
await refreshAll(r.name);
} catch (e) {} finally { busy(false); }
};

aBtn.onclick = async function () {
if (!S.kRow || !cur) return;
var toArch = $x('kActive').checked;
if (!confirm(toArch ? 'Отправить «' + cur + '» в архив?\nКлиент пропадёт из списка и подсказок при записи. Все тренировки сохранятся, вернуть можно в любой момент.' : 'Вернуть «' + cur + '» из архива в список клиентов?')) return;
busy(true);
try {
await api('updateClient', { row: S.kRow, phone: $x('kPhone').value.trim(), goal: $x('kGoal').value.trim(),
limits: $x('kLimits').value.trim(), notes: $x('kNotes').value.trim(), active: !toArch });
closeSheet('shClient');
toast(toArch ? 'Отправлено в архив' : 'Клиент снова в списке');
if (!toArch) S.arch = false;
await refreshAll();
} catch (e) {} finally { busy(false); }
};

// 3. Список клиентов: кнопка «Архив» вместо галочки «показать неактивных»
var inact = $x('cInactive'), lab = inact && inact.parentNode;
if (lab) lab.style.display = 'none';
var cArch = document.createElement('button'); cArch.id = 'cArchBtn'; cArch.className = 'btn';
var cNote = document.createElement('div'); cNote.id = 'cArchNote'; cNote.hidden = true;
cNote.textContent = 'Архив — клиенты, которые сейчас не ходят. Откройте карточку и нажмите «↩️ Из архива».';
var cList = $x('cList');
cList.parentNode.insertBefore(cArch, cList); cList.parentNode.insertBefore(cNote, cList);
S.arch = false;
cArch.onclick = function () { S.arch = !S.arch; $x('cSearch').value = ''; renderClients(); window.scrollTo(0, 0); };
function item(c, chip) {
return '<div class="it" onclick="openClient(\'' + e2(c.name).replace(/'/g, "\\'") + '\')">' +
'<div><b>' + e2(c.name) + '</b>' + chip + '<br><small>' + e2([c.goal, c.phone].filter(Boolean).join(' · ')) + '</small></div>' +
'<small style="text-align:right">' + c.done + ' занят.<br>' + e2(c.last) + '</small></div>';
}
window.renderClients = function () {
var q = norm($x('cSearch').value), cl = S.cl || [];
var match = function (c) { return !q || norm(c.name).indexOf(q) >= 0; };
var nArch = cl.filter(function (c) { return !c.active; }).length;
cArch.textContent = S.arch ? '‹ Назад к активным клиентам' : '📦 Архив' + (nArch ? ' (' + nArch + ')' : '');
cNote.hidden = !S.arch;
var chk = function (c) { return c.notes && c.notes.indexOf('Проверить') === 0 ? ' <span class="chip c-mv">проверить</span>' : ''; };
var main = cl.filter(function (c) { return (S.arch ? !c.active : c.active) && match(c); });
var html = main.map(function (c) { return item(c, chk(c)); }).join('');
// При поиске показываем и совпадения из архива
if (!S.arch && q) html += cl.filter(function (c) { return !c.active && match(c); })
.map(function (c) { return item(c, ' <span class="chip arch">в архиве</span>'); }).join('');
cList.innerHTML = html || '<div class="muted">' + (S.arch ? 'В архиве пока никого нет' : 'Никого не найдено') + '</div>';
};

// 4. Разделение «сдвоенного» клиента
var sh = document.createElement('div'); sh.className = 'sheet'; sh.id = 'shSplit';
sh.innerHTML = '<div class="panel"><div class="mTop"><h3>Разделить клиента</h3><button class="mX" aria-label="Закрыть">✕</button></div>' +
'<div class="muted" id="spHead"></div>' +
'<label>Кто занимался вместе (2 или 3 человека)</label>' +
'<div id="spParts"></div>' +
'<button class="btn sm" id="spAdd">+ ещё человек</button>' +
'<div id="spSum"></div>' +
'<div class="row"><button class="btn" id="spCancel">Отмена</button><button class="btn p" id="spGo">Разделить</button></div></div>' +
'<datalist id="spList"></datalist>';
document.body.appendChild(sh);
var all = [], parts = [], nRec = 0;
function close() { if (history.state && history.state.split) history.back(); else sh.classList.remove('on'); }
sh.addEventListener('click', function (e) { if (e.target === sh) close(); });
sh.querySelector('.mX').onclick = close; $x('spCancel').onclick = close;
window.addEventListener('popstate', function () { sh.classList.remove('on'); });

function find(n) { var k = norm(n); return all.filter(function (c) { return c.name !== cur && norm(c.name) === k; })[0]; }
// Угадываем части по имени: «Катя (с Аллой)» → Катя + Алла, «Даша З Ира С» → Даша З + Іра С
function guess(name) {
// одиночные буквы-фамилии оставляем («Даша З»), а предлоги «с»/«и» убираем только перед именем
var t = String(name).replace(/[()+,&/]/g, ' ').split(/\s+/).filter(Boolean);
t = t.filter(function (w, i) { return !(['с', 'и', 'та'].indexOf(w.toLowerCase()) >= 0 && i + 1 < t.length && t[i + 1].length > 1 && /^[А-ЯІЇЄA-Z]/.test(t[i + 1])); });
var fix = function (w) {
if (find(w)) return w;
var a = w.replace(/ой$/, 'а'), b = w.replace(/ей$/, 'я'), c = w.replace(/ею$/, 'я');
return [a, b, c].filter(function (x) { return x !== w && find(x); })[0] || (w.length > 3 && /ой$/.test(w) ? a : w.length > 3 && /ей$/.test(w) ? b : w);
};
var out = [], i = 0;
while (i < t.length) {
var hit = null, j;
for (j = t.length; j > i; j--) { var f = find(t.slice(i, j).join(' ')); if (f) { hit = f.name; break; } }
if (hit) { out.push(hit); i = j; } else { out.push(fix(t[i])); i++; }
}
out = out.filter(function (n, k) { return out.indexOf(n) === k; });
while (out.length < 2) out.push('');
return out.slice(0, 3);
}
function render() {
$x('spParts').innerHTML = parts.map(function (p, k) {
return '<div class="sp"><div><input data-k="' + k + '" list="spList" value="' + e2(p) + '" placeholder="Имя клиента">' +
(parts.length > 2 ? '<button data-del="' + k + '" aria-label="Убрать">✕</button>' : '') + '</div><small id="spInfo' + k + '"></small></div>';
}).join('');
$x('spAdd').hidden = parts.length >= 3;
info();
}
function info() {
parts.forEach(function (p, k) {
var el = $x('spInfo' + k), c = find(p); if (!el) return;
el.className = c ? '' : (p.trim() ? 'new' : '');
el.textContent = c ? '✓ есть в базе · ' + c.done + ' зан.' + (c.active ? '' : ' · в архиве') : (p.trim() ? '＋ будет создан новый клиент' : 'впишите или выберите из списка');
});
var names = parts.map(function (p) { var c = find(p); return c ? c.name : p.trim(); }).filter(Boolean);
var type = names.length >= 3 ? 'Мини-группа' : 'Сплит';
$x('spSum').innerHTML = names.length >= 2
? 'Во всех записях с «' + e2(cur) + '»' + (nRec ? ' (' + nRec + ')' : '') + ' будут отдельно: <b>' + e2(names.join(', ')) + '</b>, тип — <b>' + type + '</b>.<br>Где сумма вписана вручную — она останется; где пусто — посчитается по цене «' + type + '». Карточка «' + e2(cur) + '» будет удалена.'
: 'Укажите минимум двух человек.';
}
$x('spParts').addEventListener('input', function (e) { var k = e.target.getAttribute('data-k'); if (k != null) { parts[k] = e.target.value; info(); } });
$x('spParts').addEventListener('click', function (e) { var k = e.target.getAttribute('data-del'); if (k != null) { parts.splice(+k, 1); render(); } });
$x('spAdd').onclick = function () { if (parts.length < 3) { parts.push(''); render(); } };

sBtn.onclick = async function () {
if (!cur) return;
busy(true);
try {
all = (S.cl && S.cl.length) ? S.cl : await api('getClients');
try { nRec = (await api('getClientCard', cur)).history.length; } catch (e) { nRec = 0; }
} catch (e) { return; } finally { busy(false); }
$x('spList').innerHTML = all.filter(function (c) { return c.name !== cur; }).map(function (c) { return '<option value="' + e2(c.name) + '">'; }).join('');
$x('spHead').innerHTML = 'Клиент: <b>' + e2(cur) + '</b> · записей: ' + nRec;
parts = guess(cur); render();
sh.classList.add('on'); sh.querySelector('.panel').scrollTop = 0;
try { history.pushState({ v: 'clients', split: 1 }, ''); } catch (e) {}
};

$x('spGo').onclick = async function () {
var names = parts.map(function (p) { var c = find(p); return c ? c.name : p.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
names = names.filter(function (n, k) { return names.indexOf(n) === k; });
if (names.length < 2) { toast('Укажите двух или трёх разных людей'); return; }
if (names.some(function (n) { return norm(n) === norm(cur); })) { toast('Имя части совпадает с исходным'); return; }
var nw = names.filter(function (n) { return !find(n); });
if (!confirm('Разделить «' + cur + '» на: ' + names.join(', ') + '?' +
(nw.length ? '\nНовые клиенты: ' + nw.join(', ') + '.' : '') +
'\nЗаписей изменится: ' + nRec + '. Карточка «' + cur + '» будет удалена.\nОтменить нельзя (старые данные останутся в резервной копии).')) return;
busy(true);
try {
var r = await api('splitClient', { row: S.kRow, parts: names });
sh.classList.remove('on'); try { closeSheet('shClient'); } catch (e) {}
if (history.state && history.state.split) history.back();
toast('Разделено. Записей изменено: ' + r.trains + (r.created.length ? '. Новые: ' + r.created.join(', ') : ''));
await refreshAll();
} catch (e) {} finally { busy(false); }
};
})();
