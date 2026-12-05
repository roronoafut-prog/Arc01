# Phase 1.1 + début Phase 2 — DA « Nuit cosmique » fidèle aux maquettes, Today refondu, avatars et Arcs (05/12/2026)

## Fait
- DA v3 (`arc01-ds.css` réécrit) d'après les maquettes : fond dunes, horizon planétaire, cartes de verre bleu nuit à arêtes lumineuses, titres et chiffres en Cormorant, icônes bleues lumineuses, nav arrondie à reflet. Palette officielle conservée, + une teinte de lumière `--a-glow` #8DA8F0.
- Logo `A R C 0 1` toujours **sans étoile** (interdiction explicite du cahier des charges §5 et §41, qui prime sur l'étoile des maquettes).
- **Today refondu** (`15-arc01-ui.js → dashboard`) : avatar rond lumineux + niveau, salutation selon l'heure + pseudo + date, carte XP, 4 raccourcis (Quêtes, Stats, Journal, Profil), « À confirmer » (3 visibles + repli), Missions du jour avec cases et XP, guide, Arc actif (Winter Arc avec sa couverture), Prochaine récompense (prochain rang), Tes stats (niveau, XP total, série de jours, semaine).
  Toutes les valeurs viennent du vrai état. Taper une mission ouvre le check-in existant (même logique XP, même anti-doublon).
  Pas de Guild / Shop / Challenges / cloche : ils n'existent pas encore et le cahier interdit les boutons factices.
- **6 avatars ARC01 en supplément** (Urban, Elegance, Ascendant, Athletic, Career, Explorer) : Paramètres → Avatar. Le personnage de Voie reste le choix par défaut. Stocké dans `state.arc01.avatar`, rien d'autre ne change.
- **6 couvertures d'Arcs** intégrées (WebP) : Winter Arc utilisée pour l'Arc actif, les 5 autres prêtes pour l'écran Arcs.
- `window.ARC01App` : accès contrôlé (état, persist, render) pour les modules ARC01.

## Tests exécutés (Chrome headless 390×844)
smoke (landing, 5 onglets, onboarding, sauvegarde intacte) · backup (export/import/rejet) · avatar (choix, affichage, persistance après rechargement, retour au perso de Voie, check-in depuis Today) → tous OK, 0 erreur JS.

## Limites
- Les polices ne se chargent pas dans l'environnement de test : rendu réel à vérifier sur iPhone.
- Poids : 1,27 Mo (images embarquées). Sortie en fichiers séparés prévue Phase 8.

## v3.1 — correctif cohérence (retour iPhone d'Ali)
Problème : la nouvelle DA n'était appliquée correctement que sur Today ; Journal, Calendrier, Progression et onboarding gardaient des cartes sans marge interne, des onglets en serif majuscule espacé, et Cormorant affichait « 0 1 » en chiffres elzéviriens (petits, décalés).
Corrigé : Inter partout dans l'interface, serif réservé aux titres/chiffres/marque/guide ; chiffres alignés (`lnum`) ; marge interne de toutes les sections-cartes ; contrôles segmentés refaits ; boutons sans majuscules espacées ; illustrations héritées teintées dans la palette froide.
Vérification : script `tools/audit_cards.py` (cartes sans padding + inventaire des polices par écran) sur les 8 vues, puis captures.
