# Intégration des banques d'images v4 (05/12/2026)

Restauration : tag `arc01-before-assets-v3` (ou Render → Rollback, Netlify inchangé).

## Assets extraits (184 fichiers WebP, `assets/arc01/`)
Planches découpées tuile par tuile, sans textes ni bordures. Aucune planche utilisée en fond.
- Personnages (planche « character sheet ») : 8 personnages × phases Foundation / Evolution / Mastery / Ascension ; masculins : portrait, avatar, sélection, bannière en plus. Féminins : portrait / avatar / sélection / bannière HD fournis précédemment conservés.
- Activités : 20 (5 en ~500 px : mode, artisanat, restauration, architecture, nutrition ; 15 en 296×186).
- Environnements : 36 (bureaux, trading, code, hôpital, droit, bibliothèque, université, studios, ateliers, cuisine, chantier, salle de sport, ring, spa, aéroport, labo de parfum…).
- Lieux de carrière : 4 parcours × 4 paliers (entrepreneur, étudiant, sportif, créatif) + 6 lieux transversaux.
- Quêtes : 8 bannières de catégorie + 6 illustrations ; progression : 12 ; récompenses : 6 (coffre, cristal, trophée, couronne…) ; rangs : 2 ; fonds : 12 ; états vides : 6.
Toutes sont basse résolution (extraites de planches) — voir `docs/ASSETS-MANQUANTS.md` pour les cibles HD.

## Intégré
- Registre + index de métadonnées (`window.ARC01_ASSETS`, `window.ARC01_ASSET_INDEX` : type, apparence, archétype, phase, activité, catégorie de quête, format). Images servies en fichiers à côté d'index.html (chargées à la demande) ; HTML passé de 2,3 Mo à 1,1 Mo.
- Les 24 catégories d'activité ont une image pertinente (parfumerie = labo de parfum sans marque).
- Lieux : 6 parcours (business, études, sport, créatif, artisanat, restauration, architecture, calme) avec une image par palier ; paliers sur les rangs existants.
- Évolution visuelle : la figure du personnage (Progression, passage de rang, intro) suit le rang réel : E/D Foundation, C Evolution, B Mastery, S Ascension. Chapitres du Parcours illustrés par la phase correspondante.
- Fiche de quête (check-in) : bannière selon le domaine ; pour une joueuse, jamais d'illustration masculine (repli sur environnement neutre ou illustration féminine).
- Passage de niveau : illustration halo H/F (déclenché uniquement par un vrai changement, logique existante inchangée).
- États vides illustrés (activités, missions).

## Tests
smoke · backup · avatar · character · personas (8 profils : entrepreneur, étudiante, créatrice, sportif, artisan, restauratrice, architecte avec activité perso, entrepreneuse mode ; contrôle des images cassées sur chaque écran) → OK.

## Limites
- Netlify : la version « fichier unique » n'embarque plus les nouvelles images. Déployer le dossier `public/` (index.html + assets) ou utiliser Render.
- Pas de variantes physiques (carnations, coiffures) : les planches de variantes sont trop petites (~70 px) pour être exploitables proprement.
- Boutique, badges et cosmétiques : modules inexistants dans l'app → non créés (le cahier interdit une nouvelle économie sans validation).
