// Version, liste des fonctions et historique des versions de Nico PDF.
// Affichés dans la fenêtre « À propos » (bouton ⓘ en haut à droite).
//
// RÈGLES DE MISE À JOUR (à appliquer à chaque modification) :
// 1. Augmenter le numéro dans package.json (« version ») :
//    - correctif ou retouche d'apparence      : 1.1.0 -> 1.1.1
//    - fonction ajoutée, modifiée ou retirée  : 1.1.0 -> 1.2.0
//    - nouvelle version du cahier des charges : 1.x  -> 2.0.0
// 2. Ajouter en tête de HISTORIQUE la nouvelle version et ses modifications majeures.
//    Garder seulement les 4 dernières versions.
// 3. Mettre à jour FONCTIONS à chaque ajout, modification ou suppression de fonction.
// Le script scripts/verifier-version.mjs bloque le build si ces règles ne sont pas respectées.
import paquet from '../package.json';

/** Numéro de version (lu dans package.json, source unique). */
export const VERSION = paquet.version;

/** Fonctions disponibles, regroupées par thème. */
export const FONCTIONS = [
  {
    theme: 'Lecture',
    elements: [
      'Ouvrir un PDF : bouton, glisser-déposer ou Ctrl+O',
      'Affichage net sur écran haute densité, pages dessinées à la demande',
      'Miniatures des pages et signets en arborescence',
      'Zoom : boutons, Ctrl+molette, ajuster à la largeur ou à la page',
      'Barre d\'outils qui s\'adapte à la largeur de la fenêtre : recherche et ⓘ toujours visibles, boutons secondaires dans le menu « ⋯ »',
      'Rotation de l\'affichage (sans modifier le fichier)',
      'Modes défilement continu, page simple et double page',
      'Recherche de texte (Ctrl+F), insensible à la casse et aux accents',
      'Thème sombre et inversion des couleurs des pages',
      'Sélection et copie du texte (Ctrl+C)',
      'Capture d\'une zone de page en image dans le presse-papiers',
      'PDF protégés par mot de passe : lecture seule',
    ],
  },
  {
    theme: 'Pages',
    elements: [
      'Réordonner les pages par glisser-déposer',
      'Supprimer et pivoter des pages (une ou plusieurs)',
      'Insérer les pages d\'un autre PDF',
      'Extraire des pages dans un nouveau PDF',
      'Remplacer des pages par celles d\'un autre PDF',
    ],
  },
  {
    theme: 'Surlignage et commentaires',
    elements: [
      'Surligner, souligner ou barrer du texte sélectionné (6 couleurs) ; un texte ne peut appartenir qu\'à un seul surlignage (pas de recouvrement : les poignées et les flèches s\'arrêtent devant le voisin)',
      'Ordinateur : mini-barre au-dessus du texte sélectionné (mode Texte) : couleurs, souligner, barrer, commenter, copier',
      'iPhone / iPad : appui long sur un mot = surligné aussitôt, avec la couleur mémorisée et sans palette ; poignées pour ajuster',
      'Surlignage continu : chaque sélection est surlignée aussitôt (case de la mini-barre ou outil Surligner ; Échap pour arrêter)',
      'Alt + sélection (mode Texte) : surlignage immédiat',
      'iPhone / iPad : toucher un surlignage affiche une seule barre : couleurs, commenter, copier, supprimer, et ◀ ▶ pour déplacer le début ou la fin d\'une lettre ; la couleur choisie devient celle des prochains surlignages (conservée) ; la barre se retire dès qu\'on tire une poignée, et un toucher sur le texte la rouvre',
      'iPhone / iPad : surligner un paragraphe entier : bouton ¶ de la barre d\'actions d\'un surlignage (un second appui revient en arrière), ou appui prolongé (environ 1,2 s) sur le texte ; le paragraphe est deviné d\'après l\'interligne, la taille du texte, les puces, les retraits et les colonnes, et ne traverse jamais deux pages',
      'iPhone / iPad : les poignées visent au-dessus du doigt et restent sur leur ligne tant que le doigt n\'en sort pas nettement',
      'Poignées pour ajuster le début et la fin d\'un surlignage, ou les coins d\'une zone (zones de toucher de 44 px sur iPhone / iPad, même pour un seul caractère) ; l\'ajustement ne fait plus clignoter la page',
      'Surligner une zone rectangulaire (plans, scans sans texte)',
      'Commenter un surlignage ; bulle du commentaire au survol',
      'Changer la couleur ou supprimer un élément',
      'Annotations PDF standard, visibles dans Acrobat, Edge, Chrome…',
    ],
  },
  {
    theme: 'Palette « Modifications »',
    elements: [
      'Onglet « Modifs » du panneau gauche : surlignages, surlignages commentés, retouches de texte, corbeille',
      'Clic sur un élément : la vue s\'y place et il clignote',
      'Poubelle sur chaque élément ; corbeille pour restaurer (jusqu\'à la fermeture du document)',
      'Retirer une retouche de texte : le texte d\'origine réapparaît',
      'Annotations faites dans d\'autres logiciels listées et supprimables aussi',
    ],
  },
  {
    theme: 'Retouche',
    elements: [
      'Modifier un texte existant (par recouvrement)',
      'Ajouter une zone de texte',
      'Police d\'origine du PDF réutilisée à l\'identique, avec contrôle des lettres disponibles',
      'Sinon, police standard la plus proche (d\'après le vrai nom de la police), taille, gras, italique et couleur réglables',
      'Reprendre une retouche plus tard : la corriger, la déplacer ou la supprimer',
      'Retouches listées dans l\'onglet « Modifs » (avant → après), retirables depuis la liste',
    ],
  },
  {
    theme: 'Fichier',
    elements: [
      'Enregistrer (modifiable) : sur le fichier d\'origine (Chrome, Edge) ou téléchargement ; les retouches restent modifiables',
      'Enregistrer sous',
      'Enregistrer en version définitive : retouches figées et ancien texte réellement retiré du fichier (pages, signets, titre, métadonnées, vignettes, données inutiles), avec vérification du fichier produit',
      'Annuler / rétablir les 10 dernières modifications (Ctrl+Z, Ctrl+Y) ; 5 sur iPhone / iPad',
    ],
  },
  {
    theme: 'Confidentialité',
    elements: [
      'Aucun envoi : vos PDF sont lus et modifiés uniquement sur votre appareil',
      'Verrou réseau : le navigateur bloque les requêtes réseau vers un autre site que celui de Nico PDF',
      'Rappel avant d\'enregistrer un fichier modifiable qui contient encore l\'ancien texte des retouches',
    ],
  },
  {
    theme: 'iPhone et iPad',
    elements: [
      'Interface adaptée automatiquement : iPhone (barre en bas, feuilles glissantes), iPad (barre allégée, menu « ⋯ »), ordinateur inchangé',
      'Gestes : pincer pour zoomer, double toucher, balayer en mode page simple, toucher pour la lecture plein écran (iPhone)',
      'Bouton ✕ pour quitter un outil (surlignage, retouche) et poignée pour réduire sa palette ; astuce affichée à la première ouverture',
      'Menu Outils → « Mes surlignages » : ouvre la palette « Modifs » ; toucher une ligne affiche l\'élément avec ses poignées',
      'Enregistrer via « Partager → Enregistrer dans Fichiers »',
      'Installable sur l\'écran d\'accueil, fonctionne hors connexion, se met à jour toute seule ; bouton « Forcer la mise à jour vers ma dernière version » dans ⓘ',
    ],
  },
];

/** Les 4 dernières versions, de la plus récente à la plus ancienne. */
export const HISTORIQUE = [
  {
    version: '1.13.0',
    date: '2026-12-17',
    modifications: [
      'Un texte ne peut plus être surligné deux fois : plus de recouvrement ni de doublons. Une poignée ou une flèche ◀ ▶ s\'arrête devant le surlignage voisin (avec un message), et un nouveau surlignage (sélection, paragraphe) laisse de côté les parties déjà surlignées',
      'Sélectionner un texte entièrement déjà surligné n\'ajoute rien et affiche « Ce texte est déjà surligné »',
      'Un enchaînement rapide de surlignages ne peut plus en créer deux au même endroit',
    ],
  },
  {
    version: '1.12.2',
    date: '2026-12-17',
    modifications: [
      'iPhone / iPad : la barre d\'actions d\'un surlignage ne tremble plus quand on fait défiler la page. Elle s\'efface pendant le défilement et réapparaît à sa nouvelle place dès que la page s\'arrête',
    ],
  },
  {
    version: '1.12.1',
    date: '2026-12-17',
    modifications: [
      'iPhone / iPad : « Ouvrir quand même » (quand le document a des modifications non enregistrées) ouvre enfin le sélecteur de fichiers. Le fichier est maintenant choisi d\'abord, puis la confirmation est demandée',
    ],
  },
  {
    version: '1.12.0',
    date: '2026-12-17',
    modifications: [
      'iPhone / iPad : sélecteur de paragraphes. Un appui prolongé sur du texte surligne le paragraphe entier ; le bouton ¶ de la barre d\'actions étend un surlignage au paragraphe (un second appui revient au mot)',
      'Le paragraphe est deviné d\'après la mise en page : interligne, taille du texte, puces, retraits de première ligne, colonnes. Il ne traverse jamais un saut de page',
      'Le résultat est un surlignage ordinaire : poignées, boutons ◀ ▶, couleur et commentaire fonctionnent comme d\'habitude',
    ],
  },
];
