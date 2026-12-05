# Assets ARC01 — inventaire (généré par tools/build_assets.py)

Toutes les images listées ici existent réellement dans `assets/arc01/`. Les tailles sont celles des fichiers : la plupart sont extraites de planches, donc **basse résolution** (pas de faux « HD »).

## Personnages

| Apparence | Archétype | portrait | avatar | selection | banner | foundation | evolution | mastery | ascension |
|---|---|---|---|---|---|---|---|---|---|
| male | hunter | 192×242 | 77×77 | 85×246 | 365×119 | 80×112 | 68×112 | 62×112 | 68×112 |
| male | strategist | 192×242 | 77×77 | 85×246 | 365×119 | 80×112 | 68×112 | 62×112 | 68×112 |
| male | ascendant | 192×242 | 77×77 | 85×246 | 365×119 | 80×112 | 68×112 | 62×112 | 68×112 |
| male | rebel | 192×242 | 77×77 | 85×246 | 365×119 | 80×112 | 68×112 | 62×112 | 68×112 |
| female | hunter | 600×900 | 320×320 | 417×941 | 800×450 | 80×112 | 68×112 | 62×112 | 68×112 |
| female | strategist | 600×900 | 320×320 | 409×941 | 800×450 | 80×112 | 68×112 | 62×112 | 68×112 |
| female | ascendant | 600×900 | 320×320 | 412×941 | 800×450 | 80×112 | 68×112 | 62×112 | 68×112 |
| female | rebel | 600×900 | 320×320 | 402×941 | 800×450 | 80×112 | 68×112 | 62×112 | 68×112 |

## Comptes

- activities : 22
- env : 36
- rooms : 6
- transversal : 6
- backgrounds : 14
- progression : 10
- quests : 6
- questCategories : 8
- rewards : 7
- ranks : 2
- empty : 6
- lieux par famille : business 4, study 4, sport 4, creative 4

## Ressources HD à produire (dimensions cibles du cahier des charges)

| Catégorie | Nom | Dimensions | Contexte |
|---|---|---|---|
| Personnages (×8) | `characters/<g>/<archétype>/avatar.webp` | 512×512 | avatar rond (Today, profil) — actuels 77×77 (H) |
| Personnages (×8) | `portrait.webp` | 1080×1350 | héros Today, profil — actuels 192×242 (H) |
| Personnages (×8) | `selection.webp` | 1200×1600 | choix d'apparence / d'archétype — actuels 85×246 (H) |
| Personnages (×8) | `banner.webp` | 1920×600 | bannières Arc / profil desktop — actuels 365×119 (H) |
| Personnages (×8) | `foundation|evolution|mastery|ascension.webp` | 1080×1350 | figure de progression (rangs) — actuels ~70×112 |
| Lieux (×16 + 6) | `locations/<famille>/<n>-<nom>.webp` | 1600×900 | bannières de lieu — actuels 328×115 |
| Activités (×20) | `activities/<clé>.webp` | 1200×800 | cartes d'activité — 5 en ~500×520, autres 296×186 |
| Quêtes (×8, H et F) | `quests/category/<cat>.webp` | 1600×900 | bannière de quête — actuels ~200×145, masculins uniquement |
| Récompenses / rangs | `rewards/*`, `ranks/*` | 512×512 | coffre, badges, trophées — actuels 250×122 |
