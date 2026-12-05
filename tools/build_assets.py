#!/usr/bin/env python3
"""Génère src/js/12b-assets-arc01.js : registre central des assets ARC01 + index de métadonnées.
Mode par défaut : chemins relatifs (assets/arc01/...), fichiers servis à côté de index.html (Render),
chargés à la demande par le navigateur. Mode --embed : data URI (fichier unique autonome).
Ne référence QUE des fichiers présents sur disque. Écrit aussi docs/ASSETS-MANQUANTS.md."""
import base64, json, os, sys, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, 'assets', 'arc01')
EMBED = '--embed' in sys.argv
def ref(rel):
    p = os.path.join(A, rel)
    if not os.path.exists(p): return None
    if EMBED: return 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
    return 'assets/arc01/' + rel
def folder(sub):
    return {os.path.splitext(os.path.basename(f))[0]: ref(os.path.relpath(f, A)) for f in sorted(glob.glob(os.path.join(A, sub, '*.webp')))}

GENDERS = ['male', 'female']; PATHS = ['hunter', 'strategist', 'ascendant', 'rebel']
FORMATS = ['portrait', 'avatar', 'selection', 'banner', 'foundation', 'evolution', 'mastery', 'ascension']
COLLECTION = ['urban', 'elegance', 'ascendant', 'athletic', 'career', 'explorer']
ARCS = ['academic', 'career', 'physical', 'creative', 'mindfulness', 'winter']
FAMILIES = ['business', 'study', 'sport', 'creative']

chars = {g: {p: {f: ref('characters/%s/%s/%s.webp' % (g, p, f)) for f in FORMATS} for p in PATHS} for g in GENDERS}
families = {fam: [ref(os.path.relpath(f, A)) for f in sorted(glob.glob(os.path.join(A, 'locations', fam, '*.webp')))] for fam in FAMILIES}
reg = {
  'characters': chars,
  'activities': folder('activities'),
  'env': folder('locations/env'),
  'rooms': folder('locations/rooms'),
  'transversal': folder('locations/transversal'),
  'families': families,
  'backgrounds': folder('backgrounds'),
  'progression': folder('progression'),
  'quests': folder('quests'),
  'questCategories': folder('quests/category'),
  'rewards': folder('rewards'),
  'ranks': folder('ranks'),
  'empty': folder('empty-states'),
  'locations': {k: v for k, v in folder('locations').items()},
}
reg['rewards']['chest'] = reg['rewards'].get('reward-chest') or ref('rewards/chest.webp')

# Index de métadonnées (moteur de sélection) : une entrée par fichier réellement présent
index = []
for g in GENDERS:
    for p in PATHS:
        for f in FORMATS:
            if chars[g][p][f]: index.append({'id': '%s-%s-%s' % (g, p, f), 'type': 'character', 'gender': g, 'archetype': p, 'format': f,
                                             'phase': f if f in ('foundation', 'evolution', 'mastery', 'ascension') else None, 'src': chars[g][p][f]})
for k, v in reg['activities'].items(): index.append({'id': 'activity-' + k, 'type': 'activity', 'activity': k, 'format': 'card', 'src': v})
for fam, lst in families.items():
    for i, v in enumerate(lst): index.append({'id': 'place-%s-%d' % (fam, i + 1), 'type': 'location', 'family': fam, 'stage': i + 1, 'format': 'banner', 'src': v})
for k, v in reg['questCategories'].items(): index.append({'id': 'quest-' + k, 'type': 'quest', 'questCategory': k, 'gender': 'male' if k in ('daily', 'professional', 'sport', 'learning', 'personal', 'longterm') else None, 'format': 'banner', 'src': v})

out = '\n/* ARC01 — registre central des assets (généré par tools/build_assets.py, ne pas éditer à la main). Mode : %s */\n' % ('embarqué' if EMBED else 'fichiers')
out += 'window.ARC01_AVATARS = { order: ' + json.dumps(COLLECTION) + ', items: {\n'
out += ',\n'.join("%s: { id: '%s', name: '%s', face: '%s', full: '%s' }" % (a, a, a.capitalize(), ref('avatars/collection/%s-face.webp' % a), ref('avatars/collection/%s.webp' % a)) for a in COLLECTION)
out += '\n} };\n'
out += 'window.ARC01_ARC_COVERS = ' + json.dumps({a: ref('arcs/%s.webp' % a) for a in ARCS}) + ';\n'
out += 'window.ARC01_ASSETS = ' + json.dumps(reg) + ';\n'
out += 'window.ARC01_ASSET_INDEX = ' + json.dumps(index) + ';\n'
open(os.path.join(ROOT, 'src/js/12b-assets-arc01.js'), 'w').write(out)

lines = ['# Assets ARC01 — inventaire (généré par tools/build_assets.py)', '',
         'Toutes les images listées ici existent réellement dans `assets/arc01/`. Les tailles sont celles des fichiers : la plupart sont extraites de planches, donc **basse résolution** (pas de faux « HD »).', '',
         '## Personnages', '', '| Apparence | Archétype | ' + ' | '.join(FORMATS) + ' |', '|' + '---|' * (len(FORMATS) + 2)]
from PIL import Image
def sz(rel):
    p = os.path.join(A, rel)
    return '%d×%d' % Image.open(p).size if os.path.exists(p) else '—'
for g in GENDERS:
    for p in PATHS:
        lines.append('| %s | %s | %s |' % (g, p, ' | '.join(sz('characters/%s/%s/%s.webp' % (g, p, f)) for f in FORMATS)))
lines += ['', '## Comptes', '']
for k in ['activities', 'env', 'rooms', 'transversal', 'backgrounds', 'progression', 'quests', 'questCategories', 'rewards', 'ranks', 'empty']:
    lines.append('- %s : %d' % (k, len(reg[k])))
lines.append('- lieux par famille : ' + ', '.join('%s %d' % (f, len(v)) for f, v in families.items()))
lines += ['', '## Ressources HD à produire (dimensions cibles du cahier des charges)', '',
          '| Catégorie | Nom | Dimensions | Contexte |', '|---|---|---|---|',
          '| Personnages (×8) | `characters/<g>/<archétype>/avatar.webp` | 512×512 | avatar rond (Today, profil) — actuels 77×77 (H) |',
          '| Personnages (×8) | `portrait.webp` | 1080×1350 | héros Today, profil — actuels 192×242 (H) |',
          '| Personnages (×8) | `selection.webp` | 1200×1600 | choix d\'apparence / d\'archétype — actuels 85×246 (H) |',
          '| Personnages (×8) | `banner.webp` | 1920×600 | bannières Arc / profil desktop — actuels 365×119 (H) |',
          '| Personnages (×8) | `foundation|evolution|mastery|ascension.webp` | 1080×1350 | figure de progression (rangs) — actuels ~70×112 |',
          '| Lieux (×16 + 6) | `locations/<famille>/<n>-<nom>.webp` | 1600×900 | bannières de lieu — actuels 328×115 |',
          '| Activités (×20) | `activities/<clé>.webp` | 1200×800 | cartes d\'activité — 5 en ~500×520, autres 296×186 |',
          '| Quêtes (×8, H et F) | `quests/category/<cat>.webp` | 1600×900 | bannière de quête — actuels ~200×145, masculins uniquement |',
          '| Récompenses / rangs | `rewards/*`, `ranks/*` | 512×512 | coffre, badges, trophées — actuels 250×122 |']
open(os.path.join(ROOT, 'docs/ASSETS-MANQUANTS.md'), 'w').write('\n'.join(lines) + '\n')
print(len(out), 'bytes ;', len(index), 'entrées d\'index ; mode', 'embed' if EMBED else 'fichiers')
