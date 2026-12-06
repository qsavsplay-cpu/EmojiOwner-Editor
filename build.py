#!/usr/bin/env python3
"""python build.py — собирает templates.js из templates/*.json и один файл single/EmojiOwner.html (для артефакта Claude / быстрой заливки)."""
import json, glob, gzip, base64, re, subprocess, os
R = os.path.dirname(os.path.abspath(__file__)); os.chdir(R)
if os.path.exists('tools/bake.js') and subprocess.call(['node', 'tools/bake.js']) != 0: print('node не найден — беру готовые templates/')
def rnd(o):
    if isinstance(o, float): return round(o, 2)
    if isinstance(o, list): return [rnd(x) for x in o]
    if isinstance(o, dict): return {k: rnd(v) for k, v in o.items() if k not in ('mn', 'meta')}
    return o
def pack(d):
    T = [rnd(json.load(open(f))) for f in sorted(glob.glob(d + '/*.json'))]
    return T, base64.b64encode(gzip.compress(json.dumps(T, separators=(',', ':'), ensure_ascii=False).encode(), 9)).decode()
def label(f):  # vpnhub_003_AgAD...json -> "vpnhub 003", cisPay_cispay.app_002_... -> "cisPay 002"
    p = os.path.basename(f)[:-5].split('_'); return ('cisPay ' if p[0].lower() == 'cispay' else p[0] + ' ') + p[-2]
_, z1 = pack('templates'); _, z2 = pack('templates_2'); _, z3 = pack('templates_simple')
names = [label(f) for f in sorted(glob.glob('templates_2/*.json'))]
names3 = [label(f) for f in sorted(glob.glob('templates_simple/*.json'))]
open('templates.js', 'w').write('const TPLZ="%s";\nconst TPLZ2="%s";\nconst TPLN2=%s;\nconst TPLZ3="%s";\nconst TPLN3=%s;\n' % (z1, z2, json.dumps(names, ensure_ascii=False), z3, json.dumps(names3, ensure_ascii=False)))
h = open('index.html').read()
h = h.replace('<link rel="stylesheet" href="style.css">', '<style>\n' + open('style.css').read() + '</style>')
for n in ('config', 'font', 'logo', 'templates', 'svg', 'app'): h = h.replace('<script src="%s.js"></script>' % n, '<script>\n' + open(n + '.js').read() + '</script>')
os.makedirs('single', exist_ok=True); open('single/EmojiOwner.html', 'w').write(h)
print('готово: templates.js, single/EmojiOwner.html', len(h) // 1024, 'КБ')
