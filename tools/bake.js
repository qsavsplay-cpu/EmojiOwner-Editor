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
function mono(a, light) {
  const f = c => { const l = .3 * c[0] + .59 * c[1] + .11 * c[2]; if (l >= .5) { const v = light || [1, 1, 1]; c[0] = v[0]; c[1] = v[1]; c[2] = v[2]; } else c[0] = c[1] = c[2] = 0; };
  (function w(o) { if (Array.isArray(o)) o.forEach(w); else if (o && typeof o == 'object') {
    if (o.ty == 'gf' && o.g && o.g.k) { const fx = (arr, n) => { for (let i = 0; i < n; i++) { const j = i * 4; if (arr[j + 2] > .8 && arr[j + 1] < .6 && arr[j + 3] < .4) { arr[j + 1] = arr[j + 2] = arr[j + 3] = 1; } } }; const n = o.g.p, kk = o.g.k.k; if (Array.isArray(kk)) { if (kk[0] && typeof kk[0] == 'object') kk.forEach(q => { q.s && fx(q.s, n); q.e && fx(q.e, n); }); else fx(kk, n); } }
    if ((o.ty == 'fl' || o.ty == 'st') && o.c) { if (o.c.a == 0) f(o.c.k); else if (Array.isArray(o.c.k)) o.c.k.forEach(k => { k.s && f(k.s); k.e && f(k.e); }); }
    Object.values(o).forEach(w); } })(a);
}
// ---- зелёный логотип VPN Hub («V»): пара групп с градиентом, контуры 32 и 38 вершин ----
const isV = g => {
  const gf = g.it.find(y => y.ty == 'gf'), sh = g.it.filter(y => y.ty == 'sh' && y.ks);
  if (!gf || sh.length != 1) return false;
  const n = (sh[0].ks.a == 0 ? sh[0].ks.k : sh[0].ks.k[0].s[0]).v.length;
  if (n != 32 && n != 38) return false;
  let k = gf.g.k; if (k && k.k) k = k.k; if (Array.isArray(k) && k[0] && typeof k[0] == 'object') k = k[0].s;
  return k[2] > .85 && k[1] < .5 && k[3] < .3;   // первый цвет градиента — салатовый #4dfc03
};
function findV(a) {
  const res = [];
  const w = arr => { const vs = []; arr.forEach((x, j) => { if (x.ty == 'gr' && isV(x)) vs.push(j); }); if (vs.length) res.push({ arr, vs }); arr.forEach(x => { if (x.ty == 'gr') w(x.it); }); };
  [a.layers, ...(a.assets || []).map(s => s.layers || [])].forEach(L => L.forEach(l => l.shapes && w(l.shapes)));
  return res;
}
// Зачёркнутые вами шаблоны (с зелёным V): V убираем, на его место ровно встаёт EO. Остальные vpnhub -> раздел «Просто» (без логотипа и ника).
const CROSSED = new Set(['004', '007', '008', '009', '010', '012', '013', '014', '025']);
const HEART = new Set(['011']);
const BADGE = new Set(['011', '015', '018', '019']);   // помечены крестиком: идут в «новые» с логотипом EO (значком; V, если был, удалён)         // сердце — красное

function bake(inDir, outDir, simpleDir) {
  for (const d of [outDir, simpleDir]) if (d) fs.mkdirSync(root + '/' + d, { recursive: true });
  for (const f of fs.readdirSync(root + '/' + inDir).sort()) {
    const num = f.split('_')[1], vpn = f.startsWith('vpnhub');
    const anim = JSON.parse(fs.readFileSync(root + '/' + inDir + '/' + f));
    const vs0 = simpleDir ? findV(anim) : [];                  // ищем V ДО перекраски (она зелёная)
    mono(anim, simpleDir && vpn && HEART.has(num) ? [1, .17, .24] : null);
    const $ = s => ({ value: { '#tc': '#ffffff', '#sc': '#000000', '#sw': '2' }[s] });
    const api = new Function('FONT', 'LOGO_RAW', 'rgb', 'anim', 'clone', 'hex', '$', code + ';return {textFind,applyText,addMark,bb,markGroup,trI,topts}')(FONT, LOGO_RAW, rgb, anim, clone, hex, $);
    const plain = simpleDir && vpn && !CROSSED.has(num) && !BADGE.has(num);
    const found = api.textFind(anim, true).length;
    let how;
    if (plain) { vs0.forEach(({ arr, vs }) => vs.slice().reverse().forEach(j => arr.splice(j, 1))); how = 'Просто: ' + (vs0.length ? 'V удалён, ' : '') + 'без логотипа'; }
    else if (vs0.length && !BADGE.has(num)) {                  // V есть: на его место (с тем же наклоном и анимацией слоя) ставим EO
      vs0.forEach(({ arr, vs: ix }) => {
        const gs = ix.map(j => arr[j]), bs = gs.map(g => api.bb({ shapes: [g] }, true)).filter(Boolean);
        const b = { x0: Math.min(...bs.map(x => x.x0)), y0: Math.min(...bs.map(x => x.y0)), x1: Math.max(...bs.map(x => x.x1)), y1: Math.max(...bs.map(x => x.y1)) };
        const r2 = v => Math.round(v * 100) / 100, bw = r2(b.x1 - b.x0), bh = r2(b.y1 - b.y0), cx = r2((b.x0 + b.x1) / 2), cy = r2((b.y0 + b.y1) / 2);
        const o = { ...api.topts(), bw, bh, cx, cy, scale: 1 };
        ix.slice().reverse().forEach(j => arr.splice(j, 1));
        arr.splice(ix[0], 0, { ty: 'gr', nm: 'eotext|' + [bw, bh, cx, cy].join('|'), it: [api.markGroup('', o), api.trI()] });
      });
      how = 'V заменён на EO (' + vs0.length + ')';
    } else {
      vs0.forEach(({ arr, vs }) => vs.slice().reverse().forEach(j => arr.splice(j, 1)));
      if (!found) api.addMark(anim, { bw: 150, bh: 66, cx: 426, cy: 462 });
      how = (vs0.length ? 'V удалён, ' : '') + (found ? 'логотип заменён' : 'значок EO в углу');
    }
    if (!plain) api.applyText(TEXT);
    fs.writeFileSync(root + '/' + (plain ? simpleDir : outDir) + '/' + f, JSON.stringify(anim));
    console.log(plain ? simpleDir : outDir, f.split('_').slice(0, -1).join('_'), how);
  }
}
bake('templates_original', 'templates');
bake('templates_original_2', 'templates_2', 'templates_simple');
