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
