#!/usr/bin/env python3
"""Génère src/js/12b-assets-arc01.js : registre central des assets ARC01 (data URI WebP).
Convention : assets/arc01/characters/<male|female>/<hunter|strategist|ascendant|rebel>/<format>.webp
formats : portrait, avatar, selection, banner, foundation, evolution, mastery, ascension
Ajouter une image = la déposer au bon chemin puis relancer ce script (+ tools/build.py).
Les formats absents valent null : le résolveur (src/js/16-arc01-characters.js) applique un repli
dans la MÊME apparence, jamais dans l'autre. L'inventaire des manquants est écrit dans docs/ASSETS-MANQUANTS.md."""
import base64, json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, 'assets', 'arc01')
def uri(rel):
    p = os.path.join(A, rel)
    return 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode() if os.path.exists(p) else None

GENDERS = ['male', 'female']
PATHS = ['hunter', 'strategist', 'ascendant', 'rebel']
FORMATS = ['portrait', 'avatar', 'selection', 'banner', 'foundation', 'evolution', 'mastery', 'ascension']
COLLECTION = ['urban', 'elegance', 'ascendant', 'athletic', 'career', 'explorer']
ARCS = ['academic', 'career', 'physical', 'creative', 'mindfulness', 'winter']
LOCS = ['trading', 'business', 'parfums', 'investissement', 'voyage', 'centre-strategique', 'sommet', 'zone-rebelle']

chars = {g: {p: {f: uri('characters/%s/%s/%s.webp' % (g, p, f)) for f in FORMATS} for p in PATHS} for g in GENDERS}
reg = {
  'characters': chars,
  'backgrounds': {'hero_strategist_desk': uri('backgrounds/hero-strategist-desk.webp'), 'female_lineup': uri('backgrounds/female-lineup.webp')},
  'rewards': {'chest': uri('rewards/chest.webp')},
  'locations': {l: uri('locations/%s.webp' % l) for l in LOCS},
}
out = '\n/* ARC01 — registre central des assets (généré par tools/build_assets.py, ne pas éditer à la main). */\n'
out += 'window.ARC01_AVATARS = { order: ' + json.dumps(COLLECTION) + ', items: {\n'
out += ',\n'.join("%s: { id: '%s', name: '%s', face: '%s', full: '%s' }" % (a, a, a.capitalize(), uri('avatars/collection/%s-face.webp' % a), uri('avatars/collection/%s.webp' % a)) for a in COLLECTION)
out += '\n} };\n'
out += 'window.ARC01_ARC_COVERS = ' + json.dumps({a: uri('arcs/%s.webp' % a) for a in ARCS}) + ';\n'
out += 'window.ARC01_ASSETS = ' + json.dumps(reg) + ';\n'
open(os.path.join(ROOT, 'src/js/12b-assets-arc01.js'), 'w').write(out)

lines = ['# Assets ARC01 — inventaire (généré par tools/build_assets.py)', '',
         'Présent = intégré. Manquant = le résolveur utilise un repli dans la même apparence (ordre indiqué dans `16-arc01-characters.js`).', '',
         '| Apparence | Archétype | ' + ' | '.join(FORMATS) + ' |', '|' + '---|' * (len(FORMATS) + 2)]
miss = 0
for g in GENDERS:
    for p in PATHS:
        row = []
        for f in FORMATS:
            ok = chars[g][p][f] is not None
            miss += 0 if ok else 1
            row.append('✓' if ok else '—')
        lines.append('| %s | %s | %s |' % (g, p, ' | '.join(row)))
lines += ['', 'Autres : ' + ', '.join(k for k, v in reg['locations'].items() if v) + ' (lieux) · coffre · fond lineup féminin · 6 avatars collection · 6 couvertures d\'Arcs.',
          '', 'Provenance : personnages féminins = illustrations HD fournies par Ali le 05/12 ; personnages masculins, lieux, coffre = extraits des maquettes (basse résolution, à remplacer par la banque HD).']
open(os.path.join(ROOT, 'docs/ASSETS-MANQUANTS.md'), 'w').write('\n'.join(lines) + '\n')
print(len(out), 'bytes ;', miss, 'formats manquants')
