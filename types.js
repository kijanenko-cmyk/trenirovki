// Цвет карточки по типу тренировки (экран «День») + подсказка цветов + отклик на нажатие
(function () {
var C = {
 classic: ['123,94,167', '42,157,143', '224,138,60'],
 lotus:   ['107,76,143', '194,96,127', '95,154,126'],
 lsa:     ['122,85,176', '208,103,154', '224,142,90'],
 lsb:     ['232,201,138', '240,166,200', '185,162,240'],
 lsc:     ['126,107,184', '79,157,150', '201,141,122'],
 fhg:     ['95,224,160', '94,200,240', '242,199,102'],
 fht:     ['159,195,220', '184,224,106', '240,154,106']
};
var T = [['Персональная', 'P'], ['Мини-группа', 'G'], ['Сплит', 'S']];
var css = '';
Object.keys(C).forEach(function (th) {
 var sel = th === 'lotus' ? 'body.th-lotus:not(.th-lsa):not(.th-lsb):not(.th-lsc)' : 'body.th-' + th;
 css += sel + '{--tyP:' + C[th][0] + ';--tyG:' + C[th][1] + ';--tyS:' + C[th][2] + '}';
});
T.forEach(function (t) {
 var c = 'var(--ty' + t[1] + ')';
 css += 'body .slot .ses.ty-' + t[0] + '{background:linear-gradient(90deg,rgba(' + c + ',.16),rgba(' + c + ',.05)),var(--tyBase,#fff)!important;border:1px solid rgba(' + c + ',.45)!important;border-left:5px solid rgb(' + c + ')!important}';
 css += 'body.th-dark .slot .ses.ty-' + t[0] + '{background:linear-gradient(90deg,rgba(' + c + ',.24),rgba(' + c + ',.09))!important;border-color:rgba(' + c + ',.55)!important;border-left-color:rgb(' + c + ')!important}';
});
css += 'body.th-glass{--tyBase:rgba(255,255,255,.75)}body.th-dark .slot .ses .t{color:#fff}body.th-lsb .slot .ses .m{color:#d6cbe6}body.th-fh .slot .ses .m{color:#c9ced3}';
css += '.tyLeg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;color:var(--muted);margin:0 2px 8px}.tyLeg span{display:flex;align-items:center;gap:5px}.tyLeg i{width:11px;height:11px;border-radius:3px}';
var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
// Отклик на нажатие: элемент чуть сжимается и затемняется
var P = 'button,a,[onclick],.ses,.notes,.list .it,.cal .dd,.mrow,.setRow,.thCard,.igRow,.free,.fab,.av,.chip';
var css2 = P.split(',').map(function (x) { return x; }).join(',') + '{transition:transform .12s ease,filter .12s ease;-webkit-tap-highlight-color:transparent;touch-action:manipulation}';
css2 += P.split(',').map(function (x) { return x + ':active'; }).join(',') + '{transform:scale(.96);filter:brightness(.92)}';
css2 += P.split(',').map(function (x) { return 'body.th-dark ' + x + ':active'; }).join(',') + '{filter:brightness(1.3)}';
css2 += '.list .it:active,.ses:active,.notes:active,.setRow:active,.igRow:active,.btn.w:active{transform:scale(.98)}';
var st2 = document.createElement('style'); st2.textContent = css2; document.head.appendChild(st2);
document.addEventListener('touchstart', function () {}, { passive: true });
var dn = document.getElementById('dayNotes');
if (dn) {
 var lg = document.createElement('div'); lg.className = 'tyLeg';
 lg.innerHTML = T.map(function (t) { return '<span><i style="background:rgb(var(--ty' + t[1] + '))"></i>' + t[0] + '</span>'; }).join('');
 dn.parentNode.insertBefore(lg, dn);
}
// Instagram фитнес-клуба «Белый Лотос» (только в темах Белого Лотоса)
var CLUB = 'https://www.instagram.com/belyi_lotos8/';
var LOT = '<svg viewBox="0 0 48 48" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true"><path d="M24 7c5 6 6 14 0 22c-6-8-5-16 0-22z"/><path d="M24 29c-2-8-8-13-15-14c0 9 6 15 15 14z"/><path d="M24 29c2-8 8-13 15-14c0 9-6 15-15 14z"/><path d="M8 35c10 4 22 4 32 0"/></svg>';
var IGS = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>';
var css3 = '.igClub,.lgIg,.igLbl{display:none!important}body.th-lotus .igClub{display:flex!important}body.th-lotus .lgIg{display:inline-flex!important}body.th-lotus .igLbl{display:block!important}';
css3 += '.igClub .igIc{background:#fff!important;color:#45335a!important;border:1px solid var(--line)}.igLbl{font-size:12px;font-weight:600;letter-spacing:1px;color:var(--muted);margin:6px 2px 6px;text-align:left}';
css3 += '#login .lgIg{margin-top:18px;align-items:center;gap:7px;padding:8px 15px;border-radius:999px;border:1px solid rgba(255,255,255,.45);color:#fff;font-size:13px;text-decoration:none}body.th-lsb #login .lgIg{border-color:rgba(232,201,138,.6);color:#e8c98a}';
var st3 = document.createElement('style'); st3.textContent = css3; document.head.appendChild(st3);
document.querySelectorAll('.igRow:not(.igClub)').forEach(function (r) {
 var b = r.querySelector('b'), sm = r.querySelector('small');
 if (b) b.textContent = 'Тренер · Ангелина'; if (sm) sm.textContent = 'Instagram';
 var l = document.createElement('div'); l.className = 'igLbl'; l.textContent = 'INSTAGRAM';
 r.parentNode.insertBefore(l, r);
 var c = document.createElement('a'); c.className = 'igRow igClub'; c.href = CLUB; c.target = '_blank'; c.rel = 'noopener';
 c.innerHTML = '<span class="igIc">' + LOT + '</span><span style="flex:1"><b>Фитнес-клуб «Белый Лотос»</b><small>Instagram клуба</small></span><span class="igGo">›</span>';
 r.parentNode.insertBefore(c, r.nextSibling);
 r.style.marginBottom = '6px';
});
var lgn = document.getElementById('login');
if (lgn) { var li = document.createElement('a'); li.className = 'lgIg'; li.href = CLUB; li.target = '_blank'; li.rel = 'noopener'; li.innerHTML = IGS + '@belyi_lotos8'; lgn.appendChild(li); }
// Ссылки Instagram: хранятся на сервере (общие для всех телефонов), на телефоне — копия
function igUrl(v) {
 v = (v || '').trim(); if (!v) return '';
 var m = v.match(/instagram\.com\/([A-Za-z0-9._]+)/i);
 var h = m ? m[1] : v.replace(/^@/, '').replace(/[\/?#].*$/, '');
 return /^[A-Za-z0-9._]+$/.test(h) ? 'https://www.instagram.com/' + h + '/' : null;
}
function igNick(u) { var m = (u || '').match(/instagram\.com\/([^\/?#]+)/i); return m ? '@' + m[1] : u; }
function igGet() { try { return JSON.parse(localStorage.getItem('igLinks') || '{}'); } catch (e) { return {}; } }
function igPut(o) { try { localStorage.setItem('igLinks', JSON.stringify(o || {})); localStorage.removeItem('igTrainer'); localStorage.removeItem('igClub'); } catch (e) {} }
var defTr = (document.querySelector('.igRow:not(.igClub)') || {}).href || '';
function applyIg() {
 var L = igGet(), tr = L.igTrainer || defTr, cl = L.igClub || CLUB;
 document.querySelectorAll('.igRow:not(.igClub)').forEach(function (a) { a.href = tr; });
 document.querySelectorAll('.igClub').forEach(function (a) { a.href = cl; });
 document.querySelectorAll('.lgIg').forEach(function (a) { a.href = cl; a.innerHTML = IGS + igNick(cl); });
}
function igCall(fn, args) {
 var key = null; try { key = localStorage.getItem('apiKey'); } catch (e) {}
 if (!key || typeof API_URL === 'undefined') return Promise.reject(new Error('нет входа'));
 return fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ key: key, fn: fn, args: args || [] }) })
  .then(function (r) { return r.json(); })
  .then(function (j) { if (!j.ok) throw new Error(j.error || 'Ошибка'); return j.data; });
}
function igSync() { return igCall('getLinks').then(function (d) { igPut(d); applyIg(); }).catch(function () {}); }
var css4 = '.igEdit{border:1px solid var(--line);border-radius:14px;padding:12px;margin:4px 0 10px;text-align:left}.igEdit label{display:block;font-size:12px;color:var(--muted);margin:8px 2px 4px}.igEdit input{width:100%;box-sizing:border-box;padding:11px 12px;border-radius:10px;border:1px solid var(--line);font-size:15px}.igEdit .r{display:flex;gap:8px;margin-top:12px}.igEdit .r .btn{flex:1}.igEdit .n{font-size:12px;color:var(--muted);margin-top:8px}.igEdBtn{width:100%;margin:2px 0 6px}.igEdClub{display:none}body.th-lotus .igEdClub{display:block}';
var st4 = document.createElement('style'); st4.textContent = css4; document.head.appendChild(st4);
var setP = document.querySelector('#shSet .igClub');
if (setP) {
 var eb = document.createElement('button'); eb.className = 'btn sm igEdBtn'; eb.textContent = '✏️ Изменить ссылки Instagram';
 var ed = document.createElement('div'); ed.className = 'igEdit'; ed.hidden = true;
 ed.innerHTML = '<label>Instagram тренера (ссылка или @ник)</label><input id="igInTr" autocomplete="off" autocapitalize="off" spellcheck="false">' +
  '<div class="igEdClub"><label>Instagram клуба «Белый Лотос»</label><input id="igInCl" autocomplete="off" autocapitalize="off" spellcheck="false"></div>' +
  '<div class="r"><button class="btn" data-ig="reset">По умолчанию</button><button class="btn p" data-ig="save">Сохранить</button></div>' +
  '<div class="n">Ссылки сохраняются для всех телефонов.</div>';
 setP.parentNode.insertBefore(eb, setP.nextSibling); setP.parentNode.insertBefore(ed, eb.nextSibling);
 eb.onclick = function (e) {
  e.stopPropagation(); ed.hidden = !ed.hidden;
  if (!ed.hidden) { var L = igGet(); document.getElementById('igInTr').value = igNick(L.igTrainer || defTr); document.getElementById('igInCl').value = igNick(L.igClub || CLUB); }
 };
 ed.addEventListener('click', function (e) {
  var b = e.target.closest('[data-ig]'); if (!b || b.disabled) return; e.stopPropagation();
  var o = { igTrainer: '', igClub: '' };
  if (b.dataset.ig === 'save') {
   var t = igUrl(document.getElementById('igInTr').value), c = igUrl(document.getElementById('igInCl').value);
   if (t === null || c === null) { toast('Проверьте ссылку: нужен @ник или ссылка на Instagram'); return; }
   o.igTrainer = t && t !== defTr ? t : ''; o.igClub = c && c !== CLUB ? c : '';
  }
  b.disabled = true; var old = b.textContent; b.textContent = 'Сохраняю…';
  igCall('setLinks', [o]).then(function (d) {
   igPut(d); applyIg(); ed.hidden = true;
   toast(b.dataset.ig === 'reset' ? 'Ссылки Instagram сброшены на всех телефонах' : 'Ссылки Instagram сохранены для всех телефонов');
  }).catch(function (er) {
   toast(er && er.message && er.message !== 'Failed to fetch' ? er.message : 'Нет связи — ссылки не сохранены');
  }).then(function () { b.disabled = false; b.textContent = old; });
 });
}
// Общие настройки для всех телефонов: фото тренера и тема (хранятся на сервере, лист «Настройки»)
var SYNC_KEYS = ['avatar', 'theme'], syncing = false;
function applyAvatar() {
 var p = igLS('avatar') || window.DEF_AV || '';
 document.querySelectorAll('.js-av').forEach(function (e) { e.innerHTML = p ? '<img alt="Фото: Ангелина" src="' + p + '">' : 'А'; });
 document.querySelectorAll('.js-delph').forEach(function (e) { e.hidden = !igLS('avatar'); });
}
function igLS(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function applyThemeId(id) {
 var c = document.querySelector('#shSet [data-th="' + id + '"]'); if (!c) return;
 var t = window.toast; window.toast = function () {};
 try { c.click(); } finally { window.toast = t; }
}
function shrinkAvatar(v, cb) {
 if (!v || v.length <= 45000) return cb(v);
 var im = new Image();
 im.onload = function () { var S = 200, c = document.createElement('canvas'); c.width = c.height = S; c.getContext('2d').drawImage(im, 0, 0, S, S); cb(c.toDataURL('image/jpeg', 0.75)); };
 im.onerror = function () { cb(''); };
 im.src = v;
}
function pushSetting(k, v) {
 if (k === 'avatar') return shrinkAvatar(v, function (v2) {
  igCall('setSetting', [k, v2]).then(function () { toast('Фото обновлено на всех телефонах'); }).catch(function () { toast('Нет связи — фото пока только на этом телефоне'); });
 });
 igCall('setSetting', [k, v]).catch(function () {});
}
var SP = Storage.prototype, oSet = SP.setItem, oRem = SP.removeItem;
SP.setItem = function (k, v) { var r = oSet.apply(this, arguments); if (!syncing && this === window.localStorage && SYNC_KEYS.indexOf(k) >= 0) pushSetting(k, String(v)); return r; };
SP.removeItem = function (k) { var r = oRem.apply(this, arguments); if (!syncing && this === window.localStorage && SYNC_KEYS.indexOf(k) >= 0) pushSetting(k, ''); return r; };
function setSync() {
 return igCall('getSettings').then(function (d) {
  d = d || {};
  syncing = true;
  try {
   SYNC_KEYS.forEach(function (k) {
    var srv = d[k] || '', loc = igLS(k) || '';
    if (!(k in d)) { if (loc) { syncing = false; pushSetting(k, loc); syncing = true; } return; }
    if (srv === loc) return;
    if (k === 'avatar') { if (srv) localStorage.setItem('avatar', srv); else localStorage.removeItem('avatar'); applyAvatar(); }
    if (k === 'theme' && srv) applyThemeId(srv);
   });
  } finally { syncing = false; }
 }).catch(function () {});
}
function syncAll() { igSync(); setSync(); }
var oo2 = window.openSheet;
if (oo2) window.openSheet = function (id) { if (id === 'shSet' || id === 'shAcc') syncAll(); return oo2.apply(this, arguments); };
document.addEventListener('visibilitychange', function () { if (!document.hidden) syncAll(); });
applyIg(); syncAll();
// Автоцена в форме: цена из «Заработок → Цены» × число участников; своя сумма — если вписать вручную
(function () {
 var NOPAY = ['Отмена', 'Не пришла', 'Перенос', 'Скрыто'], auto = false;
 var pay = document.getElementById('fPay'); if (!pay) return;
 var hint = document.createElement('div'); hint.className = 'payHint'; pay.parentNode.appendChild(hint);
 var cs = document.createElement('style'); cs.textContent = '.payHint{font-size:12px;color:var(--muted);margin-top:4px;min-height:16px}.payHint button{border:0;background:none;color:var(--acc);font:inherit;font-weight:600;padding:0;text-decoration:underline}';
 document.head.appendChild(cs);
 function prices() { try { return S.prices || {}; } catch (e) { return {}; } }
 function cnt() { return [].filter.call(document.querySelectorAll('#fClients .cl-row input'), function (i) { return i.value.trim(); }).length; }
 function typ() { var b = document.querySelector('#fType button.on'); return b ? b.dataset.v : ''; }
 function price() { var p = +prices()[typ()]; return p > 0 ? p : 0; }
 function calc() { var p = price(); return p ? p * Math.max(1, cnt()) : null; }
 function mark() {
  var p = price(), n = Math.max(1, cnt()), st = document.querySelector('#fStatus button.on');
  if (!p || (st && NOPAY.indexOf(st.dataset.v) >= 0)) { hint.textContent = ''; return; }
  if (auto) hint.textContent = 'По цене: ' + p + ' грн' + (n > 1 ? ' × ' + n + ' = ' + p * n + ' грн' : '');
  else hint.innerHTML = 'Своя сумма · <button type="button" data-autopay>вернуть по цене (' + p * n + ' грн)</button>';
 }
 function fill() {
  var st = document.querySelector('#fStatus button.on'), v = calc();
  if (st && NOPAY.indexOf(st.dataset.v) >= 0) { if (auto) pay.value = ''; mark(); return; }
  if (!auto && pay.value !== '') { mark(); return; }
  if (v == null) { if (auto) pay.value = ''; mark(); return; }
  pay.value = v; auto = true; mark();
 }
 document.addEventListener('click', function (e) {
  if (!e.target.closest) return;
  if (e.target.closest('[data-autopay]')) { auto = true; pay.value = ''; fill(); return; }
  if (e.target.closest('#fStatus, #fType, .cl-row, #fAddCl, .ac-list')) setTimeout(fill, 10);
 });
 document.addEventListener('input', function (e) {
  if (e.target === pay) { auto = false; mark(); }
  else if (e.target.matches && e.target.matches('#fClients .cl-row input')) setTimeout(fill, 10);
 });
 var sh = document.getElementById('shForm');
 if (sh) new MutationObserver(function () {
  if (!sh.classList.contains('on')) return;
  setTimeout(function () { var v = calc(); auto = pay.value === '' || (v != null && +pay.value === v); fill(); }, 80);
 }).observe(sh, { attributes: true, attributeFilter: ['class'] });
})();
})();
