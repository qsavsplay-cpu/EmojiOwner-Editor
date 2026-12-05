# pip install fonttools ; нужен Montserrat[wght].ttf (Google Fonts). Делает font.js с контурами глифов (лат + кириллица)
import json, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
f = instantiateVariableFont(TTFont(sys.argv[1]), {'wght': 800})
gs, cm = f.getGlyphSet(), f.getBestCmap()
out = {'upm': f['head'].unitsPerEm, 'g': {}}
for c in list(range(32, 127)) + list(range(0x410, 0x450)) + [0x401, 0x451]:
    n = cm.get(c)
    if not n: continue
    p = DecomposingRecordingPen(gs); gs[n].draw(p)
    out['g'][chr(c)] = {'w': gs[n].width, 'p': [[op, [[round(x) for x in pt] for pt in a]] for op, a in p.value]}
open('font.js', 'w').write('const FONT=' + json.dumps(out, separators=(',', ':')) + ';\n')
