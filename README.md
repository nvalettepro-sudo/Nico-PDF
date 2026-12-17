# Nico PDF

**Le site est ici : <https://nvalettepro-sudo.github.io/Nico-PDF/>**

Lecteur et retoucheur de PDF qui s'ouvre dans le navigateur : Chrome ou Edge sur ordinateur, Safari sur iPhone et iPad.
Usage personnel. **Les PDF ne quittent jamais l'ordinateur** : aucun serveur, aucun suivi.

**Version actuelle : 1.13.0** — le détail (liste des fonctions, historique des 4 dernières versions)
est dans l'application : bouton **ⓘ À propos**, en haut à droite.
Ces informations sont tenues à jour dans `src/version.js` (règles dans `CLAUDE.md`).

## Fonctions

| Fonction | Où la trouver |
| --- | --- |
| Ouvrir (bouton, glisser-déposer, Ctrl+O) | Barre du haut |
| Miniatures et signets | Panneau gauche |
| Zoom, ajuster largeur / page, rotation de la vue, page simple / double / continu | Barre du haut |
| Recherche (insensible aux accents et à la casse) | Loupe ou Ctrl+F |
| Thème sombre, inversion des couleurs des pages | Boutons lune et cercle |
| Sélection et copie du texte, capture de zone en image | Outils **Texte** et **Capture** |
| Réordonner, supprimer, pivoter, insérer, extraire, remplacer des pages | Bouton **Pages** |
| Surligner, souligner, barrer, surligner une zone, commenter | Ordinateur : outil **Surligner**, ou mini-barre sur le texte sélectionné (mode **Texte**). iPhone / iPad : **appui long sur un mot** → surligné aussitôt avec la couleur mémorisée (pas de palette) ; **Outils → Surligner une zone** pour les plans et scans |
| Surlignage continu (chaque sélection est surlignée aussitôt) | Case de la mini-barre, ou **Alt** + sélection pour un surlignage isolé ; **Échap** pour arrêter |
| Surligner un paragraphe entier | iPhone / iPad : **appui prolongé** (environ 1,2 s) sur le texte, ou bouton **¶** de la barre d'actions d'un surlignage (un second appui revient au mot). Le paragraphe est deviné d'après l'interligne, la taille du texte, les puces, les retraits et les colonnes ; il ne traverse jamais deux pages |
| Changer la couleur (mémorisée pour les prochains), commenter, copier ou supprimer un surlignage ; déplacer son début ou sa fin d'une lettre (◀ ▶) | iPhone / iPad : toucher le surlignage → barre d'actions (elle se retire quand on tire une poignée, un toucher sur le texte la rouvre) ; ordinateur : outil **Surligner** |
| Ajuster un surlignage (début, fin) ou une zone (coins), sans clignotement de la page | Cliquer ou toucher l'élément, puis tirer les poignées (grosses zones de toucher sur iPhone / iPad) |
| Liste des surlignages, commentaires et retouches de texte : accès direct, poubelle, corbeille | Panneau gauche, onglet **Modifs** ; sur iPhone : **Outils → Mes surlignages** |
| Modifier un texte existant (avec la police d'origine du PDF), ajouter une zone de texte, reprendre une retouche plus tard | Outil **Retouche** |
| Annuler / rétablir (10 étapes) | Ctrl+Z / Ctrl+Y |
| Enregistrer (modifiable) / Enregistrer sous | Ctrl+S / Ctrl+Maj+S |
| Enregistrer en version définitive (ancien texte retiré, retouches figées) | Bouton à droite d'« Enregistrer sous » |
| iPhone / iPad : interface tactile, gestes, enregistrement par « Partager », hors connexion | Automatique (voir ci-dessous) |

## Sur iPhone et iPad

L'interface s'adapte toute seule à l'écran :

| Appareil | Interface |
| --- | --- |
| **iPhone** (ou iPad en écran partagé étroit) | Barre en bas : **Pages · Chercher · Outils · Enregistrer** ; menu **⋯** en haut à droite ; panneaux en feuilles glissantes (tirer la poignée vers le haut pour agrandir, vers le bas pour fermer) |
| **iPad** | Disposition de l'ordinateur, allégée : les commandes moins fréquentes (zoom, affichage, thème, version définitive…) sont dans le menu **⋯** |
| **Ordinateur** | Barre d'outils complète ; si la fenêtre est étroite, elle se réduit toute seule (icônes seules, puis boutons secondaires dans le menu **⋯**) ; sous 960 px, l'interface compacte prend le relais |

**Outils** (Surligner, Retouche…) : ils ouvrent une palette en bas de l'écran. Le bouton **✕** en haut à droite de la palette
revient à la lecture ; la poignée grise (ou un glissement vers le bas) la réduit. Sur iPhone et iPad, un outil n'est jamais remis
en route tout seul à l'ouverture d'un document, et le mode « Double page » n'est pas proposé sur iPhone.

**Ouvrir un PDF** : bouton **Choisir un PDF…** (ou icône dossier en haut à gauche) → application **Fichiers**. Un message « Fichier reçu : … Ouverture… »
confirme que le fichier est arrivé ; en cas d'échec, la cause est affichée.

**Choisir une page** : touche **Pages** en bas (miniatures et signets), ou numéro de page en haut de l'écran.

**Gestes** : pincer pour zoomer · double toucher pour agrandir / revenir à la largeur · balayer à gauche / droite en mode
« page simple » · appui long pour sélectionner du texte · sur iPhone, un toucher sur la page masque / affiche les barres.

**Enregistrer** : iOS ne permet pas de remplacer le fichier d'origine. « Enregistrer » ouvre la feuille **Partager** :
choisir **« Enregistrer dans Fichiers »**.

**Version installée** : elle s'affiche à droite du titre du menu **⋯**, et dans **ⓘ**.

**Mises à jour** : l'application installée cherche toute seule une nouvelle version à chaque ouverture et quand elle revient
au premier plan. Si aucun document n'est ouvert, elle se recharge toute seule ; sinon elle propose de recharger (sans rien perdre
tant que vous répondez « Plus tard »). Dans **ⓘ**, le bouton **Forcer la mise à jour vers ma dernière version** recharge l'application depuis Internet :
c'est le recours si elle semble bloquée sur une ancienne version.
⚠️ Une application installée avec une version antérieure à la 1.6.5 ne cherche pas encore toute seule : iOS ne le fait que de temps
en temps (environ une fois par jour). Pour passer tout de suite à la dernière version : supprimer l'icône, puis la réinstaller depuis Safari.

**Installer l'application** (recommandé) : dans Safari, **Partager → « Sur l'écran d'accueil »**. Nico PDF s'ouvre alors
en plein écran, **fonctionne hors connexion**, et Safari ne supprime plus ses réglages au bout de 7 jours sans visite.

## Retoucher du texte : mode d'emploi

1. Outil **Retouche** → cliquer sur un texte de la page.
2. Le panneau de droite propose la **police d'origine du PDF** (ex. « Police d'origine : Calibri (identique) »),
   la taille et les couleurs d'origine. Corriger le texte, puis **Appliquer**.
3. Enregistrer selon le besoin :

| Enregistrement | Ce qu'il fait | Quand l'utiliser |
| --- | --- | --- |
| **Enregistrer** (Ctrl+S) — *modifiable* | Les retouches sont mémorisées dans le fichier : en le rouvrant, un clic sur une retouche permet de la corriger, la déplacer ou la supprimer. L'ancien texte reste caché dessous. | Pendant le travail |
| **Enregistrer en version définitive** | Crée « … (définitif).pdf » : l'ancien texte est **réellement retiré** du fichier, les retouches sont figées. Le texte reste sélectionnable. Le fichier modifiable est conservé. | Avant d'envoyer le document |

Ce que fait la version définitive, dans l'ordre :
1. efface les lettres d'origine sous chaque retouche ;
2. met à jour les **signets** et le **titre** du document s'ils contiennent tel quel l'ancien texte, supprime les **métadonnées XMP** concernées et les **vignettes** des pages retouchées ;
3. supprime du fichier les **données devenues inutiles** (sans cela, l'ancien texte de la page et l'ancienne mémoire des retouches y restaient, compressés mais récupérables) ;
4. **relit le fichier produit** et signale ce qui reste : texte encore présent dans une page, sujet, mots-clés, commentaires, texte alternatif…

## Confidentialité et sécurité

| Question | Réponse |
| --- | --- |
| Mes PDF sont-ils envoyés quelque part ? | **Non.** Ils sont lus et modifiés dans le navigateur, sur l'appareil. Le code ne contient aucun envoi de données. |
| GitHub voit-il mes fichiers ? | **Non.** GitHub héberge seulement le code de l'application (public) ; il voit les visites du site (adresse IP), pas les PDF. |
| Et si le code était un jour modifié ? | Un **verrou réseau** (Content-Security-Policy) fait bloquer par le navigateur les **requêtes réseau** de la page vers un autre site. Il ne couvre pas une redirection de la page elle-même : la vraie protection est la sécurité du compte GitHub (double authentification). |
| Que garde l'appareil ? | Des réglages (thème, couleurs de surlignage) et une copie de l'application pour le hors connexion. Aucun PDF. |
| Puis-je envoyer un fichier retouché ? | Oui, mais **la version définitive** : le fichier modifiable garde l'ancien texte et la mémoire des retouches. Un rappel s'affiche avant d'enregistrer. |

Bonnes pratiques : double authentification sur le compte GitHub (seul ce compte peut modifier le site) ;
pour des documents sensibles sur ordinateur, un profil de navigateur sans extensions.

## Limites à connaître

- **Lettres disponibles** : un PDF n'intègre souvent que les lettres déjà utilisées dans le document.
  Une lettre absente de la police d'origine est signalée ; il faut alors choisir une police proche (Helvetica, Times ou Courier).
- **Aperçu** pendant la saisie : approximatif ; le rendu exact apparaît après « Appliquer » (Ctrl+Z possible).
- **Version définitive** : le texte placé dans des blocs imbriqués (fréquent dans certains exports de plans)
  ou dans des polices à encodage rare peut ne pas être retiré. Sujet, mots-clés, commentaires, texte alternatif et champs
  de formulaire ne sont pas modifiés. Nico PDF signale tout cela avant d'enregistrer (et laisse annuler).
  ⚠️ Non vérifié : le texte de remplacement (« ActualText ») que certains PDF balisés ajoutent à leurs paragraphes.
- **Retouches faites avant la version 1.2** : elles ne peuvent pas être reprises.
- **PDF protégés par mot de passe** : lecture seule.
- **Enregistrer sur le fichier d'origine** : Chrome et Edge uniquement ; ailleurs, le fichier est téléchargé.
- **Surlignage** : il faut un texte sélectionnable ; sur un scan ou un plan dont le texte est dessiné en traits, utiliser le type **Zone**.
- **Corbeille** : elle dure le temps de la session (vidée à l'ouverture d'un autre document).
- **iPhone / iPad** : pas de remplacement du fichier d'origine (enregistrement par « Partager ») ; impossible d'envoyer un PDF
  à Nico PDF depuis une autre app (« Ouvrir dans… ») : l'ouvrir depuis Nico PDF. Organiser les pages par glisser-déposer et
  la retouche au doigt seront affinés en version suivante (Apple Pencil compris).
- **Hors périmètre** : formulaires, caviardage certifié, comparaison de versions.

Toutes les limites sont aussi rappelées dans l'application (bouton **ⓘ À propos**).

## Suite prévue

| Version | Contenu | État |
| --- | --- | --- |
| 1.x | Lecteur, organisation des pages, retouche du texte, police d'origine, version définitive, surlignage, commentaires, palette « Modifs » | ✅ disponible |
| 1.6 | iPhone et iPad : interface tactile, gestes, partage, hors connexion | ✅ disponible |
| 1.7 | Organiser les pages et retoucher au doigt et à l'Apple Pencil | Prévu |
| 2 | Signature (Apple Pencil avec pression), diviser un PDF, compresser, modifier les images, export JPG | Plan validé, à démarrer |
| 3 | PDF protégés, impression avancée, fusion, OCR, PDF aplati | À venir |

## Installer (une seule fois)

1. Installer **Node.js** version 22 ou plus : <https://nodejs.org> (bouton « LTS »).
2. Télécharger le projet (bouton vert **Code → Download ZIP** sur GitHub), puis le décompresser.
3. Dans le dossier du projet : clic droit → **Ouvrir dans le Terminal**.
4. Taper :

```bash
npm install
```

## Lancer

```bash
npm run dev
```

Puis ouvrir dans Chrome ou Edge l'adresse affichée (en général `http://localhost:5173`).
Pour arrêter : **Ctrl+C** dans le terminal.

## Fabriquer la version finale

```bash
npm run build
```

Le résultat est dans le dossier `dist/`.

## Déployer sur GitHub Pages

Le déploiement est **automatique** : chaque envoi sur la branche `main` publie le site
(fichier `.github/workflows/deploy.yml`).

Réglages faits une seule fois sur GitHub (déjà en place) :
1. **Settings → Pages → Source** : « GitHub Actions ».
2. **Settings → Environments → github-pages** : branche `main` autorisée.

Adresse du site : <https://nvalettepro-sudo.github.io/Nico-PDF/>

Une fois la page chargée, l'application fonctionne sans Internet tant que l'onglet reste ouvert.

## Tester

- Fichiers de test : `tests/fixtures/` (texte simple, document avec signets, scan, `confidentiel.pdf` : le même nom dans le texte, un signet, les métadonnées et un commentaire).
- Checklists de tests manuels :
  - [`tests/checklist-v1.md`](tests/checklist-v1.md) : lecteur, pages, retouche ;
  - [`tests/checklist-v1.2.md`](tests/checklist-v1.2.md) : retouches modifiables, version définitive ;
  - [`tests/checklist-v1.3.md`](tests/checklist-v1.3.md) : police d'origine.
  - [`tests/checklist-surlignage.md`](tests/checklist-surlignage.md) : surlignage, commentaires, palette « Modifs » ;
  - [`tests/checklist-v1.6-iphone-ipad.md`](tests/checklist-v1.6-iphone-ipad.md) : iPhone et iPad ;
  - [`tests/checklist-v1.6.3-definitif.md`](tests/checklist-v1.6.3-definitif.md) : version définitive (fichier `confidentiel.pdf`).
- Pour recréer les fichiers de test : `npm run creer-fixtures` (nécessite Playwright pour le scan).

## Organisation du code

```
index.html               page de l'application
CLAUDE.md                règles du projet (version, historique, méthode de travail)
src/main.js              démarrage
src/version.js           numéro de version, liste des fonctions, historique (fenêtre À propos)
src/state.js             état partagé (document, page, zoom) + historique annuler / rétablir
src/document.js          ouverture, modifications, enregistrement
src/pdf/loader.js        ouverture avec PDF.js (mot de passe)
src/pdf/render.js        affichage des pages visibles + calque de texte
src/pdf/search.js        recherche
src/pdf/pages.js         organisation des pages (pdf-lib)
src/pdf/edit-text.js     retouche du texte (pdf-lib)
src/pdf/annotations.js   surlignages et commentaires : écriture (pdf-lib) et lecture (PDF.js)
src/modifications.js     inventaire des modifications du document + corbeille
src/pdf/retouches.js     mémoire des retouches dans le fichier (reprise plus tard)
src/pdf/effacer-texte.js effacement réel de l'ancien texte (version définitive)
src/pdf/definitif.js     création et vérification de la version définitive
src/pdf/nettoyage.js     nettoyage du fichier : objets inutiles, signets, métadonnées, vignettes
src/pdf/police-origine.js réutilisation de la police d'origine du PDF
src/pdf/save.js          fichiers : ouvrir, enregistrer, télécharger
src/pdf/gestes.js        gestes tactiles (pincer, double toucher, balayer)
src/ui/barre-adaptative.js réduction automatique de la barre d'outils quand la fenêtre est étroite
src/mise-a-jour.js        recherche des mises à jour de l'application installée, rechargement
src/ui/disposition.js    choix de l'interface : iPhone (compacte), iPad (tablette), ordinateur (bureau)
src/ui/interface-tactile.js barre du bas, menus « Outils » et « ⋯ », feuilles glissantes
src/styles/tactile.css   apparence sur iPhone et iPad
public/manifest.webmanifest, public/icones/   application installable (écran d'accueil)
src/ui/                  barre d'outils, panneaux, boîtes de dialogue, thème…
src/styles/              apparence
.claude/                 préparation automatique des sessions de travail Claude Code (hook de démarrage)
scripts/                 copie des ressources PDF.js, vérification de la version, PDF de test, icônes,
                         modèle du service worker (copie locale de l'application pour le hors connexion)
```

Principe : **PDF.js affiche** le document ; chaque modification est faite par **pdf-lib** sur une copie
en mémoire, puis le résultat est rechargé dans PDF.js.

## Bibliothèques

| Besoin | Bibliothèque |
| --- | --- |
| Build | Vite (JavaScript, sans framework) |
| Affichage, texte, recherche | pdfjs-dist (PDF.js de Mozilla) |
| Modification des pages et du texte | pdf-lib (+ @pdf-lib/standard-fonts pour la largeur des lettres) |
| Archives ZIP (version 2) | fflate |
| OCR (version 3) | tesseract.js, chargé à la demande |

Tout est installé par npm et inclus dans le build : aucune bibliothèque n'est chargée depuis Internet.
Les polices et tables de caractères de PDF.js sont copiées dans `public/pdfjs/` à chaque `npm run dev` / `npm run build`.
