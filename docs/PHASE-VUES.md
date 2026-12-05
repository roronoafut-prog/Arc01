# Écrans ARC01 : Activités, Arcs, Lieux, Parcours, Archétypes, Profil (05/12/2026)

Point de restauration : tag `arc01-before-views`.

## Ajouté (src/js/17-arc01-views.js, styles dans arc01-ds.css)
- **Activités** : situation (8 choix, multiples), 23 catégories (registre `CATS` configurable : domaine, image, famille de lieux, modèles de quêtes), activité personnalisée (nom + catégorie la plus proche), archivage / réactivation (jamais de suppression), quêtes suggérées à accepter ou refuser.
  Quête acceptée → événement « Growth » du calendrier existant (XP selon la durée, plafond et anti-doublon existants). Sport / voyage : pas d'événement à XP (règle existante : le sport rapporte via les Quêtes).
- **Today** : 5 raccourcis (Quêtes, Arcs, Lieux, Parcours, Profil) + « Mes activités » ou carte d'état vide.
- **Arcs** : Winter Arc en cours + un Arc par domaine actif du joueur (physical → Physical Arc, intellect → Knowledge Arc, career → Career Arc, creativity → Creative Arc, health → Health Arc, spiritual → Mindful Arc). Détail : bannière + personnage, niveau du domaine, quêtes du domaine, activités liées.
- **Lieux** : un parcours de 4 lieux par activité selon sa famille (business, études, sport, créatif, artisanat, calme). Paliers = paliers de rang EXISTANTS (Niv. 1 / 5 / 10 / 18) : terminé / en cours (%) / verrouillé (« Débloqué au Niv. X »). Image de la catégorie, sinon fond neutre ARC01.
- **Parcours (Quest Journey)** : 5 chapitres = les 5 rangs existants, progression réelle, quêtes en cours (missions du jour + quêtes d'activité acceptées), récompense finale = Rang S.
- **Archétypes** : 4 cartes à l'apparence du joueur ; seule la Voie choisie est marquée (changer de Voie n'existe pas dans les règles actuelles : non ajouté).
- **Profil** : fiche RPG (portrait, avatar, pseudonyme modifiable, archétype, rang, niveau, XP, actions), radar des domaines + barres, historique des Arcs.

## Données
Nouveau, sous `state.arc01` uniquement : `situation[]`, `activities[]` ({id, category, custom, name?, status, createdAt}), `accepted{}`, `dismissed{}`. Événements créés : champ `arc01Activity` en plus. Aucune donnée existante modifiée.

## Tests
smoke · backup · avatar · character · personas (entrepreneur / étudiante / créatrice / sportif : activités, quête acceptée = 1 événement même en double-clic, XP inchangée tant que non validée, archivage non destructif, image Parfums absente si pas d'activité parfumerie, aucun contenu d'exemple). Tous OK.

## Limites
- Pas d'import d'image perso pour une activité (prévu, nécessite IndexedDB comme le Vision Board).
- Images manquantes pour mode, artisanat, restauration, architecture, nutrition → fond neutre (voir ASSETS-MANQUANTS.md).
- Pas de serveur : pas de synchro entre appareils (export / import disponible).
