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
      'Surligner, souligner ou barrer du texte sélectionné (6 couleurs)',
      'Ordinateur : mini-barre au-dessus du texte sélectionné (mode Texte) : couleurs, souligner, barrer, commenter, copier',
      'iPhone / iPad : appui long sur un mot = surligné aussitôt, avec la couleur mémorisée et sans palette ; poignées pour ajuster',
      'Surlignage continu : chaque sélection est surlignée aussitôt (case de la mini-barre ou outil Surligner ; Échap pour arrêter)',
      'Alt + sélection (mode Texte) : surlignage immédiat',
      'iPhone / iPad : toucher un surlignage affiche une seule barre : couleurs, commenter, copier, supprimer, et ◀ ▶ pour déplacer le début ou la fin d\'une lettre ; la couleur choisie devient celle des prochains surlignages (conservée)',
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
    version: '1.10.0',
    date: '2026-12-17',
    modifications: [
      'iPhone / iPad : un seul geste pour surligner. Appui long sur un mot : il est surligné aussitôt, avec la couleur mémorisée, sans palette qui s\'affiche',
      'Toucher un surlignage : une seule barre (couleurs, commenter, copier, supprimer). Choisir une couleur la garde pour tous les prochains surlignages, même après fermeture de l\'application',
      'Ajustement plus précis au doigt : le point visé est au-dessus du doigt, la sélection reste sur sa ligne, et des boutons ◀ ▶ déplacent le début ou la fin d\'une lettre',
      'Menu Outils simplifié : « Lire et surligner » et « Surligner une zone (plan, scan) » ; plus de grande feuille « Surligner et commenter » qui se déplie toute seule',
    ],
  },
  {
    version: '1.9.0',
    date: '2026-12-17',
    modifications: [
      'iPhone / iPad : un toucher sur un surlignage, ou un appui long sur son texte, le sélectionne en entier et affiche une barre d\'actions : changer la couleur, commenter, supprimer',
      'La barre se place au-dessus ou en dessous du surlignage, sans recouvrir son texte, et suit le défilement',
      'Plus de nouvelle portion surlignée par erreur quand on appuie longuement sur du texte déjà surligné',
    ],
  },
  {
    version: '1.8.1',
    date: '2026-12-17',
    modifications: [
      'iPhone / iPad : la mini-barre de surlignage (couleurs, souligner, barrer, commenter, copier) n\'est plus cachée par le menu natif d\'iOS (Copier, Chercher, Traduire) : elle se place juste au-dessus de lui, ou sous les poignées bleues s\'il n\'y a pas la place',
      'iPhone / iPad : la mini-barre tient sur deux lignes, jamais plus large que l\'écran, avec des boutons plus grands',
    ],
  },
  {
    version: '1.8.0',
    date: '2026-12-17',
    modifications: [
      'Plus de flash blanc quand on ajuste, colore, commente ou supprime un surlignage : les pages restent à l\'écran pendant qu\'elles sont redessinées',
      'iPhone / iPad : poignées de surlignage plus grosses (zones de toucher de 44 px), séparées même pour un seul caractère ; un surlignage d\'une seule lettre se retouche et se rallonge normalement',
      'iPhone / iPad : toucher à côté d\'un petit surlignage le sélectionne (zone de toucher élargie) ; choisir un élément dans la liste affiche aussi ses poignées',
      'iPhone / iPad : la liste des surlignages et retouches (palette « Modifs ») est proposée dans le menu Outils',
    ],
  },
];
