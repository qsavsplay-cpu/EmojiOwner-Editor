// node tools/bake.js [ТЕКСТ]  — берёт templates_original/*.json, заменяет слово «tier» на ТЕКСТ (по умолчанию EmojiOwner), кладёт в templates/
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const FONT = new Function(fs.readFileSync(root + '/font.js', 'utf8') + ';return FONT')();
const app = fs.readFileSync(root + '/app.js', 'utf8');
const code = app.slice(app.indexOf('/* текст'), app.indexOf('function findText'));
const TEXT = process.argv[2] || 'EmojiOwner';
const rgb = x => [1, 3, 5].map(i => parseInt(x.substr(i, 2), 16) / 255);
const hex = a => '#' + [0, 1, 2].map(i => Math.round(a[i] * 255).toString(16).padStart(2, '0')).join('');
const clone = o => JSON.parse(JSON.stringify(o));
fs.mkdirSync(root + '/templates', { recursive: true });
for (const f of fs.readdirSync(root + '/templates_original').sort()) {
  const anim = JSON.parse(fs.readFileSync(root + '/templates_original/' + f));
  let color = '#ffffff';
  const $ = s => ({ value: { '#tc': color, '#sc': '#000000', '#sw': '0' }[s] });
  const api = new Function('FONT', 'rgb', 'anim', 'clone', 'hex', '$', code + ';return {textFind,applyText,fillOf}')(FONT, rgb, anim, clone, hex, $);
  const m = api.textFind(anim);
  if (!m.length) { console.log(f, 'надпись не найдена'); fs.writeFileSync(root + '/templates/' + f, JSON.stringify(anim)); continue; }
  const fl = api.fillOf(m[0].g); if (fl && fl.c.a == 0) color = hex(fl.c.k);
  api.applyText(TEXT);
  fs.writeFileSync(root + '/templates/' + f, JSON.stringify(anim));
  console.log(f.split('_')[3], 'ok', color, m.length);
}
