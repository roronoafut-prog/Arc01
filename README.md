# ARC01 — Build Your Next Arc.
Évolution de Winter Arc. Application web mono-fichier, sans backend (localStorage).

- `src/` : sources (template HTML, CSS, modules JS). `app/index.html` : fichier Winter Arc d'origine, intact.
- `python3 tools/build.py` → `dist/preview.html` (avec données démo, pour l'aperçu)
- `python3 tools/build.py --prod` → `dist/index.html` (à déployer sur Netlify)
- `python3 tests/smoke.py dist/index.html /tmp/shots` → test de fumée headless
- `docs/AUDIT.md`, `docs/RESTORE.md`, `docs/PHASE-*.md`, `docs/CAHIER-DES-CHARGES-ARC01.txt`

Branches : `main` = Winter Arc de référence (tag `winter-arc-stable-before-arc01`), `arc01` = développement.
