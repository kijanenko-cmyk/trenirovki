// Цвет карточки по типу тренировки (экран «День») + подсказка цветов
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
var dn = document.getElementById('dayNotes');
if (dn) {
 var lg = document.createElement('div'); lg.className = 'tyLeg';
 lg.innerHTML = T.map(function (t) { return '<span><i style="background:rgb(var(--ty' + t[1] + '))"></i>' + t[0] + '</span>'; }).join('');
 dn.parentNode.insertBefore(lg, dn);
}
})();
