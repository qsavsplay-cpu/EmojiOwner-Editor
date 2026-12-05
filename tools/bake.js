// node tools/bake.js [ТЕКСТ]  — берёт templates_original/*.json, заменяет слово «tier» на ТЕКСТ (по умолчанию EmojiOwner), кладёт в templates/
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const FONT = new Function(fs.readFileSync(root + '/font.js', 'utf8') + ';return FONT')();
const LOGO_RAW = new Function(fs.readFileSync(root + '/logo.js', 'utf8') + ';return LOGO_RAW')();
const app = fs.readFileSync(root + '/app.js', 'utf8');
const code = app.slice(app.indexOf('/* текст'), app.indexOf('function findText'));
const TEXT = process.argv[2] || 'EmojiOwner';
const rgb = x => [1, 3, 5].map(i => parseInt(x.substr(i, 2), 16) / 255);
const hex = a => '#' + [0, 1, 2].map(i => Math.round(a[i] * 255).toString(16).padStart(2, '0')).join('');
const clone = o => JSON.parse(JSON.stringify(o));
// моно-стиль по умолчанию: светлые цвета -> белый (обводка), тёмные -> чёрный (заливка)
function mono(a) {
  const f = c => { const l = .3 * c[0] + .59 * c[1] + .11 * c[2], v = l >= .5 ? 1 : 0; c[0] = c[1] = c[2] = v; };
  (function w(o) { if (Array.isArray(o)) o.forEach(w); else if (o && typeof o == 'object') {
    if ((o.ty == 'fl' || o.ty == 'st') && o.c) { if (o.c.a == 0) f(o.c.k); else if (Array.isArray(o.c.k)) o.c.k.forEach(k => { k.s && f(k.s); k.e && f(k.e); }); }
    Object.values(o).forEach(w); } })(a);
}
fs.mkdirSync(root + '/templates', { recursive: true });
for (const f of fs.readdirSync(root + '/templates_original').sort()) {
  const anim = JSON.parse(fs.readFileSync(root + '/templates_original/' + f));
  mono(anim);
  const color = '#ffffff';
  const $ = s => ({ value: { '#tc': color, '#sc': '#000000', '#sw': '2' }[s] });
  const api = new Function('FONT', 'LOGO_RAW', 'rgb', 'anim', 'clone', 'hex', '$', code + ';return {textFind,applyText,fillOf}')(FONT, LOGO_RAW, rgb, anim, clone, hex, $);
  const m = api.textFind(anim);
  if (!m.length) { console.log(f, 'надпись не найдена'); fs.writeFileSync(root + '/templates/' + f, JSON.stringify(anim)); continue; }
  api.applyText(TEXT); // логотип EO (SRC.mode по умолчанию 'logo'); TEXT нужен только если сменить режим
  fs.writeFileSync(root + '/templates/' + f, JSON.stringify(anim));
  console.log(f.split('_')[3], 'ok', color, m.length);
}
