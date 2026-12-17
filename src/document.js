// Cycle de vie du document : ouverture, modifications (avec historique), enregistrement.
// Principe : PDF.js affiche ; chaque modification est faite par pdf-lib sur une copie
// en mémoire, puis le résultat est rechargé dans PDF.js.
import {
  etat, emit, memoriserAvantModification, reculer, avancer, viderHistorique,
} from './state.js';
import { chargerPdf } from './pdf/loader.js';
import { afficherDocument, remplacerDocument, viderVisionneuse } from './pdf/render.js';
import { ouvrirAvecPdfLib } from './pdf/pages.js';
import { lireRetouches } from './pdf/retouches.js';
import { creerVersionDefinitive } from './pdf/definitif.js';
import {
  choisirPdf, ecrireSurFichier, enregistrerSous as demanderEmplacement, telecharger, estAnnulation, nomAvecSuffixe,
} from './pdf/save.js';
import {
  demanderMotDePasse, notifier, signalerErreur, confirmer, informer, ouvrirDialogue, echapper,
} from './ui/dialogues.js';

let operationEnCours = false;

/** Taille d'un fichier en Ko ou en Mo : « 12 Ko », « 3,4 Mo ». */
function tailleLisible(octets) {
  return octets < 1048576
    ? `${Math.max(1, Math.round(octets / 1024))} Ko`
    : `${(octets / 1048576).toFixed(1).replace('.', ',')} Mo`;
}

// ---------- Rappel de confidentialité ----------
// Un fichier *modifiable* garde l'ancien texte sous chaque retouche, et la mémoire des retouches
// (texte d'origine compris). Avant de l'enregistrer, on le rappelle une fois par document.
let nbRetouches = 0;
let rappelMontre = false;

/** Compte les retouches du document ouvert (en arrière-plan, après chaque chargement). */
async function compterRetouches() {
  const octets = etat.octets;
  try {
    const n = lireRetouches(await ouvrirAvecPdfLib(octets)).length;
    if (octets === etat.octets) nbRetouches = n;
  } catch {
    nbRetouches = 0; // PDF protégé ou illisible par pdf-lib : pas de retouche possible
  }
}

/**
 * Rappel avant d'enregistrer un fichier modifiable qui contient des retouches.
 * @returns {Promise<'enregistrer'|'definitif'|null>} choix de l'utilisateur
 */
async function rappelAvantEnregistrement() {
  if (!nbRetouches) return 'enregistrer';
  if (rappelMontre) {
    notifier(`Fichier modifiable : l'ancien texte reste caché sous ${nbRetouches > 1 ? `les ${nbRetouches} retouches` : 'la retouche'}. `
      + 'Pour l\'envoyer à quelqu\'un, utilisez la version définitive.', 'attention', 6000);
    return 'enregistrer';
  }
  const { valeur } = await ouvrirDialogue({
    titre: 'Avant d\'enregistrer',
    contenu: `<p>Ce fichier <strong>modifiable</strong> contient encore l'ancien texte, caché sous
      ${nbRetouches > 1 ? `les ${nbRetouches} retouches` : 'la retouche'}, ainsi que la mémoire des retouches
      (texte d'origine compris). Toute personne qui reçoit ce fichier peut le retrouver.</p>
      <p>C'est utile pour continuer à travailler. <strong>Pour envoyer le document à quelqu'un,
      utilisez la version définitive</strong> : l'ancien texte en est réellement retiré.</p>`,
    boutons: [
      { libelle: 'Annuler', valeur: null },
      { libelle: 'Créer la version définitive', valeur: 'definitif' },
      { libelle: 'Enregistrer (modifiable)', valeur: 'enregistrer', principal: true },
    ],
  });
  if (valeur) rappelMontre = true;
  return valeur;
}

/** Ouvre un PDF : depuis le sélecteur de fichier, ou à partir d'un fichier déjà lu. */
export async function ouvrir(fichier = null) {
  // Le sélecteur de fichier doit s'ouvrir directement sur le toucher de l'utilisateur (sinon Safari le bloque,
  // sans message) : on choisit donc le fichier AVANT de demander confirmation de remplacer le document modifié.
  const avertir = async (nom) => !etat.modifie || confirmer('Modifications non enregistrées',
    `Ouvrir « ${nom} » fera perdre les modifications non enregistrées du document actuel.`,
    { libelle: 'Ouvrir quand même', danger: true });
  try {
    // Messages visibles à chaque étape : sur iPhone, un échec silencieux est impossible à comprendre
    if (fichier) {
      if (!(await avertir(fichier.nom))) return;
    } else {
      fichier = await choisirPdf({
        surReception: (f) => notifier(`Fichier reçu : ${f.name} (${tailleLisible(f.size)}). Ouverture…`, 'info', 4000),
      });
      if (!fichier || !(await avertir(fichier.nom))) return;
    }
    document.body.classList.add('chargement');
    const { pdf, chiffre } = await chargerPdf(fichier.octets, demanderMotDePasse);
    etat.pdf?.loadingTask.destroy();
    etat.pdf = pdf;
    etat.octets = fichier.octets;
    etat.nomFichier = fichier.nom;
    etat.poignee = fichier.poignee;
    etat.nbPages = pdf.numPages;
    etat.modifie = false;
    etat.lectureSeule = chiffre;
    etat.rotationVue = 0;
    viderHistorique();
    document.title = `${fichier.nom} — Nico PDF`;
    await afficherDocument(pdf, { page: 1 });
    nbRetouches = 0;
    rappelMontre = false;
    compterRetouches();
    emit('document', { nouveau: true });
    if (chiffre) {
      notifier('PDF protégé : ouvert en lecture seule, les outils de modification sont désactivés.', 'attention', 6000);
    }
  } catch (erreur) {
    if (!estAnnulation(erreur) && erreur?.message !== 'Ouverture annulée.') signalerErreur(erreur, 'Impossible d\'ouvrir le fichier');
  } finally {
    document.body.classList.remove('chargement');
  }
}

/** Recharge les octets donnés dans PDF.js, en gardant la page et le zoom. */
async function recharger(octets, { page, doux = false } = {}) {
  const { pdf } = await chargerPdf(octets, demanderMotDePasse);
  const ancien = etat.pdf;
  etat.pdf = pdf;
  etat.octets = octets;
  etat.nbPages = pdf.numPages;
  // « doux » : on garde les pages à l'écran pendant le redessin (pas de flash blanc), si elles n'ont pas changé
  if (!(doux && await remplacerDocument(pdf))) {
    await afficherDocument(pdf, { page: page ?? etat.pageCourante, conserverPosition: page === undefined });
  }
  ancien?.loadingTask.destroy();
  compterRetouches();
  emit('document', { nouveau: false });
}

/**
 * Applique une modification avec pdf-lib, l'ajoute à l'historique et recharge l'affichage.
 * @param {(doc: import('pdf-lib').PDFDocument) => Promise<any>|any} modification
 * @param {{ message?: string, page?: number, doux?: boolean }} options page : page à afficher après ;
 *   doux : garder les pages à l'écran pendant le redessin (modifications qui ne changent ni le nombre ni la taille des pages)
 * @returns {Promise<boolean>} true si la modification a réussi
 */
export async function appliquerModification(modification, { message, page, doux = false } = {}) {
  if (!etat.pdf) return false;
  if (etat.lectureSeule) {
    await informer('Lecture seule', 'Ce PDF est protégé : il ne peut pas être modifié.');
    return false;
  }
  if (operationEnCours) return false;
  operationEnCours = true;
  document.body.classList.add('chargement');
  try {
    const doc = await ouvrirAvecPdfLib(etat.octets);
    const resultat = await modification(doc);
    if (resultat === false) return false; // la modification a été abandonnée
    const nouveaux = await doc.save();
    memoriserAvantModification(etat.octets);
    etat.modifie = true;
    await recharger(nouveaux, { page, doux });
    emit('modifie');
    if (message) notifier(message, 'succes');
    return true;
  } catch (erreur) {
    if (erreur?.chiffre) {
      etat.lectureSeule = true;
      emit('modifie');
    }
    signalerErreur(erreur, 'Modification impossible');
    return false;
  } finally {
    operationEnCours = false;
    document.body.classList.remove('chargement');
  }
}

export async function annuler() {
  if (operationEnCours || !etat.pdf) return;
  const precedent = reculer(etat.octets);
  if (!precedent) return;
  operationEnCours = true;
  try {
    etat.modifie = true;
    await recharger(precedent);
    emit('modifie');
    notifier('Modification annulée.');
  } catch (erreur) {
    signalerErreur(erreur, 'Annulation impossible');
  } finally {
    operationEnCours = false;
  }
}

export async function retablir() {
  if (operationEnCours || !etat.pdf) return;
  const suivant = avancer(etat.octets);
  if (!suivant) return;
  operationEnCours = true;
  try {
    etat.modifie = true;
    await recharger(suivant);
    emit('modifie');
    notifier('Modification rétablie.');
  } catch (erreur) {
    signalerErreur(erreur, 'Rétablissement impossible');
  } finally {
    operationEnCours = false;
  }
}

/** Enregistrer : sur le fichier d'origine si possible, sinon « Enregistrer sous ». */
export async function enregistrer() {
  if (!etat.pdf) return;
  if (etat.lectureSeule) {
    await informer('Lecture seule', 'Ce PDF est protégé : utilisez plutôt « Enregistrer sous » pour en garder une copie identique.');
    return;
  }
  const choix = await rappelAvantEnregistrement();
  if (choix === 'definitif') return enregistrerDefinitif();
  if (choix !== 'enregistrer') return;
  if (!etat.poignee) return enregistrerSous({ rappelFait: true });
  try {
    const ok = await ecrireSurFichier(etat.poignee, etat.octets);
    if (!ok) return enregistrerSous();
    etat.modifie = false;
    emit('modifie');
    notifier(`Enregistré : ${etat.nomFichier}`, 'succes');
  } catch (erreur) {
    if (estAnnulation(erreur)) return;
    signalerErreur(erreur, 'Enregistrement impossible');
  }
}

/** Enregistrer sous : choix d'un emplacement (Chrome / Edge) ou téléchargement. */
export async function enregistrerSous({ rappelFait = false } = {}) {
  if (!etat.pdf) return;
  if (!rappelFait) {
    const choix = await rappelAvantEnregistrement();
    if (choix === 'definitif') return enregistrerDefinitif();
    if (choix !== 'enregistrer') return;
  }
  try {
    const resultat = await demanderEmplacement(etat.octets, etat.nomFichier || 'document.pdf');
    if (!resultat) return;
    if (resultat.poignee) {
      etat.poignee = resultat.poignee;
      etat.nomFichier = resultat.nom;
      document.title = `${resultat.nom} — Nico PDF`;
      notifier(`Enregistré : ${resultat.nom}`, 'succes');
    } else if (resultat.partage) {
      notifier(`« ${resultat.nom} » transmis. Sur iPhone / iPad, le fichier d'origine n'est pas remplacé : `
        + 'choisissez « Enregistrer dans Fichiers » pour garder cette version.', 'succes', 6000);
    } else {
      notifier(`Téléchargement de « ${resultat.nom} » lancé.`, 'succes');
    }
    etat.modifie = false;
    emit('modifie');
  } catch (erreur) {
    signalerErreur(erreur, 'Enregistrement impossible');
  }
}

/**
 * Enregistrer en version définitive : les retouches sont figées et l'ancien texte
 * caché sous les recouvrements est réellement retiré. Le document ouvert (modifiable) ne change pas.
 */
export async function enregistrerDefinitif() {
  if (!etat.pdf) return;
  if (etat.lectureSeule) {
    await informer('Lecture seule', 'Ce PDF est protégé : il ne peut pas être modifié.');
    return;
  }
  try {
    const nbRetouches = lireRetouches(await ouvrirAvecPdfLib(etat.octets)).length;
    if (!nbRetouches) {
      await informer('Aucune retouche à figer',
        'Ce document ne contient pas de retouche faite avec Nico PDF (version 1.2 ou plus récente). '
        + 'La version définitive sert à figer les retouches et à retirer l\'ancien texte. '
        + 'Pour une simple copie, utilisez « Enregistrer sous ».');
      return;
    }
    if (!(await confirmer('Enregistrer en version définitive',
      `Le fichier définitif ne contiendra plus l'ancien texte caché sous ${nbRetouches > 1 ? `les ${nbRetouches} retouches` : 'la retouche'}. `
      + 'Les retouches ne pourront plus être modifiées dans ce fichier.<br><br>'
      + 'Nico PDF retire aussi cet ancien texte des signets et des métadonnées lorsqu\'il s\'y trouve, '
      + 'supprime du fichier les données devenues inutiles, puis vérifie le résultat.<br><br>'
      + 'Votre fichier modifiable actuel est conservé tel quel.',
      { libelle: 'Créer la version définitive' }))) return;

    document.body.classList.add('chargement');
    const resultat = await creerVersionDefinitive(etat.octets);
    document.body.classList.remove('chargement');

    // Ce qui reste : texte encore présent dans les pages, ailleurs dans le fichier, ou objets inutiles
    const problemes = [
      ...resultat.restes.map((r) => `<li>page ${r.page} : « ${echapper(r.texte.slice(0, 80))} »</li>`),
      ...resultat.ailleurs.map((a) => `<li>${echapper(a.lieu)} : « ${echapper(a.texte.slice(0, 80))} »</li>`),
    ];
    if (resultat.orphelinsRestants) {
      problemes.push(`<li>${resultat.orphelinsRestants} objet${resultat.orphelinsRestants > 1 ? 's' : ''} inutilisé${resultat.orphelinsRestants > 1 ? 's' : ''} restent dans le fichier</li>`);
    }
    if (problemes.length) {
      const raisons = resultat.restes.length && resultat.explications.length
        ? `<p class="discret">Cause probable pour les pages : ${echapper(resultat.explications.join(' ; '))}.</p>` : '';
      const conseil = resultat.ailleurs.length
        ? '<p class="discret">Commentaires : supprimez-les dans l\'onglet « Modifs », puis recommencez. '
          + 'Signets d\'origine, texte alternatif, champs de formulaire : Nico PDF ne peut pas les modifier.</p>' : '';
      const { valeur } = await ouvrirDialogue({
        titre: 'Ancien texte encore présent',
        contenu: `<p class="alerte">Une partie du texte d'origine n'a pas pu être retirée :</p><ul>${problemes.join('')}</ul>${raisons}${conseil}
          <p>Ces éléments peuvent encore être lus par quelqu'un qui reçoit le fichier.</p>`,
        boutons: [
          { libelle: 'Annuler', valeur: false },
          { libelle: 'Enregistrer quand même', valeur: true, principal: true, danger: true },
        ],
      });
      if (!valeur) return;
    }
    await enregistrerCopie(resultat.octets, nomAvecSuffixe(etat.nomFichier, 'définitif'));
    if (!problemes.length) {
      const mises = resultat.corrections.length
        ? ` ${resultat.corrections.length} élément${resultat.corrections.length > 1 ? 's' : ''} mis à jour ou supprimé${resultat.corrections.length > 1 ? 's' : ''} (${resultat.corrections.map((c) => c.lieu).join(', ')}).` : '';
      notifier(`Version définitive : ${resultat.nbRetouches} retouche${resultat.nbRetouches > 1 ? 's figées' : ' figée'}, ancien texte retiré et vérifié.${mises}`, 'succes', 8000);
    }
  } catch (erreur) {
    signalerErreur(erreur, 'Version définitive impossible');
  } finally {
    document.body.classList.remove('chargement');
  }
}

/** Enregistre un autre fichier (extrait, export…) sans changer le document ouvert. */
export async function enregistrerCopie(octets, nom) {
  try {
    const resultat = await demanderEmplacement(octets, nom);
    if (resultat) notifier(`Fichier créé : ${resultat.nom}`, 'succes');
  } catch (erreur) {
    signalerErreur(erreur, 'Enregistrement impossible');
    telecharger(octets, nom);
  }
}

export function fermerDocument() {
  etat.pdf?.loadingTask.destroy();
  Object.assign(etat, { pdf: null, octets: null, nomFichier: '', poignee: null, nbPages: 0, modifie: false });
  viderVisionneuse();
  viderHistorique();
}
