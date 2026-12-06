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
