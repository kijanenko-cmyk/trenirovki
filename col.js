// Цвет картинки «Для группы»: готовые цвета + ползунки Цвет / Перелив / Тон
(function () {
var PRE = [['Как было', null], ['Фиолет', [275, 45, .5]], ['Красный', [0, -28, .6]], ['Розовый', [330, 0, .6]], ['Бирюза', [175, 30, .4]], ['Синий', [220, 40, .5]], ['Золото', [38, -18, .45]]];
var cur = null;
try { cur = JSON.parse(localStorage.getItem('grpColor') || 'null'); } catch (e) {}
function hsl(h, s, l) { h = ((h % 360) + 360) % 360; return 'hsl(' + Math.round(h) + ',' + Math.round(Math.min(1, s) * 100) + '%,' + Math.round(Math.max(.05, Math.min(.98, l)) * 100) + '%)'; }
function pal(c) {
 var h = c[0], s = c[1], t = c[2], d = (.5 - t) * .18;
 return {
  '#4E3484': hsl(h, .45 + .25 * t, .34 + d), '#8A4BA6': hsl(h + s * .45, .42 + .25 * t, .46 + d), '#D35F9C': hsl(h + s, .55 + .25 * t, .6 + d),
  '#EBDDF7': hsl(h, .6, .92), '#FFD6EB': hsl(h + s, .9, .9),
  '#FBF7FD': hsl(h, .5, .985), '#F7ECF6': hsl(h + s, .5, .955),
  '#EADFF6': hsl(h, .55, .92 - .04 * t), '#FFE3EF': hsl(h + s, .85, .95), '#D4537E': hsl(h + s, .6, .56), '#993556': hsl(h + s, .55, .36),
  '#3C2A5C': hsl(h, .4, .24), '#5B3E8C': hsl(h, .4, .38), '#6E5A86': hsl(h, .2, .45)
 };
}
var M = cur ? pal(cur) : null;
function map(v) { if (M && typeof v === 'string') { var k = v.toUpperCase(); if (M[k]) return M[k]; } return v; }
var CP = CanvasRenderingContext2D.prototype;
['fillStyle', 'strokeStyle'].forEach(function (p) {
 var d = Object.getOwnPropertyDescriptor(CP, p); if (!d || !d.set) return;
 Object.defineProperty(CP, p, { configurable: true, get: d.get, set: function (v) { d.set.call(this, map(v)); } });
});
var oAdd = CanvasGradient.prototype.addColorStop;
CanvasGradient.prototype.addColorStop = function (o, c) { return oAdd.call(this, o, map(c)); };

var prev = document.getElementById('gPrev'); if (!prev) return;
var st = document.createElement('style');
st.textContent = '#gCol{border:1px solid var(--line);border-radius:14px;padding:10px 12px;margin:0 0 10px}#gCol .h{display:flex;justify-content:space-between;align-items:center;font-weight:600;font-size:14px}#gCol .h button{border:1px solid var(--line);background:none;color:var(--muted);border-radius:999px;padding:4px 10px;font-size:12px}' +
 '#gCol .ch{display:flex;gap:8px;overflow-x:auto;margin-top:10px;padding:3px 2px 4px}#gCol .ch button{flex:none;display:flex;flex-direction:column;align-items:center;gap:4px;border:0;background:none;color:var(--muted);font-size:11px;padding:0}#gCol .ch i{width:32px;height:32px;border-radius:50%;display:block}#gCol .ch button.on i{outline:3px solid var(--acc);outline-offset:2px}' +
 '#gCol .sl{display:flex;align-items:center;gap:10px;margin-top:8px;font-size:13px}#gCol .sl span{width:62px;color:var(--muted)}#gCol .sl input{flex:1;-webkit-appearance:none;appearance:none;height:14px;border-radius:7px;margin:0}#gCol .sl input::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;border-radius:50%;background:#fff;border:3px solid #555;box-shadow:0 1px 4px rgba(0,0,0,.4)}';
document.head.appendChild(st);
var box = document.createElement('div'); box.id = 'gCol';
box.innerHTML = '<div class="h">🎨 Цвет картинки<button type="button" data-cr>Сбросить</button></div><div class="ch"></div>' +
 '<div class="sl"><span>Цвет</span><input type="range" min="0" max="359" data-k="0"></div>' +
 '<div class="sl"><span>Перелив</span><input type="range" min="-60" max="60" data-k="1"></div>' +
 '<div class="sl"><span>Тон</span><input type="range" min="0" max="100" data-k="2"></div>';
prev.parentNode.insertBefore(box, prev.nextSibling);
var chips = box.querySelector('.ch');
PRE.forEach(function (p, i) {
 var b = document.createElement('button'); b.type = 'button'; b.dataset.p = i;
 var c = p[1] || [262, 66, .5];
 b.innerHTML = '<i style="background:linear-gradient(135deg,' + hsl(c[0], .55, .38) + ',' + hsl(c[0] + c[1], .6, .58) + ')"></i>' + p[0];
 chips.appendChild(b);
});
var R = box.querySelectorAll('input[type=range]');
function ui() {
 var c = cur || [262, 66, .5];
 R[0].value = c[0]; R[1].value = c[1]; R[2].value = Math.round(c[2] * 100);
 var rb = []; for (var x = 0; x <= 360; x += 30) rb.push(hsl(x, .75, .5));
 R[0].style.background = 'linear-gradient(90deg,' + rb.join(',') + ')';
 R[1].style.background = 'linear-gradient(90deg,' + hsl(c[0] - 60, .6, .5) + ',' + hsl(c[0], .6, .5) + ',' + hsl(c[0] + 60, .6, .5) + ')';
 R[2].style.background = 'linear-gradient(90deg,' + hsl(c[0], .45, .8) + ',' + hsl(c[0], .75, .25) + ')';
 [].forEach.call(chips.children, function (b) {
  var p = PRE[+b.dataset.p][1];
  b.classList.toggle('on', p ? !!cur && p[0] === cur[0] && p[1] === cur[1] && p[2] === cur[2] : !cur);
 });
}
var tm;
function apply(c, now) {
 cur = c; M = c ? pal(c) : null;
 try { if (c) localStorage.setItem('grpColor', JSON.stringify(c)); else localStorage.removeItem('grpColor'); } catch (e) {}
 ui();
 clearTimeout(tm);
 tm = setTimeout(function () {
  var i = document.querySelector('#gRows [data-i]');
  if (i) i.dispatchEvent(new Event('input', { bubbles: true }));
  else { var f = document.getElementById('gFrom'); if (f && f.onchange) f.onchange(); }
 }, now ? 0 : 60);
}
chips.addEventListener('click', function (e) {
 var b = e.target.closest('[data-p]'); if (!b) return;
 var p = PRE[+b.dataset.p][1]; apply(p ? p.slice() : null, true);
});
box.querySelector('[data-cr]').onclick = function () { apply(null, true); };
[].forEach.call(R, function (r) {
 r.addEventListener('input', function () {
  apply([+R[0].value, +R[1].value, +R[2].value / 100]);
 });
});
ui();
})();
