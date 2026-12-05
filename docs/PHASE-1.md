# Phase 1 — Rebranding ARC01 + design system (05/12/2026)

## Fait
- Identité : nom ARC01 (titre de page, barre du haut, landing, carte d'accueil, À propos, Game Over, pied de page), slogan « Build Your Next Arc. », phrase concept « Transform your life into an RPG. » (EN/FR/NL, en rotation comme avant).
- Logo typographique `A R C 0 1` (Cormorant Garamond 600, interlettrage 0,5 em). **Étoile supprimée.**
- Favicon : monogramme A01 tracé (SVG, `src/assets-favicon.svg`), `theme-color` #060A12, titre iOS « ARC01 ».
- Design system `src/styles/arc01-ds.css` : palette officielle en tokens (`--a-deep` #060A12, `--a-night` #0C1525, `--a-graphite` #182840, `--a-steel` #7896C7, `--a-silver` #B8C6DB, `--a-white` #F0F2F7, + succès / erreur / or), rayons, espacements, ombres, boutons, cartes, barres, navigation, focus visible.
- base.css : 258 couleurs réalignées sur la palette, image de château supprimée (−45 Ko).
- Fond : noir profond + une lueur graphite discrète. Neige désactivée (la boucle d'animation ne démarre plus) — réservée au futur événement Winter Arc.
- Typo : serif pour titres et marque, Inter pour UI, données, boutons, en-têtes de section.
- **Nouveau : Paramètres → Sauvegarde** : export JSON des données + import avec validation, confirmation et copie automatique de l'état précédent (3 dernières gardées).

## Fichiers modifiés
`src/index.template.html`, `src/js/11-app.js` (7 remplacements ciblés), `src/styles/base.css` (couleurs) ; ajoutés : `src/styles/arc01-ds.css`, `src/js/01b-arc01-brand.js`, `src/js/14-arc01-backup.js`.
13 des 14 blocs JS d'origine sont repris à l'identique ; seul `11-app.js` change.

## Données
Aucune migration. Clé `winterArc.v3` conservée : un joueur existant retrouve tout.

## Tests exécutés (Chrome headless, 390×844)
- `tests/smoke.py` : landing vierge, 5 onglets, 10 étapes d'onboarding, sauvegarde existante intacte → OK, 0 erreur JS.
- `tests/backup_test.py` : export conforme, import restaure l'état, copie de sécurité créée, fichier invalide refusé sans toucher aux données → OK.
- Non testé : Safari iOS réel, Android, Firefox, desktop large (à faire sur ton iPhone).

## Limites restantes (phases suivantes)
- Personnages et guides « viking » encore affichés (onboarding, Progression, guide) → Phase 4 (avatars).
- Textes « Winter Arc » dans l'onboarding (contrat, How it works) : ils décrivent l'Arc en cours, conservés jusqu'au système d'Arcs (Phase 4/6).
- Navigation encore Aujourd'hui / Calendrier / Journal / Progression / Paramètres → Today / Quests / Arcs / Progress / Profile en Phase 2 quand les écrans Quests et Arcs existeront.
- Polices encore chargées depuis Google, zoom bloqué (`maximum-scale=1`) → Phase 8.

## Restauration
`git checkout winter-arc-stable-before-arc01` ou rollback Netlify (voir RESTORE.md).
