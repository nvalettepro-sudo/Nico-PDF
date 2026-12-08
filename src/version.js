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
      'Mini-barre au-dessus du texte sélectionné (mode Texte) : couleurs, souligner, barrer, commenter, copier',
      'Surlignage continu : chaque sélection est surlignée aussitôt (case de la mini-barre ou outil Surligner ; Échap pour arrêter)',
      'Alt + sélection (mode Texte) : surlignage immédiat',
      'Poignées pour ajuster le début et la fin d\'un surlignage, ou les coins d\'une zone',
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
      'Enregistrer via « Partager → Enregistrer dans Fichiers »',
      'Installable sur l\'écran d\'accueil, fonctionne hors connexion, se met à jour toute seule (bouton de vérification dans ⓘ)',
    ],
  },
];

/** Les 4 dernières versions, de la plus récente à la plus ancienne. */
export const HISTORIQUE = [
  {
    version: '1.6.5',
    date: '2026-12-08',
    modifications: [
      'Mises à jour : Nico PDF cherche tout seul une nouvelle version à chaque ouverture et au retour au premier plan, puis se recharge (ou le propose si un document est ouvert) ; l\'application installée n\'attendait que le bon vouloir de l\'iPhone',
      'Bouton « Rechercher une mise à jour » dans ⓘ, et « Réinstaller la copie locale » en dernier recours',
      'Mode hors connexion réparé : la copie locale pouvait être inutilisable selon les en-têtes du serveur (constaté en test)',
      'La copie locale est construite depuis Internet, jamais depuis le cache du navigateur',
    ],
  },
  {
    version: '1.6.4',
    date: '2026-12-08',
    modifications: [
      'iPhone / iPad : le surlignage continu ne se réactive plus tout seul à l\'ouverture d\'un document (la palette s\'ouvrait sans raison et la page ne répondait plus au toucher)',
      'Palettes d\'outils : bouton ✕ pour revenir à la lecture, et poignée de glissement qui n\'était plus affichée',
      'Bandeau « Surlignage continu » masqué sur iPhone (il était coupé et cachait la barre du bas) ; consignes adaptées au doigt',
      'Mode « Double page » retiré sur iPhone (pages illisibles) ; astuce affichée à la première ouverture',
    ],
  },
  {
    version: '1.6.3',
    date: '2026-12-06',
    modifications: [
      'Sécurité : la version définitive supprime désormais du fichier les données devenues inutiles (l\'ancien texte des pages et l\'ancienne mémoire des retouches y restaient, compressés mais récupérables)',
      'Signets et titre du document qui contiennent l\'ancien texte mis à jour ; métadonnées XMP concernées et vignettes de pages supprimées',
      'Vérification faite sur le fichier réellement produit : elle signale aussi ce qui reste (sujet, mots-clés, commentaires, texte alternatif…)',
      'Texte du verrou réseau corrigé : il bloque les requêtes, pas une redirection de la page',
      'Une retouche mal formée ne bloque plus les autres',
    ],
  },
  {
    version: '1.6.2',
    date: '2026-12-04',
    modifications: [
      'Correctif : le bouton ⓘ (et thème, inversion des couleurs) sortait de l\'écran quand la fenêtre faisait moins de 1 700 px de large',
      'La barre d\'outils se réduit désormais automatiquement jusqu\'à tenir : icônes seules, puis boutons secondaires dans le menu « ⋯ »',
      'Fenêtre d\'ordinateur très étroite (moins de 960 px) : l\'interface compacte prend le relais',
    ],
  },
];
