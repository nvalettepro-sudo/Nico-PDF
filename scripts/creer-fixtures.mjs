// Génère les 3 PDF de test dans tests/fixtures/ :
//   1. texte-simple.pdf   : 2 pages de texte, comme un document Word simple
//   2. signets.pdf        : 12 pages avec des signets en arborescence
//   3. scan.pdf           : 2 pages « scannées » (images, aucun texte sélectionnable)
//   4. confidentiel.pdf   : 1 page dont le texte « Dupont » apparaît aussi dans un signet, les métadonnées
//                           (titre, sujet, mots-clés, XMP), un commentaire et une vignette de page
//                           (pour tester la version définitive)
//   5. paragraphes.pdf   : 1 page pour le sélecteur de paragraphes (titre, 2 paragraphes séparés par un vide, puces
//                           serrées, 2 paragraphes à retrait de première ligne sans vide, 2 colonnes)
// Les fichiers sont déjà fournis dans le dépôt ; ce script sert seulement à les recréer.
// Pour n'en recréer qu'un : node scripts/creer-fixtures.mjs confidentiel
// Le PDF scanné nécessite Playwright (navigateur automatisé), utilisé pour dessiner l'image.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import {
  PDFDocument, StandardFonts, rgb, PDFName, PDFHexString, PDFNumber, PDFNull,
} from 'pdf-lib';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const dossier = join(racine, 'tests', 'fixtures');
mkdirSync(dossier, { recursive: true });

const LOREM = [
  'Le présent document décrit le projet de réhabilitation d\'un immeuble de bureaux',
  'situé à Bordeaux. Les façades côté rue sont conservées ; la toiture est reprise',
  'entièrement, avec une isolation par l\'extérieur et des menuiseries à rupture de',
  'pont thermique. Les études BIM sont menées dans Archicad, puis contrôlées dans',
  'Solibri avant chaque échange avec le bureau d\'études structure.',
];

/** Écrit un paragraphe ligne par ligne et renvoie la nouvelle ordonnée. */
function paragraphe(page, police, lignes, x, y, taille = 11) {
  for (const ligne of lignes) {
    page.drawText(ligne, { x, y, size: taille, font: police, color: rgb(0.1, 0.1, 0.1) });
    y -= taille * 1.45;
  }
  return y - taille;
}

// ---------- 1. Texte simple ----------
async function texteSimple() {
  const doc = await PDFDocument.create();
  doc.setTitle('Notice de test — texte simple');
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const gras = await doc.embedFont(StandardFonts.HelveticaBold);
  const times = await doc.embedFont(StandardFonts.TimesRoman);

  let page = doc.addPage([595.28, 841.89]); // A4 en points
  let y = 780;
  page.drawText('Notice descriptive — Projet Garonne', { x: 60, y, size: 20, font: gras, color: rgb(0.05, 0.2, 0.45) });
  y -= 40;
  y = paragraphe(page, normal, LOREM, 60, y);
  page.drawText('1. Contexte', { x: 60, y, size: 14, font: gras });
  y -= 24;
  y = paragraphe(page, times, [
    'Le bâtiment, construit en 1972, présente une structure poteaux-poutres en béton',
    'armé. Les planchers sont conservés. Coût prévisionnel : 1 250 000 € HT.',
    'Mots à chercher : Élévation, élévation, ELEVATION (recherche sans accents).',
  ], 60, y, 12);
  page.drawText('Texte en rouge pour tester la couleur de la retouche.', { x: 60, y, size: 12, font: normal, color: rgb(0.8, 0.1, 0.1) });
  y -= 30;
  page.drawRectangle({ x: 55, y: y - 8, width: 300, height: 26, color: rgb(1, 0.95, 0.75) });
  page.drawText('Texte sur fond jaune (retouche).', { x: 60, y, size: 12, font: normal });

  page = doc.addPage([595.28, 841.89]);
  y = 780;
  page.drawText('2. Programme', { x: 60, y, size: 14, font: gras });
  y -= 24;
  y = paragraphe(page, normal, [...LOREM].reverse(), 60, y);
  paragraphe(page, normal, ['Fin du document de test. Accents : à â ç é è ê ë î ï ô ù û ü ÿ œ « » €'], 60, y);
  return doc.save();
}

// ---------- 2. Plusieurs pages avec signets ----------
/** Crée un signet (entrée d'arborescence) et ses enfants, renvoie sa référence. */
function creerSignets(doc, parentRef, entrees, pages) {
  const ctx = doc.context;
  const refs = entrees.map(() => ctx.nextRef());
  entrees.forEach((entree, i) => {
    const dict = ctx.obj({});
    dict.set(PDFName.of('Title'), PDFHexString.fromText(entree.titre));
    dict.set(PDFName.of('Parent'), parentRef);
    const pageRef = pages[entree.page - 1].ref;
    dict.set(PDFName.of('Dest'), ctx.obj([pageRef, PDFName.of('XYZ'), PDFNull, PDFNull, PDFNull]));
    if (i > 0) dict.set(PDFName.of('Prev'), refs[i - 1]);
    if (i < entrees.length - 1) dict.set(PDFName.of('Next'), refs[i + 1]);
    if (entree.enfants?.length) {
      const enfants = creerSignets(doc, refs[i], entree.enfants, pages);
      dict.set(PDFName.of('First'), enfants[0]);
      dict.set(PDFName.of('Last'), enfants[enfants.length - 1]);
      dict.set(PDFName.of('Count'), PDFNumber.of(entree.enfants.length));
    }
    ctx.assign(refs[i], dict);
  });
  return refs;
}

async function signets() {
  const doc = await PDFDocument.create();
  doc.setTitle('Dossier de test — signets');
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const gras = await doc.embedFont(StandardFonts.HelveticaBold);
  const couleurs = [rgb(0.85, 0.92, 1), rgb(0.9, 1, 0.88), rgb(1, 0.93, 0.85)];
  const pages = [];
  for (let n = 1; n <= 12; n++) {
    // La page 7 est en paysage pour tester les formats mixtes.
    const page = doc.addPage(n === 7 ? [841.89, 595.28] : [595.28, 841.89]);
    const { width, height } = page.getSize();
    page.drawRectangle({ x: 0, y: height - 120, width, height: 120, color: couleurs[n % 3] });
    page.drawText(`Page ${n}`, { x: 50, y: height - 80, size: 36, font: gras });
    page.drawText(`Chapitre ${Math.ceil(n / 4)} — section ${((n - 1) % 4) + 1}`, { x: 50, y: height - 160, size: 16, font: normal });
    paragraphe(page, normal, LOREM, 50, height - 200);
    page.drawText(String(n), { x: width / 2 - 5, y: 30, size: 10, font: normal });
    pages.push(page);
  }
  const arbre = [
    { titre: 'Chapitre 1 — Diagnostic', page: 1, enfants: [
      { titre: '1.1 État des lieux', page: 2 },
      { titre: '1.2 Relevés', page: 3 },
      { titre: '1.3 Pathologies', page: 4 },
    ] },
    { titre: 'Chapitre 2 — Projet', page: 5, enfants: [
      { titre: '2.1 Plans (page paysage)', page: 7 },
      { titre: '2.2 Coupes', page: 8, enfants: [{ titre: '2.2.1 Coupe AA', page: 8 }] },
    ] },
    { titre: 'Chapitre 3 — Annexes', page: 9 },
    { titre: 'Dernière page', page: 12 },
  ];
  const racineRef = doc.context.nextRef();
  const premiers = creerSignets(doc, racineRef, arbre, pages);
  doc.context.assign(racineRef, doc.context.obj({
    Type: 'Outlines',
    First: premiers[0],
    Last: premiers[premiers.length - 1],
    Count: PDFNumber.of(arbre.length),
  }));
  doc.catalog.set(PDFName.of('Outlines'), racineRef);
  doc.catalog.set(PDFName.of('PageMode'), PDFName.of('UseOutlines'));
  return doc.save();
}

// ---------- 3. PDF scanné ----------
async function scan() {
  const require = createRequire(import.meta.url);
  let playwright;
  try {
    playwright = require('playwright');
  } catch {
    console.warn('Playwright absent : scan.pdf non régénéré.');
    return null;
  }
  const navigateur = await playwright.chromium.launch();
  const page = await navigateur.newPage({ viewport: { width: 1240, height: 1754 } });
  const doc = await PDFDocument.create();
  doc.setTitle('Courrier scanné — test OCR');
  const textes = [
    ['Courrier scanné', 'Madame, Monsieur,', 'Nous vous confirmons la réception des plans de la façade Est.',
      'La réunion de synthèse BIM aura lieu jeudi à Bordeaux.', 'Le mot TEST-OCR doit être trouvé après la reconnaissance.',
      'Veuillez agréer nos salutations distinguées.'],
    ['Page 2 du scan', 'Liste des pièces jointes :', '— plan du rez-de-chaussée', '— coupe longitudinale', '— notice de sécurité incendie'],
  ];
  for (const lignes of textes) {
    // Image A4 à 150 dpi, légèrement grisée et inclinée comme un vrai scan.
    await page.setContent(`<body style="margin:0;background:#f3f1ea">
      <div style="padding:140px 120px;font:34px/1.6 Georgia,serif;color:#222;transform:rotate(-0.6deg)">
        <h1 style="font-size:56px">${lignes[0]}</h1>${lignes.slice(1).map((l) => `<p>${l}</p>`).join('')}
      </div></body>`);
    const jpg = await page.screenshot({ type: 'jpeg', quality: 70, fullPage: false });
    const image = await doc.embedJpg(jpg);
    const p = doc.addPage([595.28, 841.89]);
    p.drawImage(image, { x: 0, y: 0, width: 595.28, height: 841.89 });
  }
  await navigateur.close();
  return doc.save();
}

// ---------- 4. Document « confidentiel » : le même texte à plusieurs endroits ----------
async function confidentiel() {
  const doc = await PDFDocument.create();
  doc.setTitle('Contrat Dupont SA');
  doc.setSubject('Dossier Dupont');
  doc.setKeywords(['dupont', 'bordeaux']);
  doc.setAuthor('Cabinet Martin');
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const gras = await doc.embedFont(StandardFonts.HelveticaBold);
  const page = doc.addPage([595.28, 841.89]);
  page.drawText('Contrat Dupont SA', { x: 60, y: 780, size: 20, font: gras });
  page.drawText('Client Dupont SA', { x: 60, y: 740, size: 14, font: gras });
  page.drawText('Adresse : 12 rue des Lilas, Bordeaux.', { x: 60, y: 700, size: 11, font: normal });
  page.drawText('Interlocuteur : M. Dupont, directeur.', { x: 60, y: 680, size: 11, font: normal });
  page.drawText('Montant : 48 000 euros HT.', { x: 60, y: 660, size: 11, font: normal });
  // Signet : « Client Dupont SA »
  const racine = doc.context.nextRef();
  const [signet] = creerSignets(doc, racine, [{ titre: 'Client Dupont SA', page: 1 }], [page]);
  doc.context.assign(racine, doc.context.obj({ Type: 'Outlines', First: signet, Last: signet, Count: PDFNumber.of(1) }));
  doc.catalog.set(PDFName.of('Outlines'), racine);
  // Commentaire (annotation de type « note »)
  const note = doc.context.register(doc.context.obj({
    Type: 'Annot', Subtype: 'Text', Rect: [450, 770, 470, 790], Contents: PDFHexString.fromText('Vérifier le nom Dupont'), T: PDFHexString.fromText('Relecteur'),
  }));
  page.node.set(PDFName.of('Annots'), doc.context.obj([note]));
  // Métadonnées XMP (non compressées, pour qu'on puisse les retrouver facilement)
  const xmp = `<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title><rdf:Alt><rdf:li xml:lang="x-default">Contrat Dupont SA</rdf:li></rdf:Alt></dc:title></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`;
  doc.catalog.set(PDFName.of('Metadata'), doc.context.register(doc.context.stream(xmp, { Type: 'Metadata', Subtype: 'XML' })));
  // Vignette de la page (image 1 pixel : suffit pour vérifier qu'elle est supprimée)
  const png = await doc.embedPng('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==');
  page.node.set(PDFName.of('Thumb'), png.ref);
  return doc.save();
}

async function paragraphes() {
  const doc = await PDFDocument.create();
  doc.setTitle('Test paragraphes');
  const page = doc.addPage([612, 792]);
  const f = await doc.embedFont(StandardFonts.Helvetica);
  const g = await doc.embedFont(StandardFonts.HelveticaBold);
  const ecrire = (t, x, y, police = f, taille = 11) => page.drawText(t, { x, y, size: taille, font: police, color: rgb(0, 0, 0) });
  let y = 740;
  ecrire('Note de synthèse', 72, y, g, 20);
  y -= 34;
  const bloc = (lignes, x = 72, pas = 14) => {
    for (const l of lignes) { ecrire(l, x, y); y -= pas; }
  };
  // A : 5 lignes, puis un vide
  bloc(['Alpha. Le projet concerne la réhabilitation lourde d\'un immeuble de bureaux', 'situé au centre de Bordeaux. Les façades sur rue sont conservées et restaurées,',
    'tandis que la toiture est entièrement reprise avec une isolation par l\'extérieur.', 'Les menuiseries sont remplacées par des modèles à rupture de pont thermique,',
    'et les études sont conduites en maquette numérique du début à la fin.']);
  y -= 12;
  // B : 4 lignes
  bloc(['Bravo. Le planning prévoit une phase de conception de six mois, suivie d\'une', 'consultation des entreprises puis d\'un chantier de dix-huit mois. Chaque jalon',
    'donne lieu à un contrôle qualité de la maquette avant tout échange avec les', 'partenaires, afin de limiter les reprises et les écarts de coordination.']);
  y -= 20;
  ecrire('Points clés', 72, y, g, 13);
  y -= 22;
  // Puces serrées (aucun vide entre elles) : texte décalé après la puce
  for (const [marque, l1, l2] of [['Charlie', 'Premier point : respecter le calendrier de livraison', 'des plans d\'exécution.'],
    ['Delta', 'Deuxième point : vérifier les réservations avant', 'chaque coulage.'], ['Echo', 'Troisième point : archiver les échanges validés', 'dans le dossier partagé.']]) {
    ecrire('•', 72, y);
    ecrire(`${marque} - ${l1}`, 90, y);
    y -= 14;
    ecrire(l2, 90, y);
    y -= 14;
  }
  y -= 14;
  // Deux paragraphes à retrait de première ligne, sans vide entre eux
  ecrire('Foxtrot. Premier paragraphe retiré : le texte commence', 96, y); y -= 14;
  ecrire('plus à droite, puis revient à la marge pour finir la phrase', 72, y); y -= 14;
  ecrire('de manière tout à fait ordinaire.', 72, y); y -= 14;
  ecrire('Golf. Second paragraphe retiré qui suit immédiatement le premier', 96, y); y -= 14;
  ecrire('sans aucune ligne vide, avec seulement le retrait pour le distinguer.', 72, y); y -= 28;
  // Deux colonnes
  const hautColonnes = y;
  for (const [x, mot] of [[72, 'Hotel'], [345, 'India']]) {
    y = hautColonnes;
    bloc([`${mot}. Texte de la colonne qui contient quelques mots`, 'de remplissage pour former un paragraphe de', 'quatre lignes bien alignées avec sa voisine,', 'sans jamais se mélanger avec elle.'], x);
  }
  return doc.save();
}

const demandes = process.argv.slice(2);
const fabriques = {
  'texte-simple.pdf': texteSimple,
  'signets.pdf': signets,
  'scan.pdf': scan,
  'confidentiel.pdf': confidentiel,
  'paragraphes.pdf': paragraphes,
};
const fichiers = [];
for (const [nom, fabrique] of Object.entries(fabriques)) {
  if (demandes.length && !demandes.some((d) => nom.startsWith(d))) continue;
  fichiers.push([nom, await fabrique()]);
}
for (const [nom, octets] of fichiers) {
  if (!octets) continue;
  writeFileSync(join(dossier, nom), octets);
  console.log(`✓ tests/fixtures/${nom} (${Math.round(octets.length / 1024)} Ko)`);
}
