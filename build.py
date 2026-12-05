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
T = [rnd(json.load(open(f))) for f in sorted(glob.glob('templates/*.json'))]
z = base64.b64encode(gzip.compress(json.dumps(T, separators=(',', ':'), ensure_ascii=False).encode(), 9)).decode()
open('templates.js', 'w').write('const TPLZ="%s";\n' % z)
h = open('index.html').read()
h = h.replace('<link rel="stylesheet" href="style.css">', '<style>\n' + open('style.css').read() + '</style>')
for n in ('config', 'font', 'logo', 'templates', 'svg', 'app'): h = h.replace('<script src="%s.js"></script>' % n, '<script>\n' + open(n + '.js').read() + '</script>')
os.makedirs('single', exist_ok=True); open('single/EmojiOwner.html', 'w').write(h)
print('готово: templates.js, single/EmojiOwner.html', len(h) // 1024, 'КБ')
