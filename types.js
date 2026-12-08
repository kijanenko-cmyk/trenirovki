// Цвет карточки по типу тренировки (экран «День»)
(function () {
var T = { 'Персональная': 'p', 'Мини-группа': 'g', 'Сплит': 's' };
var C = { lsb: { p: '232,201,138', g: '240,166,200', s: '185,162,240' } };
var css = '';
Object.keys(C).forEach(function (th) {
 Object.keys(T).forEach(function (ty) {
  var c = C[th][T[ty]];
  css += 'body.th-' + th + ' .ses.ty-' + ty + '{background:linear-gradient(90deg,rgba(' + c + ',.24),rgba(' + c + ',.09))!important;border:1px solid rgba(' + c + ',.55)!important;border-left:5px solid rgb(' + c + ')!important}';
 });
});
css += 'body.th-lsb .ses .t{color:#fff}body.th-lsb .ses .m{color:#d6cbe6}';
var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
