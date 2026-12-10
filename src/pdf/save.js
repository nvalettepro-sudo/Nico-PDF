// Ouverture et enregistrement des fichiers.
// Dans Chrome et Edge, l'API « File System Access » permet d'enregistrer directement
// sur le fichier d'origine. Ailleurs, on propose un téléchargement.

export const accesFichiersDisponible = 'showOpenFilePicker' in window && 'showSaveFilePicker' in window;

const TYPES_PDF = [{ description: 'Documents PDF', accept: { 'application/pdf': ['.pdf'] } }];

/** L'utilisateur a fermé la fenêtre de choix de fichier : ce n'est pas une erreur. */
export function estAnnulation(erreur) {
  return erreur?.name === 'AbortError';
}

/**
 * Demande un fichier PDF à l'utilisateur.
 * @returns {Promise<{octets: Uint8Array, nom: string, poignee: object|null}|null>}
 */
export async function choisirPdf({ surReception } = {}) {
  if (accesFichiersDisponible) {
    try {
      const [poignee] = await window.showOpenFilePicker({ types: TYPES_PDF, multiple: false });
      const fichier = await poignee.getFile();
      return { octets: new Uint8Array(await fichier.arrayBuffer()), nom: fichier.name, poignee };
    } catch (erreur) {
      if (estAnnulation(erreur)) return null;
      throw erreur;
    }
  }
  const fichier = await choisirFichierClassique('application/pdf,.pdf');
  if (!fichier) return null;
  surReception?.(fichier); // le fichier est arrivé : permet d'afficher un message avant la lecture
  return { octets: new Uint8Array(await fichier.arrayBuffer()), nom: fichier.name, poignee: null };
}

// Demande de fichier en cours (pour la clore si l'utilisateur en lance une autre sans avoir annulé)
let demandeEnCours = null;

/**
 * Champ de fichier PERMANENT, rattaché à la page.
 * Un champ créé à la volée et jamais ajouté à la page peut être détruit par Safari (iPhone, iPad) pendant que
 * l'utilisateur parcourt ses fichiers : l'événement « fichier choisi » n'arrive alors jamais, sans aucune erreur.
 */
function champFichier() {
  let champ = document.getElementById('champ-fichier');
  if (!champ) {
    champ = document.createElement('input');
    champ.type = 'file';
    champ.id = 'champ-fichier';
    champ.className = 'champ-fichier-cache';
    champ.tabIndex = -1;
    champ.setAttribute('aria-hidden', 'true');
    document.body.append(champ);
  }
  return champ;
}

/** Sélecteur de fichier classique (sans accès en écriture). Renvoie le fichier choisi, ou null. */
export function choisirFichierClassique(accept) {
  const champ = champFichier();
  demandeEnCours?.(null); // une demande abandonnée (annulation sans événement) ne reste pas en suspens
  return new Promise((resolve) => {
    const terminer = (fichier) => {
      for (const type of ['change', 'input']) champ.removeEventListener(type, surChoix);
      champ.removeEventListener('cancel', surAnnulation);
      if (demandeEnCours === terminer) demandeEnCours = null;
      resolve(fichier);
    };
    const surChoix = () => terminer(champ.files?.[0] ?? null);
    const surAnnulation = () => terminer(null);
    demandeEnCours = terminer;
    champ.value = ''; // choisir deux fois le même fichier doit relancer l'événement
    champ.accept = accept;
    for (const type of ['change', 'input']) champ.addEventListener(type, surChoix); // iOS envoie parfois seulement « input »
    champ.addEventListener('cancel', surAnnulation);
    champ.click();
  });
}

/** Lit un fichier déposé par glisser-déposer, avec son accès en écriture si possible. */
export async function lireDepot(transfert) {
  const element = [...transfert.items].find((i) => i.kind === 'file');
  if (!element) return null;
  let poignee = null;
  if (element.getAsFileSystemHandle) {
    try {
      const h = await element.getAsFileSystemHandle();
      if (h?.kind === 'file') poignee = h;
    } catch {
      poignee = null;
    }
  }
  const fichier = poignee ? await poignee.getFile() : element.getAsFile();
  if (!fichier) return null;
  return { octets: new Uint8Array(await fichier.arrayBuffer()), nom: fichier.name, poignee };
}

/** Écrit sur le fichier d'origine. Renvoie false si ce n'est pas possible. */
export async function ecrireSurFichier(poignee, octets) {
  if (!poignee?.createWritable) return false;
  if (poignee.queryPermission) {
    let permission = await poignee.queryPermission({ mode: 'readwrite' });
    if (permission !== 'granted') permission = await poignee.requestPermission({ mode: 'readwrite' });
    if (permission !== 'granted') return false;
  }
  const flux = await poignee.createWritable();
  await flux.write(octets);
  await flux.close();
  return true;
}

/**
 * « Enregistrer sous » : demande un emplacement, ou télécharge le fichier.
 * @returns {Promise<{poignee: object|null, nom: string}|null>} null si l'utilisateur annule
 */
export async function enregistrerSous(octets, nomSuggere) {
  if (accesFichiersDisponible) {
    try {
      const poignee = await window.showSaveFilePicker({ suggestedName: nomSuggere, types: TYPES_PDF });
      await ecrireSurFichier(poignee, octets);
      return { poignee, nom: poignee.name };
    } catch (erreur) {
      if (estAnnulation(erreur)) return null;
      throw erreur;
    }
  }
  if (partageDisponible()) {
    const partage = await partager(octets, nomSuggere);
    return partage ? { poignee: null, nom: nomSuggere, partage: true } : null;
  }
  telecharger(octets, nomSuggere);
  return { poignee: null, nom: nomSuggere };
}

// ---------- Partage (iPhone, iPad) ----------
// Sans accès direct aux fichiers, on passe par la feuille « Partager » d'iOS,
// qui propose « Enregistrer dans Fichiers », AirDrop, Mail…

/** Le partage de fichiers est-il possible (appareil tactile avec la feuille Partager) ? */
export function partageDisponible() {
  try {
    return matchMedia('(pointer: coarse)').matches && typeof navigator.canShare === 'function'
      && navigator.canShare({ files: [new File([new Uint8Array(1)], 'test.pdf', { type: 'application/pdf' })] });
  } catch {
    return false;
  }
}

/**
 * Ouvre la feuille « Partager » avec le fichier. Renvoie true si l'utilisateur a choisi une action.
 * Si le navigateur refuse (le geste de l'utilisateur est trop ancien, après un long calcul),
 * une petite fenêtre propose un bouton pour relancer le partage.
 */
export async function partager(octets, nom, type = 'application/pdf') {
  const fichier = new File([octets], nom, { type });
  try {
    await navigator.share({ files: [fichier], title: nom });
    return true;
  } catch (erreur) {
    if (estAnnulation(erreur)) return false;
    if (erreur?.name !== 'NotAllowedError') throw erreur;
    return proposerPartage(fichier);
  }
}

/** Fenêtre « Fichier prêt » : le bouton relance le partage depuis un nouveau toucher. */
function proposerPartage(fichier) {
  return new Promise((resolve) => {
    const dialogue = document.createElement('dialog');
    dialogue.className = 'dialogue';
    dialogue.innerHTML = `
      <form method="dialog">
        <header><h2>Fichier prêt</h2></header>
        <div class="corps"><p></p></div>
        <footer>
          <button type="button" class="btn" data-choix="annuler">Annuler</button>
          <button type="button" class="btn principal" data-choix="partager">Enregistrer / Partager</button>
        </footer>
      </form>`;
    dialogue.querySelector('p').textContent = `« ${fichier.name} » est prêt. Touchez « Enregistrer / Partager », puis « Enregistrer dans Fichiers ».`;
    let resultat = false;
    dialogue.querySelector('[data-choix="annuler"]').addEventListener('click', () => dialogue.close());
    dialogue.querySelector('[data-choix="partager"]').addEventListener('click', () => {
      // Appel direct dans le toucher : condition imposée par Safari
      navigator.share({ files: [fichier], title: fichier.name })
        .then(() => { resultat = true; })
        .catch(() => {})
        .finally(() => dialogue.close());
    });
    dialogue.addEventListener('close', () => {
      dialogue.remove();
      resolve(resultat);
    });
    document.body.append(dialogue);
    dialogue.showModal();
  });
}

/** Télécharge un fichier (repli universel). */
export function telecharger(octets, nom, type = 'application/pdf') {
  const url = URL.createObjectURL(new Blob([octets], { type }));
  const lien = document.createElement('a');
  lien.href = url;
  // Les accents sont retirés du nom : sinon Chromium remplace le nom par « download »
  lien.download = nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  document.body.append(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Ajoute un suffixe avant l'extension : « plan.pdf » -> « plan (extrait).pdf ». */
export function nomAvecSuffixe(nom, suffixe) {
  const base = (nom || 'document.pdf').replace(/\.pdf$/i, '');
  return `${base} (${suffixe}).pdf`;
}
