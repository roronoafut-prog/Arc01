# Audit Winter Arc — état au 05/12/2026 (Phase 0)

Source auditée : `index.html` du zip `Winter_arc.zip` (940 662 octets, sha256 `03a0e9e6…`), découpé sans perte dans `src/` (reconstruction vérifiée octet pour octet).

## 1. Stack réelle
| Élément | Constat |
|---|---|
| Type | Application web mono-fichier (HTML + CSS + JS vanilla), ES5, aucun framework, aucune dépendance npm |
| Backend / BDD | **Aucun.** Pas d'authentification, pas de comptes, pas d'API, pas de Supabase |
| Stockage | `localStorage` clé `winterArc.v3` (tout l'état) + IndexedDB `winterArcMedia` (images Vision Board) |
| Hébergement | Netlify, site statique `boisterous-medovik-ac8a6f`, déploiement manuel (drop) du 11/10/2026 |
| Externe | Google Fonts (Cormorant Garamond, Inter) uniquement. Aucun `fetch`, aucune clé API, aucun secret |
| Variables d'env. | Aucune |
| Taille | 940 Ko dont ~383 Ko d'images base64 (8 personnages, 4 guides) et 155 Ko de CSS |

Conséquence majeure pour le cahier des charges : les sections auth, RLS, amis, admin, analytics serveur, notifications push, validation XP côté serveur **n'ont pas de base existante**. Elles exigent un backend (voir §6).

## 2. Inventaire fonctionnel (à préserver)
**Onboarding (22 étapes, 6 chapitres)** — Landing, Langue (EN/FR/NL), How it works, Contrat (signature, dates), Foi (cadre islamique optionnel), Apparence (F/H), Voie (Hunter, Strategist, Ascendant, Rebel), Guide (Sage, Strict, Froid, Bienveillant) + briefing + intro, Intro objectifs, Domaines (6), Constructeur d'objectifs (intentions par domaine, fréquence, durée, quantité, prières, échéances, objectifs perso), Lien avec le guide, Habitudes, Résumé, Intro emploi du temps, Time-blocking, Planification par objectif, Calendrier d'Arc, Final.

**Jeu (5 onglets)** — Aujourd'hui · Calendrier · Journal · Progression · Paramètres.
- Aujourd'hui : carte joueur (rang, jour d'Arc, niveau/XP, cristaux d'intégrité), guide, actions à confirmer, check-in (fait / manqué + raison), overlay d'action.
- Calendrier : vues Jour/Semaine/Mois, occurrences planifiées, événements perso (catégories, stat liée, compte à rebours « événement important »), report/skip/édition/suppression, XP « Growth » plafonnée.
- Journal : Réflexion (humeur, champs, « Ton Arc en pixels », entrées passées), Santé (sommeil, eau, énergie, repas, soins/RDV), Marchés (profil trader/apprenant, journal de trades, apprentissages), Vision Board (images IndexedDB, légendes, ordre).
- Progression : héros de rang, niveau, XP total, prochain rang, stats par domaine, détail stat.
- Paramètres : profil (lecture seule), Arc (lecture seule), langue, réduction des animations, profil Marchés, À propos ; « Nouvel Arc » désactivé (à venir).

**Moteur de jeu** — XP 25/action, courbe niveaux `xpBase 100 + 25/niveau`, rangs E→S par niveau (1/5/10/18/28), stats +1/action, Lien guide 0–100, intégrité 4 cristaux, négligence (3 manques volontaires / 7 jours), 4 strikes → Game Over, XP Growth plafonnée (25), anti-doublon par occurrence (`rewardClaimed`).

**Données (`winterArc.v3`)** — onboarding, faith, contract, character, draft, guide, progress, game, checkins, neglect, guideRelationships, journal, health, markets, visionBoard, prefs, calEvents, arcAreas, goals, habits, schedules, arc, stats, quests, questProgress, rewards, coinTransactions, weeklyReviews, history, pastArcs.

## 3. Écart avec le cahier ARC01
| Demandé | Existe ? |
|---|---|
| Today / Player card / Quests du jour / Arc actif | Oui (à refondre) |
| Quêtes libres, types (Main/Side/Boss…), sous-tâches, Kanban | Partiel : objectifs + occurrences planifiées, pas de sous-tâches ni types |
| XP / niveaux / rangs | Oui (rangs E→S, pas les noms Initiate→Legend) |
| Streaks, achievements, raretés | Non |
| Stats personnages + radar | Stats par domaine oui, radar non |
| Skill tree | Non |
| Arcs multiples / modèles / timeline / bilan | Non : **un seul Arc** dont la fin est codée au 31/12 de l'année (`endDateFor`) |
| Journal / check-in | Oui (riche) |
| Calendrier | Oui |
| Focus mode | Non |
| Guides | Oui = 4 guides-personnages (pas des articles). Contenu à conserver |
| Weekly/Monthly review | Clé `weeklyReviews` prévue, pas d'écran |
| Recovery mode | Non (seulement raisons de manque) |
| Events / Winter Arc comme événement | Non |
| Social, admin, analytics, notifications | Non (nécessitent un backend) |
| Avatars modernes / photo perso | Non (8 illustrations « viking » + silhouettes) |

## 4. Problèmes identifiés
**Bugs / risques**
1. Le zip fourni contient le bloc **données démo** : sur un navigateur vierge, le site saute l'onboarding et affiche « Ali (démo) ». Si c'est ce fichier qui est en ligne, chaque nouveau visiteur est concerné. → Le build `--prod` le retire.
2. **Aucun export des données** : un joueur qui vide Safari ou change d'iPhone perd tout. → Corrigé en Phase 1 (export/import).
3. Fin d'Arc figée au 31 décembre : bloquant pour ARC01 (Arcs libres).
4. L'animation de neige tourne en continu (requestAnimationFrame) même si on la masque.

**Sécurité** (surface faible : pas de serveur)
- Rendu par chaînes HTML : 842 appels à `esc()`, 4 `innerHTML`. `esc()` n'échappe pas l'apostrophe ; sans conséquence tant que les attributs utilisent des guillemets doubles (vérifié sur les gabarits principaux).
- L'XP est calculée côté client : un utilisateur peut éditer son `localStorage`. Acceptable en solo ; inacceptable dès qu'il y a classements ou amis.
- Google Fonts chargé depuis Google : transmission de l'IP (point RGPD connu). → Auto-héberger les polices (Phase 8).

**Performance**
- 940 Ko en un seul fichier, ~383 Ko d'images base64 parsées au démarrage même si non affichées. → Sortir les images en fichiers WebP + lazy loading (Phase 8, nécessite de déployer un dossier au lieu d'un fichier).
- 155 Ko de CSS dont beaucoup de règles superposées au fil des phases.

**Accessibilité / mobile**
- `maximum-scale=1` dans le viewport : bloque le zoom (contraire à WCAG 1.4.4). → Phase 8.
- Couleurs d'accent parfois seules porteuses d'information (bande colorée des actions).
- Pas de favicon, pas de manifeste PWA, pas de `theme-color`.

## 5. Tests de référence (exécutés)
`tests/smoke.py` sur la version de référence, build prod, Chrome headless 390×844 :
landing vierge OK · 5 onglets sans erreur JS · sauvegarde existante intacte après chargement (XP, check-ins, santé, contrat) · 10 étapes d'onboarding OK. **0 erreur.**

## 6. Décisions qui te reviennent
1. **Backend** : comptes, amis, admin, events gérés à distance, XP validée serveur exigent une base + auth. Option sans coût : Supabase (offre gratuite) ou Cloudflare D1 + Workers (tu as déjà Cloudflare). C'est un changement d'architecture : je ne le lance pas sans ton accord.
2. **Avatars** : tes 6 nouveaux personnages (Urban, Elegance, Ascendant, Athletic, Career, Explorer) remplacent-ils les 4 Voies × 2 apparences actuelles, ou deviennent-ils une galerie séparée des Voies ?
3. **Images des Arcs** : certaines ressemblent à des photos de banques d'images (ex. la ville avec la mention « jupiteram »). Confirme que tu as le droit de les utiliser avant que je les intègre.
