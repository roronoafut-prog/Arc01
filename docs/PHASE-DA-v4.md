# DA v4 + choix du personnage (05/12/2026, cahiers v2 « DA » et v3 « personnage »)

Point de restauration : tag `arc01-before-da-v4`.

## Fait
- Palette officielle v2 (15 couleurs) en variables CSS ; or champagne réservé à la prochaine récompense.
- Logo : étoile boussole 8 branches argentée + `A R C 0 1` (barre du haut, intro, favicon, étoile centrale de la nav, sidebar desktop).
- Today v4 : héros avec le personnage de l'utilisateur, salutation selon l'heure + prénom réel (neutre si vide), carte joueur, raccourcis vers modules existants, missions avec icône de domaine / progression / XP / état, À confirmer, prochaine récompense (coffre), Arc actif, stats, guide.
- Navigation : 5 onglets, Journal au centre sous l'étoile ; desktop ≥ 1024 px : sidebar + grille 2 colonnes.
- Intro : étoile animée, ARC01, « Chaque transformation commence par une décision. », bouton « Commencer mon Arc », lien « Déjà un Arc ? Restaurer ma sauvegarde » (import réel), illustrations H/F en fond.
- Choix du personnage : 2 cartes de même taille (Femme / Homme), aucune présélection, bordure bleu acier + coche, Continuer désactivé tant que rien n'est choisi.
- Archétypes : illustrations correspondant à l'apparence choisie (jamais mélangées).
- Résolveur d'illustrations `window.ARC01Art.get({gender, path, context, rank})` + registre `ARC01_ASSETS` (convention `assets/arc01/characters/<g>/<path>/<format>.webp`), étapes visuelles calées sur les rangs existants (E/D foundation, C evolution, B mastery, S ascension) sans nouveau seuil.
- Paramètres → Personnalisation du personnage : apparence H/F avec aperçu ; avatar ; sans aucun effet sur XP, niveau, rang, quêtes.

## Données
Aucun nouveau champ : `characterAppearance` = `character.appearance`, `characterArchetype` = `character.path`, `selectedAvatar` = `arc01.avatar`, `onboardingCompleted` = `onboarding.complete`.

## Tests (Chrome headless)
smoke · backup · avatar · character (intro, choix H/F sans présélection, archétypes, 5 profils Adam/Sofia/Yasmine/Thomas/sans prénom, changement d'apparence sans perte, desktop) → OK. Captures dans `docs/captures/`.

## Limites
- Pas de serveur : pas de vrais comptes, connexion ni synchro entre appareils ; « Se connecter » = restauration d'une sauvegarde.
- Personnages masculins, lieux et coffre extraits des maquettes (basse résolution) ; féminins HD fournis. Voir `docs/ASSETS-MANQUANTS.md`.
- Certaines images de lieux contiennent des marques (Apple, Emirates, AMARA) : elles ne s'affichent nulle part tant que le système d'activités ne les rattache pas à une activité choisie par l'utilisateur.
- Fichier unique : 2,2 Mo (images embarquées).
