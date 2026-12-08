// ---------- Темы, аккаунт (фото, выход), настройки, экран входа ----------
(function () {
var NAME = 'Ангелина';
var IG = 'https://www.instagram.com/__________special_________/';
var DEF_AV = window.DEF_AV || ''; // фото по умолчанию — задаётся в avatar.js
var IGI = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>';
function igRow() { return '<a class="igRow" href="' + IG + '" target="_blank" rel="noopener"><span class="igIc">' + IGI + '</span><span style="flex:1"><b>Instagram</b><small>Открыть профиль</small></span><span class="igGo">›</span></a>'; }
function $t(id) { return document.getElementById(id); }
function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function ls(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { toast('Не хватает места для фото'); } }
function theme() { return lg('theme') || 'lotus'; }
var LOTUS = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="SW" stroke-linejoin="round" aria-hidden="true"><path d="M24 7c5 6 6 14 0 22c-6-8-5-16 0-22z"/><path d="M24 29c-2-8-8-13-15-14c0 9 6 15 15 14z"/><path d="M24 29c2-8 8-13 15-14c0 9-6 15-15 14z"/><path d="M8 35c10 4 22 4 32 0"/></svg>';
function lotus(sw) { return LOTUS.replace('SW', sw || 2); }

var fl = document.createElement('link'); fl.rel = 'stylesheet';
fl.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&display=swap';
document.head.appendChild(fl);
var st = document.createElement('style');
st.textContent = [
'.hello b{display:none}.hello span#hDate{display:block;font-size:22px;font-weight:700;color:var(--ink)}',
'#logout{display:none!important}',
'#topbar .tt{margin-left:52px!important;margin-right:96px!important}',
'#topbar .rf{right:54px!important}',
'#topbar .av{position:absolute;right:6px;top:4px;width:44px;height:44px;border-radius:50%;border:0;padding:0;overflow:hidden;font:700 18px/44px inherit;font-family:inherit;text-align:center;cursor:pointer}',
'#topbar .av img{width:100%;height:100%;object-fit:cover;display:block}',
'#topbar .brand{display:none;position:absolute;left:12px;top:0;height:52px;align-items:center;gap:8px;color:var(--acc)}',
'#topbar .brand svg{width:30px;height:30px}#topbar .brand b{font-family:"Cormorant Garamond",Georgia,serif;font-size:24px;font-weight:600;line-height:1;display:block}',
'#topbar .brand small{display:block;font-size:10px;letter-spacing:2.5px;color:var(--muted)}',
'body.th-classic #topbar .av{background:rgba(255,255,255,.2);color:#fff}',
'body.th-lotus header{background:linear-gradient(#45335a 0,#45335a env(safe-area-inset-top),#fff env(safe-area-inset-top));border-bottom:1px solid var(--line)}',
'body.th-lotus #topbar .bk,body.th-lotus #topbar .tt,body.th-lotus #topbar .rf{color:var(--acc)!important}',
'body.th-lotus #topbar .av{background:#c9b8e0;color:var(--acc);box-shadow:0 0 0 2px #fff,0 0 0 4px #c9b8e0}',
'body.th-lotus #topbar.home .tt{visibility:hidden}body.th-lotus #topbar.home .brand{display:flex}',
'.accHead{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:4px 0 10px}',
'.bigAv{width:88px;height:88px;border-radius:50%;background:#c9b8e0;color:var(--acc);font-size:36px;font-weight:700;display:flex;align-items:center;justify-content:center;overflow:hidden}',
'.bigAv img{width:100%;height:100%;object-fit:cover}',
'.thCards{display:grid;grid-template-columns:1fr 1fr;gap:12px}',
'.thCard{background:#fff;border:2px solid var(--line);border-radius:18px;padding:10px;text-align:left;font-family:inherit;color:var(--ink);display:flex;flex-direction:column;gap:6px;cursor:pointer}',
'.thCard.on{border-color:var(--acc);box-shadow:0 0 0 2px #e6dcf2}.thCard b{font-size:15px}.thCard small{font-size:12px;color:var(--muted)}',
'.thPrev{height:110px;border-radius:12px;background:#f7f5fa;border:1px solid var(--line);overflow:hidden;display:flex;flex-direction:column;gap:5px}',
'.thPrev .hb{height:22px;display:flex;align-items:center;gap:4px;padding:0 8px}.thPrev .g{display:grid;grid-template-columns:1fr 1fr;gap:5px;padding:0 8px}',
'.thPrev .g i{height:24px;border-radius:5px;background:#fff;border:1px solid var(--line)}.thPrev .g i.w{grid-column:span 2;height:14px;background:var(--acc);border:0}',
'.igRow{display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:#faf8fc;text-decoration:none;color:var(--ink);margin:4px 0 10px;width:100%;box-sizing:border-box}',
'.igRow b{display:block;font-size:15px}.igRow small{display:block;font-size:12px;color:var(--muted)}.igIc{width:40px;height:40px;border-radius:12px;background:var(--acc);color:#fff;display:flex;align-items:center;justify-content:center;flex:none}.igGo{font-size:22px;color:var(--acc)}',
'.setLbl{font-size:12px;font-weight:600;letter-spacing:1px;color:var(--muted);margin:16px 2px 8px}',
'.setRow{background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px;display:flex;align-items:center;gap:12px}',
'.soon{border:2px dashed #d8d2e2;border-radius:16px;padding:12px;margin-top:12px;color:var(--muted);font-size:13px}',
'body.th-lotus #login .lgOld{display:none}#login .lgNew{display:none}body.th-lotus #login .lgNew{display:flex}',
'#login .lgLogo{width:108px;height:108px;border-radius:50%;background:#fff;color:#45335a;align-items:center;justify-content:center}#login .lgLogo svg{width:70px;height:70px}',
'#login .lgWord{font-family:"Cormorant Garamond",Georgia,serif;font-size:42px;font-weight:600;line-height:1}',
'#login .lgSub{font-size:12px;letter-spacing:4px;color:#d9cfe6;margin-top:-6px}#login .lgApp{font-size:15px;color:#e9e2f2;margin-top:18px}',
'body.th-lotus #login{overflow:hidden}#login .lgWm{position:absolute;left:-90px;bottom:-60px;width:420px;height:420px;color:#fff;opacity:.07;pointer-events:none}'
].join('\n');
document.head.appendChild(st);

function avatarHtml(big) {
var p = lg('avatar') || DEF_AV;
return p ? '<img alt="Фото: ' + NAME + '" src="' + p + '">' : NAME.charAt(0);
}
function applyTheme() {
var t = theme();
document.body.classList.toggle('th-lotus', t === 'lotus');
document.body.classList.toggle('th-classic', t !== 'lotus');
document.querySelectorAll('.thCard').forEach(function (c) { c.classList.toggle('on', c.dataset.th === t); });
var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = '#45335a';
}
function refreshAvatars() {
document.querySelectorAll('.js-av').forEach(function (e) { e.innerHTML = avatarHtml(); });
document.querySelectorAll('.js-delph').forEach(function (e) { e.hidden = !lg('avatar'); /* вшитое фото не удаляется */ });
}

// Шапка: логотип и кнопка аккаунта
var tb = $t('topbar');
if (tb) {
var br = document.createElement('div'); br.className = 'brand';
br.innerHTML = lotus(2.2) + '<span><b>Белый Лотос</b><small>ФИТНЕС-КЛУБ</small></span>';
tb.appendChild(br);
var av = document.createElement('button'); av.className = 'av js-av'; av.setAttribute('aria-label', 'Аккаунт: ' + NAME);
tb.appendChild(av);
av.onclick = function () { openSheet('shAcc'); };
}

// Выбор фото
var fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'image/*'; fi.hidden = true;
document.body.appendChild(fi);
fi.onchange = function () {
var f = fi.files && fi.files[0]; if (!f) return;
var rd = new FileReader();
rd.onload = function () {
var im = new Image();
im.onload = function () {
var S2 = 256, c = document.createElement('canvas'); c.width = c.height = S2;
var k = Math.max(S2 / im.width, S2 / im.height), w = im.width * k, h = im.height * k;
c.getContext('2d').drawImage(im, (S2 - w) / 2, (S2 - h) / 2, w, h);
ls('avatar', c.toDataURL('image/jpeg', 0.85)); refreshAvatars(); toast('Фото обновлено');
};
im.src = rd.result;
};
rd.readAsDataURL(f); fi.value = '';
};
function pickPhoto() { fi.click(); }
function delPhoto() { if (confirm('Удалить фото?')) { ls('avatar', null); refreshAvatars(); } }
function logout() { var b = $t('logout'); if (b) b.click(); }

function sheet(id, title, html) {
var s = document.createElement('div'); s.className = 'sheet'; s.id = id;
s.innerHTML = '<div class="panel"><div class="mTop"><h3>' + title + '</h3><button class="mX" aria-label="Закрыть">✕</button></div>' + html + '</div>';
document.body.appendChild(s);
s.addEventListener('click', function (e) { if (e.target === s || e.target.closest('.mX')) s.classList.remove('on'); });
return s;
}
// Окно аккаунта (по нажатию на «А» / фото)
var acc = sheet('shAcc', 'Аккаунт',
'<div class="accHead"><div class="muted">Вы вошли в приложение</div><div class="bigAv js-av"></div>' +
'<b style="font-size:22px">' + NAME + '</b><div class="muted js-sub"></div></div>' + igRow() +
'<button class="btn w" data-a="photo">Сменить фото</button>' +
'<button class="btn w js-delph" data-a="delph" style="margin-top:8px">Удалить фото</button>' +
'<button class="btn p w" data-a="out" style="margin-top:8px">Выйти из приложения</button>');
// Настройки
var set = sheet('shSet', 'Настройки',
'<div class="setLbl" style="margin-top:4px">ТЕМА ПРИЛОЖЕНИЯ</div><div class="thCards">' +
'<button class="thCard" data-th="classic"><div class="thPrev"><div class="hb" style="background:#45335a"><i style="width:50px;height:6px;border-radius:3px;background:rgba(255,255,255,.8)"></i></div><div class="g"><i class="w"></i><i></i><i></i><i></i><i></i></div></div><b>Классическая</b><small>Просто, без логотипов</small></button>' +
'<button class="thCard" data-th="lotus"><div class="thPrev"><div class="hb" style="background:#fff;border-bottom:1px solid var(--line);color:#45335a"><span style="width:14px;height:14px;display:flex">' + lotus(3) + '</span><span style="font-family:\'Cormorant Garamond\',serif;font-size:11px;font-weight:600">Белый Лотос</span></div><div class="g"><i class="w"></i><i></i><i></i><i></i><i></i></div></div><b>Белый Лотос</b><small>Логотип и стиль клуба</small></button>' +
'</div><div class="soon"><b style="color:var(--ink)">Новые темы</b> — появятся позже</div>' +
'<div class="setLbl">ФОН</div><div class="setRow" style="opacity:.6"><div style="width:48px;height:48px;border-radius:12px;background:#efe8f7;flex:none"></div><div><b style="font-size:14px">Своя фотография на фон</b><div class="muted" style="font-size:12px">Скоро</div></div></div>' +
'<div class="setLbl">АККАУНТ</div><div class="setRow"><div class="bigAv js-av" style="width:48px;height:48px;font-size:20px;flex:none"></div><div style="flex:1"><b>' + NAME + '</b><div class="muted" style="font-size:12px">Тренер</div></div><button class="btn sm" data-a="photo">Сменить фото</button></div>' +
igRow() + '<button class="btn w" data-a="out" style="margin-top:10px;color:var(--no)">Выйти из приложения</button>');
[acc, set].forEach(function (s) {
s.addEventListener('click', function (e) {
var b = e.target.closest('[data-a],[data-th]'); if (!b) return;
if (b.dataset.th) { ls('theme', b.dataset.th); applyTheme(); toast('Тема: ' + (b.dataset.th === 'lotus' ? 'Белый Лотос' : 'Классическая')); return; }
var a = b.dataset.a;
if (a === 'photo') pickPhoto(); else if (a === 'delph') delPhoto(); else if (a === 'out') { s.classList.remove('on'); logout(); }
});
});
function subLine() { var x = acc.querySelector('.js-sub'); if (x) x.textContent = theme() === 'lotus' ? 'Тренер · фитнес-клуб «Белый Лотос»' : 'Тренер'; }
var oo = window.openSheet;
window.openSheet = function (id) { if (id === 'shAcc') subLine(); return oo.apply(this, arguments); };

// Плитка «Настройки» на главном экране
var tiles = $t('tiles');
function addTile() {
if (!tiles || $t('tSet')) return;
var b = document.createElement('button'); b.className = 'tile'; b.id = 'tSet';
b.innerHTML = '<span class="ic" style="background:#eceaf0">⚙️</span><span><b>Настройки</b><small>Тема, фото, аккаунт</small></span>';
b.onclick = function (e) { e.stopPropagation(); openSheet('shSet'); };
tiles.appendChild(b);
}
if (tiles) { new MutationObserver(addTile).observe(tiles, { childList: true }); addTile(); }

// Экран входа в стиле клуба
var lgn = $t('login');
if (lgn) {
[].forEach.call(lgn.children, function (c) { if (c.tagName === 'IMG' || c.tagName === 'B') c.classList.add('lgOld'); });
var first = lgn.firstChild;
var add = function (cls, html) { var d = document.createElement('div'); d.className = 'lgNew ' + cls; d.innerHTML = html; lgn.insertBefore(d, first); return d; };
var wm = document.createElement('div'); wm.className = 'lgNew lgWm'; wm.innerHTML = lotus(1.2); lgn.insertBefore(wm, first);
add('lgLogo', lotus(1.8));
add('lgWord', 'Белый Лотос');
add('lgSub', 'ФИТНЕС-КЛУБ');
add('lgApp', 'Журнал тренировок · вход для тренера');
}

applyTheme(); refreshAvatars();
})();
