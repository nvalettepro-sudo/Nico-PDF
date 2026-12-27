# Checklist de tests manuels — Version 1.6.0 (iPhone et iPad)

À dérouler sur **ton iPhone** et **ton iPad (10e génération)**, dans **Safari**, à l'adresse
<https://nvalettepro-sudo.github.io/Nico-PDF/>. Mettre un PDF de test dans l'app **Fichiers**
(par exemple `tests/fixtures/signets.pdf`, ou un de tes PDF).

## 1. Installation sur l'écran d'accueil

- [ ] Safari → **Partager** → **Sur l'écran d'accueil** → **Ajouter** : l'icône orange « PDF » apparaît.
- [ ] Ouvrir Nico PDF depuis l'icône : plein écran, sans la barre d'adresse de Safari.
- [ ] Rien n'est caché par l'encoche / la Dynamic Island ni par la barre d'accueil en bas.
- [ ] Mode avion activé, rouvrir Nico PDF : l'application se lance et ouvre un PDF depuis Fichiers (**hors connexion**).

## 2. iPhone — interface

- [ ] Barre du haut : ouvrir, annuler, rétablir, numéro de page, **⋯**. Barre du bas : **Pages · Chercher · Outils · Enregistrer**.
- [ ] Bouton ouvrir → l'app **Fichiers** s'ouvre (iCloud, Sur l'iPhone…) → le PDF s'affiche, à la largeur de l'écran.
- [ ] Un message **« Fichier reçu : nom (taille). Ouverture… »** s'affiche dès que le fichier est choisi, puis le PDF apparaît.
- [ ] Même chemin depuis le bouton **Choisir un PDF…** de l'écran d'accueil, depuis l'icône dossier et depuis **⋯ → Ouvrir un PDF**.
- [ ] Ouvrir **deux fois de suite le même PDF** : il s'ouvre à chaque fois.
- [ ] Ouvrir le sélecteur puis **annuler** : rien ne se passe, aucune erreur ; une nouvelle ouverture fonctionne.
- [ ] **Si le sélecteur se referme sans message** : noter l'heure et me le signaler (capture d'écran de la vidéo).
- [ ] **Pages** : feuille avec Miniatures / Signets / Modifs ; tirer la poignée vers le haut = plein écran, vers le bas = fermer.
- [ ] Toucher une miniature ou un signet : la page s'affiche et la feuille se ferme.
- [ ] **Outils** : choisir Surligner, Retouche, Capture, Organiser ; Zoom largeur / page entière.
- [ ] **⋯** : Ouvrir, Enregistrer sous, Version définitive, modes d'affichage, thème, inversion, À propos.
- [ ] **Chercher** : barre en haut, le clavier n'agrandit pas la page (pas de zoom automatique de Safari).
- [ ] Un toucher sur la page masque les barres (lecture plein écran) ; un autre toucher les fait revenir.

## 3. Gestes (iPhone et iPad)

- [ ] **Pincer** : la page s'agrandit en suivant les doigts, puis redevient nette ; l'interface, elle, ne zoome pas.
- [ ] **Double toucher** : agrandit à l'endroit touché ; un second double toucher revient à la largeur.
- [ ] **⋯ → Page simple**, puis **balayer** à gauche / à droite : page suivante / précédente.
- [ ] Balayer depuis le bord gauche de l'écran fait toujours « retour » dans Safari (geste réservé, normal).
- [ ] **Appui long** sur un mot : sélection d'iOS (loupe, poignées) ; après la sélection, la mini-barre de surlignage apparaît.

## 4. Retouche et surlignage au doigt (iPhone)

- [ ] **Outils → Retouche** : la feuille de retouche apparaît en bas ; toucher un mot → le formulaire s'ouvre.
- [ ] Le clavier s'ouvre : la feuille remonte **au-dessus du clavier**, le champ reste visible.
- [ ] **Appliquer** : la correction est faite ; tirer la poignée vers le bas réduit la feuille.
- [ ] **Outils → Surligner** : la palette s'ouvre avec une poignée grise et un bouton **✕** en haut à droite ; appui long sur un mot = surligné.
- [ ] Bouton **✕** : retour à la lecture, la palette se ferme.
- [ ] Fermer l'application puis ouvrir un autre PDF : la palette de surlignage **ne s'ouvre pas** toute seule ; un toucher sur la page masque / affiche les barres.
- [ ] Menu **⋯ → Affichage** : « Double page » n'est pas proposé sur iPhone.
- [ ] À la **première** ouverture d'un document, une astuce s'affiche quelques secondes (pas aux ouvertures suivantes).

## 5. Enregistrer (iPhone et iPad)

- [ ] **Enregistrer** : la feuille **Partager** d'iOS s'ouvre avec le PDF → **Enregistrer dans Fichiers** → le fichier y est.
- [ ] Message : le fichier d'origine n'est pas remplacé (normal sur iOS).
- [ ] **⋯ → Version définitive** sur un document retouché : si une fenêtre « Fichier prêt » apparaît, toucher
      **Enregistrer / Partager** (Safari demande un nouveau toucher après un long calcul).

## 6. iPad

- [ ] Portrait et paysage : barre du haut allégée, tout est visible (pas de bouton coupé), panneau des miniatures à gauche.
- [ ] **⋯** : fenêtre centrée en bas avec Fichier, Zoom, Affichage, Apparence, Aide.
- [ ] Écran partagé avec une autre app (Split View), Nico PDF en petite fenêtre : l'interface passe en mode iPhone.
- [ ] Apple Pencil : toucher, sélectionner du texte, choisir des boutons fonctionnent comme le doigt.
- [ ] Clavier externe (si disponible) : ⌘O, ⌘F, ⌘Z fonctionnent.

## 6 bis. Surlignage : poignées et liste (version 1.8)

- [ ] Surligner un mot (appui long), puis tirer une poignée : la page **ne clignote pas en blanc** au relâchement.
- [ ] Réduire un surlignage à **une seule lettre**, puis le rallonger : les deux poignées restent faciles à attraper (début à gauche du trait, fin à droite).
- [ ] Toucher à côté d'un surlignage d'une seule lettre : ses poignées réapparaissent.
- [ ] Sélectionner du texte (appui long) : la mini-barre de couleurs s'affiche **sans être cachée** par le menu iOS (Copier, Chercher, Traduire), tient dans l'écran et ses boutons se touchent facilement.
- [ ] **Ouvrir un autre PDF (1.12.1)** : après un surlignage non enregistré, toucher le dossier : le sélecteur de fichiers s'ouvre aussitôt ; choisir un PDF : la fenêtre « Ouvrir quand même » s'affiche, puis le nouveau PDF s'ouvre.
- [ ] **Paragraphe (1.12)** : surligner un mot, toucher le surlignage, toucher **¶** : tout le paragraphe est surligné (un titre ou une puce reste seul). Toucher **¶** de nouveau : retour au mot. Puis appui prolongé (environ 1,2 s) sur un mot d'un autre paragraphe : tout le paragraphe se surligne, avec la couleur mémorisée.
- [ ] **Paragraphe : cas limites** : sur un document à deux colonnes, le paragraphe reste dans sa colonne ; une liste à puces donne un paragraphe par puce ; un saut de page n'est jamais franchi. Si le paragraphe est trop court ou trop long, régler avec les poignées ou ◀ ▶.
- [ ] **Poignées sans barre (1.11)** : toucher un surlignage (la barre s'affiche), puis tirer une poignée : la barre disparaît pendant et après le geste. Toucher le texte surligné : la barre revient.
- [ ] **Aucun saut (1.10.2)** : placer un mot au milieu de l'écran, le surligner, puis toucher le surlignage : la barre d'actions s'affiche et le texte ne bouge pas d'un pixel. Toucher ailleurs ferme la barre sans masquer les barres de l'application. Toucher la page (sans surlignage) masque / affiche les barres sans déplacer le texte.
- [ ] **Page stable (1.10.1)** : faire plusieurs surlignages (appui long, poignées jusqu'aux bords de l'écran) : la page ne glisse jamais sur le côté, aucune bande noire. Après un pincement pour zoomer, le glissement latéral fonctionne de nouveau.
- [ ] **Surligner (version 1.10)** : appui long sur un mot → surligné aussitôt en jaune, **aucune palette** ; tirer une poignée : la sélection reste sur sa ligne tant que le doigt n'en sort pas nettement.
- [ ] Toucher le surlignage → barre d'actions ; choisir le vert → tout le surlignage devient vert. Quitter puis rouvrir l'app : un nouvel appui long surligne **en vert**, sans rien demander.
- [ ] ◀ ▶ (Début / Fin) : le surlignage bouge d'une lettre à chaque toucher. **Copier** : le texte est dans le presse-papiers.
- [ ] Barre d'actions ouverte, **faire défiler la page** : la barre s'efface pendant le défilement (aucun tremblement) et réapparaît à sa place quand la page s'arrête.
- [ ] **Pas de recouvrement** : surligner un mot, puis en surligner un autre juste avant et tirer sa poignée de fin vers le premier : elle s'arrête devant lui. Essayer ▶ au bord : message « Un autre surlignage commence ici ». Re-sélectionner un texte déjà surligné : « Ce texte est déjà surligné ».
- [ ] **Anciens surlignages superposés** (créés avant la 1.13) : leurs poignées bougent ; le bouton ¶ les étend sans les raccourcir ; ils s'arrêtent seulement devant le texte d'un autre surlignage.
- [ ] Toucher un surlignage puis le **crayon (Modifier le texte)** : la retouche s'ouvre avec le texte surligné, sa police et ses couleurs ; corriger puis **Appliquer** : le texte change, le surlignage reste.
- [ ] **Outils → Surligner une zone** : tracer un rectangle sur un plan ou un scan ; la barre d'actions s'affiche ensuite.
- [ ] **Appui long sur du texte déjà surligné** : aucune nouvelle portion n'est surlignée ; tout le surlignage est sélectionné (poignées) et une barre propose couleur, commentaire, suppression, sans cacher le texte.
- [ ] Toucher un surlignage : même barre. Changer la couleur : tout le surlignage change. Toucher ailleurs : la barre disparaît.
- [ ] **Outils → Mes surlignages** : la palette « Modifs » s'ouvre ; toucher une ligne ferme la liste et affiche le surlignage avec ses poignées.

## 7. Mémoire

- [ ] Ouvrir un gros PDF (plan, 50 pages ou plus) et le parcourir rapidement : pas de rechargement brutal de la page.
- [ ] Si Safari recharge la page (« Un problème est survenu… ») : noter le fichier (taille, nombre de pages) et me le signaler.

## 8. Mises à jour (à partir de la version 1.6.5)

- [ ] **ⓘ** : le titre indique la version installée ; la section **Mise à jour** propose « Forcer la mise à jour vers ma dernière version ».
- [ ] « Forcer la mise à jour » : après confirmation, l'application se recharge et la pastille du menu **⋯** affiche la dernière version publiée.
- [ ] Après la publication d'une nouvelle version : fermer puis rouvrir l'application. Sans document ouvert, elle se recharge toute seule
      (message « Nouvelle version installée »). Avec un document ouvert, une fenêtre propose « Plus tard » ou « Recharger maintenant ».
- [ ] Mode avion : l'application s'ouvre et affiche un PDF choisi dans Fichiers.
- [ ] Une application installée AVANT la 1.6.5 doit être supprimée puis réinstallée depuis Safari une seule fois (voir le README).
