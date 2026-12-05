# Procédure de restauration — Winter Arc → ARC01

La version de référence est figée de trois façons indépendantes. Une seule suffit pour revenir en arrière.

## 1. Netlify (le plus rapide, depuis l'iPhone)
Le déploiement Winter Arc du 11/10/2026 (`6acbb0bbbe4bd85bdb96a8f9`) reste stocké par Netlify même après un nouveau déploiement.
1. Ouvre https://app.netlify.com/projects/boisterous-medovik-ac8a6f → onglet **Deploys**.
2. Touche le déploiement voulu → **Publish deploy**.
Le site revient instantanément à cette version. Les données des joueurs (stockées dans leur navigateur) ne sont pas touchées.

## 2. Fichier de sauvegarde
`winter-arc-BACKUP-2026-12-01-avant-refonte-DA.html` (sha256 `03a0e9e6…c3163118fa010e5ac92fb11082e9345bc4a7`).
Renomme-le `index.html` et glisse-le sur Netlify (Deploys → zone de dépôt).
⚠️ Ce fichier contient le bloc « données démo » : sur un navigateur vierge il saute l'onboarding. Pour la production, utilise plutôt `dist/index.html` construit depuis le tag (voir 3).

## 3. Git
```
git checkout winter-arc-stable-before-arc01   # état exact de référence
python3 tools/build.py --prod                 # → dist/index.html sans données démo
```
`python3 tools/build.py -o x.html` sur ce tag reproduit le fichier d'origine **octet pour octet** (vérifié : sha256 identique).
Le repo est livré en `arc01-repo.zip` et en `arc01.bundle` (`git clone arc01.bundle arc01`).

## Données utilisateurs
Winter Arc n'a pas de serveur : chaque joueur a ses données dans le `localStorage` de son navigateur (clé `winterArc.v3`) et ses images du Vision Board dans IndexedDB (`winterArcMedia`). Rien ne peut être sauvegardé à distance depuis ici.
Depuis ARC01 Phase 1, **Paramètres → Sauvegarde** permet d'exporter ces données en JSON et de les réimporter (avec copie automatique de l'état précédent avant import). ARC01 réutilise la même clé : aucune migration, aucune perte.
