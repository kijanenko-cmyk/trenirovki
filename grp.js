// ---------- Расписание для Telegram-группы: картинка и текст ----------
(function () {
var day = document.getElementById('v-day'); if (!day) return;
var CANCEL = ['Отмена', 'Перенос', 'Не пришла', 'Скрыто'];
var TT = ['Персональная', 'Сплит', 'Мини-группа'];
var WDN = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
var MONN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
var FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif';

var st = document.createElement('style');
st.textContent = '#grpBtn{margin-left:6px}' +
'#gPrev{width:100%;border-radius:14px;display:block;margin:4px 0 10px;border:1px solid var(--line)}' +
'.grow{display:flex;gap:8px;align-items:center;margin-bottom:6px}.grow b{width:52px;flex:none}.grow input{flex:1}' +
'.grow input::placeholder{color:#c2577f}' +
'#gHours{display:flex;gap:8px;align-items:center;margin:6px 0 10px;font-size:14px;color:var(--muted)}#gHours select{width:auto;flex:none}' +
'#gText{width:100%;min-height:150px;font-size:14px}' +
'.gbtns{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.gbtns .btn{font-size:14px;padding:11px 8px}.gbtns .wide{grid-column:1/-1}';
document.head.appendChild(st);

// Кнопка на экране дня, рядом с «Сегодня»
var todayBtn = day.querySelector('button[onclick="goToday()"]');
var b = document.createElement('button'); b.id = 'grpBtn'; b.className = 'btn sm'; b.textContent = '📣 Для группы';
if (todayBtn) todayBtn.parentNode.insertBefore(b, todayBtn.nextSibling); else day.insertBefore(b, day.firstChild);

// Окно
var sh = document.createElement('div'); sh.className = 'sheet'; sh.id = 'shGroup';
sh.innerHTML = '<div class="panel"><h3 id="gTitle">Расписание для группы</h3>' +
'<img id="gPrev" alt="Картинка расписания">' +
'<div class="gbtns">' +
'<button class="btn p wide" id="gShareBoth">📤 Картинка + текст</button>' +
'<button class="btn" id="gShareImg">🖼 Только картинка</button>' +
'<button class="btn" id="gSave">⬇️ Сохранить картинку</button>' +
'<button class="btn" id="gTg">✈️ Текст в Telegram</button>' +
'<button class="btn" id="gCopy">📋 Скопировать текст</button>' +
'</div>' +
'<label>Часы (можно поправить имена; пусто = свободно)</label>' +
'<div id="gHours">Рабочие часы с <select id="gFrom"></select> до <select id="gTo"></select></div>' +
'<div id="gRows"></div>' +
'<label>Текст сообщения</label><textarea id="gText"></textarea>' +
'<button class="btn w" style="margin-top:10px" id="gClose">Закрыть</button></div>';
document.body.appendChild(sh);
sh.addEventListener('click', function (e) { if (e.target === sh) sh.classList.remove('on'); });
function $g(id) { return document.getElementById(id); }
for (var h = 6; h <= 23; h++) { var o = '<option value="' + h + '">' + (h < 10 ? '0' : '') + h + ':00</option>'; $g('gFrom').insertAdjacentHTML('beforeend', o); $g('gTo').insertAdjacentHTML('beforeend', o); }

var rows = [], iso = '', file = null, textEdited = false, timer = null;
function pad(n) { return (n < 10 ? '0' : '') + n; }
function mins(t) { var m = String(t || '').match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; }
function shortName(n) {
var p = String(n || '').replace(/\(.*?\)/g, ' ').trim().split(/\s+/);
return p.length > 1 ? p[0] + ' ' + p[1].charAt(0) : p[0];
}
function sessions() {
return (S.items || []).filter(function (s) { return TT.indexOf(s.type) >= 0 && CANCEL.indexOf(s.status) < 0 && mins(s.time) !== null; });
}
function getHours() { try { return JSON.parse(localStorage.getItem('grp:hours') || 'null'); } catch (e) { return null; } }

function build() {
var ss = sessions(), by = {}, busy = [];
ss.forEach(function (s) {
var t = s.time.slice(0, 5); (by[t] = by[t] || []);
s.clients.forEach(function (c) { var n = shortName(c); if (n && by[t].indexOf(n) < 0) by[t].push(n); });
var a = mins(t); busy.push([a, a + (Number(s.dur) || 60)]);
});
var hrs = getHours(), from, to;
if (hrs) { from = hrs.from; to = hrs.to; }
else if (ss.length) { var ms = ss.map(function (s) { return mins(s.time); }); from = Math.floor(Math.min.apply(null, ms) / 60); to = Math.floor(Math.max.apply(null, ms) / 60); }
else { from = 10; to = 19; }
$g('gFrom').value = from; $g('gTo').value = to;
var out = Object.keys(by).map(function (t) { return { t: t, name: by[t].join(', ') }; });
for (var h = from; h <= to; h++) {
var a = h * 60, b2 = a + 60;
var taken = busy.some(function (x) { return a < x[1] && x[0] < b2; });
if (!taken && !by[pad(h) + ':00']) out.push({ t: pad(h) + ':00', name: '' });
}
out.sort(function (x, y) { return mins(x.t) - mins(y.t); });
rows = out;
$g('gRows').innerHTML = rows.map(function (r, i) {
return '<div class="grow"><b>' + r.t + '</b><input data-i="' + i + '" placeholder="СВОБОДНА"></div>';
}).join('') || '<div class="muted">Записей нет</div>';
[].forEach.call($g('gRows').querySelectorAll('input'), function (inp) { inp.value = rows[+inp.dataset.i].name; });
}

function header() {
var d = new Date(iso + 'T12:00:00');
return { wd: WDN[d.getDay()], date: d.getDate() + ' ' + MONN[d.getMonth()] };
}
function makeText() {
var hd = header();
return 'Всем привет ' + hd.wd.toUpperCase() + ' ' + hd.date + '\n' +
rows.map(function (r) { return r.t + ' ' + (r.name.trim() || 'СВОБОДНА'); }).join('\n') +
'\nДо встречи 💪🤗';
}

function rr(c, x, y, w, h, r) {
c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
}
function fit(c, s, w) { if (c.measureText(s).width <= w) return s; while (s.length > 1 && c.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; }

function draw() {
var W = 1080, P = 60, HH = 330, RH = 112, G = 18, n = Math.max(rows.length, 1);
var H = HH + 50 + n * (RH + G) + 170;
var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
var c = cv.getContext('2d');
var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#FBF7FD'); bg.addColorStop(1, '#F7ECF6');
c.fillStyle = bg; c.fillRect(0, 0, W, H);
var g = c.createLinearGradient(0, 0, W, HH); g.addColorStop(0, '#4E3484'); g.addColorStop(0.6, '#8A4BA6'); g.addColorStop(1, '#D35F9C');
c.fillStyle = g; c.fillRect(0, 0, W, HH);
c.fillStyle = 'rgba(255,255,255,.10)'; c.beginPath(); c.arc(W - 90, 40, 190, 0, 7); c.fill();
c.beginPath(); c.arc(W - 250, HH + 20, 120, 0, 7); c.fill();
var hd = header();
c.fillStyle = '#EBDDF7'; c.font = '600 34px ' + FONT; c.fillText('WHITE LOTUS  ·  РАСПИСАНИЕ', P + 6, 92);
c.fillStyle = '#fff'; c.font = '700 96px ' + FONT; c.fillText(hd.wd.charAt(0).toUpperCase() + hd.wd.slice(1), P, 205);
c.fillStyle = '#FFD6EB'; c.font = '500 56px ' + FONT; c.fillText(hd.date, P + 4, 280);
var y = HH + 50;
if (!rows.length) { c.fillStyle = '#6E5A86'; c.font = '500 46px ' + FONT; c.fillText('Записей нет', P, y + 70); }
rows.forEach(function (r) {
var free = !r.name.trim();
rr(c, P, y, W - 2 * P, RH, 30);
c.fillStyle = free ? '#FFE3EF' : '#EADFF6'; c.fill();
if (free) { c.setLineDash([14, 10]); c.lineWidth = 4; c.strokeStyle = '#D4537E'; c.stroke(); c.setLineDash([]); }
c.fillStyle = free ? '#993556' : '#3C2A5C';
c.font = '700 50px ' + FONT; c.fillText(r.t, P + 40, y + 72);
c.font = (free ? '600 ' : '500 ') + '48px ' + FONT;
c.fillText(fit(c, free ? 'Свободно — пишите' : r.name.trim(), W - 2 * P - 300), P + 250, y + 72);
y += RH + G;
});
c.textAlign = 'center'; c.fillStyle = '#5B3E8C'; c.font = '600 52px ' + FONT;
c.fillText('До встречи 🤍', W / 2, y + 90);
return cv;
}

var canvas = null;
function render() {
if (!textEdited) $g('gText').value = makeText();
canvas = draw();
$g('gPrev').src = canvas.toDataURL('image/png');
file = null;
canvas.toBlob(function (bl) { try { file = new File([bl], 'Расписание ' + iso + '.png', { type: 'image/png' }); } catch (e) { file = bl; } }, 'image/png');
}

b.onclick = function () {
iso = S.day || S.today; textEdited = false;
var hd = header(); $g('gTitle').textContent = 'Для группы · ' + hd.wd + ', ' + hd.date;
build(); render(); sh.classList.add('on');
};
$g('gClose').onclick = function () { sh.classList.remove('on'); };
$g('gRows').addEventListener('input', function (e) {
var i = e.target.dataset.i; if (i == null) return;
rows[+i].name = e.target.value; clearTimeout(timer); timer = setTimeout(render, 300);
});
function hoursChanged() {
var f = +$g('gFrom').value, t = +$g('gTo').value; if (t < f) { t = f; $g('gTo').value = t; }
try { localStorage.setItem('grp:hours', JSON.stringify({ from: f, to: t })); } catch (e) {}
build(); render();
}
$g('gFrom').onchange = hoursChanged; $g('gTo').onchange = hoursChanged;
$g('gText').addEventListener('input', function () { textEdited = true; });

// --- Отправка ---
var A = window.AndroidApp;
function b64() { return canvas.toDataURL('image/png').split(',')[1]; }
function text() { return $g('gText').value; }
function copy(t) {
if (A && A.copy) { A.copy(t); toast('Текст скопирован'); return; }
if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(function () { toast('Текст скопирован'); }, fallback); return; }
fallback();
function fallback() { var ta = $g('gText'); ta.focus(); ta.select(); try { document.execCommand('copy'); toast('Текст скопирован'); } catch (e) { toast('Выделите текст и скопируйте'); } }
}
function download() {
var a = document.createElement('a'); a.href = canvas.toDataURL('image/png'); a.download = 'Расписание ' + iso + '.png';
document.body.appendChild(a); a.click(); a.remove();
}
function shareImage(withText) {
if (A && A.shareImage) { A.shareImage(b64(), withText ? text() : ''); return; }
var f = file;
if (f && navigator.canShare && navigator.canShare({ files: [f] })) {
var data = { files: [f] }; if (withText) data.text = text();
navigator.share(data).catch(function () {});
return;
}
if (withText) copy(text());
download();
toast(withText ? 'Картинка сохранена, текст скопирован' : 'Картинка сохранена');
}
$g('gShareBoth').onclick = function () { shareImage(true); };
$g('gShareImg').onclick = function () { shareImage(false); };
$g('gSave').onclick = function () {
if (A && A.saveImage) { toast(A.saveImage(b64()) ? 'Сохранено в Галерею' : 'Не удалось сохранить'); return; }
var f = file;
if (/iPhone|iPad|iPod/.test(navigator.userAgent) && f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () {}); return; }
download(); toast('Картинка сохранена');
};
$g('gCopy').onclick = function () { copy(text()); };
$g('gTg').onclick = function () {
if (A && A.shareText) { A.shareText(text()); return; }
location.href = 'tg://msg?text=' + encodeURIComponent(text());
};
})();
