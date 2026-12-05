#!/usr/bin/env python3
"""Régénère src/js/12b-assets-arc01.js depuis assets/avatars/*.webp et assets/arcs/*.webp.
Les crops ont été faits depuis assets/refs/avatars-grid.jpg et assets/refs/arcs-grid.jpg (inset 14 px)."""
import base64, json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def uri(p): return 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(ROOT, p), 'rb').read()).decode()
AV = ['urban', 'elegance', 'ascendant', 'athletic', 'career', 'explorer']
ARCS = ['academic', 'career', 'physical', 'creative', 'mindfulness', 'winter']
out = '\n/* ARC01 — assets fournis par Ali (droits confirmés le 05/12/2026). WebP, généré par tools/build_assets.py */\n'
out += 'window.ARC01_AVATARS = { order: ' + json.dumps(AV) + ', items: {\n'
out += ',\n'.join("%s: { id: '%s', name: '%s', face: '%s', full: '%s' }" % (a, a, a.capitalize(), uri('assets/avatars/%s-face.webp' % a), uri('assets/avatars/%s.webp' % a)) for a in AV)
out += '\n} };\nwindow.ARC01_ARC_COVERS = {\n' + ',\n'.join("%s: '%s'" % (a, uri('assets/arcs/%s.webp' % a)) for a in ARCS) + '\n};\n'
open(os.path.join(ROOT, 'src/js/12b-assets-arc01.js'), 'w').write(out)
print(len(out), 'bytes')
