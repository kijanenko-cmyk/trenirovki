// Статистика: плитки «проведено / запланировано / отмены» открывают список тренировок месяца
(function () {
var body = document.getElementById('sBody'); if (!body) return;
var GR = [['Проведена'], ['Запланирована'], ['Отмена', 'Не пришла'], ['Отмена', 'Не пришла']];
var TT = ['Проведённые', 'Запланированные', 'Отмены и неявки', 'Отмены и неявки'];
var WDs = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
var MONs = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
var CLS = { 'Проведена': 'ok', 'Запланирована': 'plan', 'Отмена': 'no', 'Не пришла': 'no', 'Перенос': 'mv' };
function e(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var st = document.createElement('style');
st.textContent = '#sBody .stat>div{cursor:pointer;position:relative}#sBody .stat>div:after{content:"›";position:absolute;right:12px;top:50%;transform:translateY(-50%);font-size:22px;opacity:.45}' +
 '#sBody .topN{cursor:pointer}#shClient.on{z-index:25}' +
 '#shStL .lh{display:flex;justify-content:space-between;align-items:center;gap:8px}#shStL .lh h3{margin:0}#shStL .sum{color:var(--muted);font-size:13px;margin:6px 0 4px}' +
 '#shStL .dh{font-size:13px;font-weight:600;color:var(--muted);margin:14px 2px 6px;text-transform:uppercase;letter-spacing:.5px}' +
 '#shStL .li{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:6px}#shStL .li .a{display:flex;justify-content:space-between;gap:8px;font-weight:600}' +
 '#shStL .li .m{font-size:13px;color:var(--muted);margin-top:3px}#shStL .li .n{margin-top:4px;display:flex;flex-wrap:wrap;gap:4px 10px}' +
 '#shStL .nm{border:0;background:none;padding:0;color:var(--acc);font:inherit;font-weight:600;text-decoration:underline;text-underline-offset:3px}#shStL .ph{font-size:13px;color:var(--muted);text-decoration:none}';
document.head.appendChild(st);
var sh = document.createElement('div'); sh.className = 'sheet'; sh.id = 'shStL';
sh.innerHTML = '<div class="panel"><div class="lh"><h3 id="stlT"></h3><button class="btn sm" id="stlX" aria-label="Закрыть">✕</button></div><div class="sum" id="stlS"></div><div id="stlB"></div></div>';
document.body.appendChild(sh);
function close() { sh.classList.remove('on'); }
document.getElementById('stlX').onclick = close;
sh.addEventListener('click', function (ev) { if (ev.target === sh) close(); });
function hd(iso) { var d = new Date(iso + 'T12:00:00'); return d.getDate() + ' ' + MONs[d.getMonth()] + ', ' + WDs[d.getDay()]; }
var cache = {};
function open(i) {
 var ym = (document.getElementById('sMonth') || {}).value; if (!ym) return;
 document.getElementById('stlT').textContent = TT[i];
 document.getElementById('stlS').textContent = 'Загрузка…';
 document.getElementById('stlB').innerHTML = '';
 sh.classList.add('on'); sh.querySelector('.panel').scrollTop = 0;
 var p = cache[ym] ? Promise.resolve(cache[ym]) : api('getMonthList', ym);
 p.then(function (d) { cache[ym] = d; setTimeout(function () { delete cache[ym]; }, 60000); show(d, i); })
  .catch(function () { document.getElementById('stlS').textContent = 'Не удалось загрузить список'; });
}
function show(d, i) {
 var g = GR[i], L = d.list.filter(function (s) { return g.indexOf(s.status) >= 0; });
 var ppl = 0, sum = 0;
 L.forEach(function (s) { ppl += s.clients.length; sum += +s.sum || 0; });
 document.getElementById('stlS').textContent = L.length + ' трен. · ' + ppl + ' чел.' + (sum && i < 2 ? ' · ' + (i ? '≈ ' : '') + sum + ' грн' : '');
 if (!L.length) { document.getElementById('stlB').innerHTML = '<div class="muted" style="padding:10px 2px">Нет записей</div>'; return; }
 var out = '', last = '';
 L.forEach(function (s) {
  if (s.date !== last) { out += '<div class="dh">' + hd(s.date) + '</div>'; last = s.date; }
  var names = s.clients.map(function (n) {
   var c = d.clients[n] || {};
   return '<span><button type="button" class="nm" data-cl="' + e(n) + '">' + e(n) + '</button>' + (c.phone ? ' <a class="ph" href="tel:' + e(String(c.phone).replace(/[^\d+]/g, '')) + '">' + e(c.phone) + '</a>' : '') + '</span>';
  }).join('');
  var meta = [s.type, s.dur + ' мин', s.sum ? s.sum + ' грн' + (s.own ? '' : ' по цене') : '', s.method].filter(Boolean).join(' · ');
  out += '<div class="li"><div class="a"><span>' + e(s.time || '—') + '</span><span class="chip c-' + (CLS[s.status] || 'hid') + '">' + e(s.status) + '</span></div>' +
   '<div class="n">' + (names || '<span class="muted">без клиента</span>') + '</div>' +
   '<div class="m">' + e(meta) + (s.status === 'Перенос' && s.moved ? ' · на ' + hd(s.moved) : '') + '</div>' +
   (s.note ? '<div class="m">📝 ' + e(s.note) + '</div>' : '') + '</div>';
 });
 document.getElementById('stlB').innerHTML = out;
}
sh.addEventListener('click', function (ev) {
 var b = ev.target.closest && ev.target.closest('[data-cl]'); if (!b) return;
 if (typeof openClient === 'function') openClient(b.dataset.cl);
});
body.addEventListener('click', function (ev) {
 if (!ev.target.closest) return;
 var t = ev.target.closest('.stat>div');
 if (t) { open([].indexOf.call(t.parentNode.children, t)); return; }
 var n = ev.target.closest('.topN');
 if (n && typeof openClient === 'function') openClient(n.dataset.n);
});
// «Чаще всех ходили» — нажатие открывает карточку клиента
new MutationObserver(function () {
 [].forEach.call(body.querySelectorAll('.muted'), function (m) {
  var r = m.textContent.match(/^\d+\.\s(.+)\s—\s\d+$/);
  if (r && !m.classList.contains('topN')) { m.classList.add('topN'); m.dataset.n = r[1]; }
 });
}).observe(body, { childList: true });
})();
