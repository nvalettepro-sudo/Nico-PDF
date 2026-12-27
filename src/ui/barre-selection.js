// Mini-barre qui apparaît au-dessus du texte sélectionné en mode Texte :
// surligner (6 couleurs), souligner, barrer, surligner + commenter, copier,
// et case « Surlignage continu » pour enchaîner les surlignages sans repasser par la barre.
import { etat, on } from '../state.js';
import { estTactile } from './disposition.js';
import { COULEURS } from '../pdf/annotations.js';
import {
  attendreAnnotation, annotationsDeLaPage, modifierUneAnnotation, supprimerUneAnnotation,
} from '../modifications.js';
import { divPage, viewportPage, rectangleVersEcran } from '../pdf/render.js';
import {
  reglages, memoriserReglages, plagesDeLaSelection, surlignerPlages, activerContinu, versCss,
  rectsDesPlages, versPdf, choisir,
} from './outil-surlignage.js';
import { ajusterBout } from './poignees.js';
import { etendreAuParagraphe } from './paragraphe.js';
import { commenter } from './palette-modifications.js';
import { icone } from './icones.js';
import { choisirOutil } from './barre-outils.js';
import { retoucherAuPoint } from './panneau-retouche.js';
import { notifier } from './dialogues.js';

let barre = null;
let visionneuse;
let plages = []; // sélection mémorisée au moment où la barre s'affiche

export function initBarreSelection(element) {
  visionneuse = element;
  document.addEventListener('pointerup', (e) => {
    if (e.button !== 0 || e.altKey || etat.outil !== 'selection' || !etat.pdf || etat.lectureSeule) return;
    if (barre?.contains(e.target)) return;
    setTimeout(montrerSiSelection, 0);
  });
  // La barre disparaît dès que la sélection est perdue, au défilement, ou au changement d'outil.
  // Sur iPhone / iPad, la sélection se fait par appui long puis poignées : on affiche la barre
  // quand la sélection ne bouge plus depuis un instant.
  let attenteTactile = null;
  document.addEventListener('selectionchange', () => {
    if (barre && !barre.hidden && window.getSelection()?.isCollapsed) cacher();
    if (!estTactile() || etat.outil !== 'selection' || !etat.pdf || etat.lectureSeule) return;
    clearTimeout(attenteTactile);
    attenteTactile = setTimeout(montrerSiSelection, 600);
  });
  document.addEventListener('pointerdown', (e) => {
    if (barre && !barre.hidden && !barre.contains(e.target)) cacher();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && barre && !barre.hidden) cacher();
  });
  visionneuse.addEventListener('scroll', cacher, { passive: true });
  on('outil', cacher);
  on('document', cacher);
  on('zoom', cacher);
  initFiche();
}

/** Affiche la barre si du texte de la page est sélectionné. */
async function montrerSiSelection() {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || !selection.toString().trim()) return;
  const plage = selection.getRangeAt(0);
  const depart = plage.commonAncestorContainer;
  const element = depart.nodeType === Node.TEXT_NODE ? depart.parentElement : depart;
  if (!visionneuse.contains(element)) return;
  const dansLesPages = element.closest('.textLayer') || element.querySelector?.('.textLayer') || element.closest('.zone-pages');
  if (!dansLesPages) return;
  plages = plagesDeLaSelection(selection);
  // Appui long sur du texte déjà surligné (iPhone / iPad) : c'est l'élément entier qu'on veut modifier,
  // pas une nouvelle portion de texte.
  const existante = estTactile() ? annotationContenantSelection(plages) : null;
  if (existante) {
    selection.removeAllRanges();
    choisir(existante);
    montrerFiche(existante);
    return;
  }
  // iPhone / iPad : on surligne tout de suite, avec la couleur mémorisée, sans palette. Les réglages se changent
  // en touchant le surlignage (voir barre d'actions plus bas) ; les poignées permettent d'ajuster.
  if (estTactile()) {
    selection.removeAllRanges();
    await surlignerPlages(plages, { type: 'surligner', couleur: reglages.couleur });
    return;
  }
  construire();
  placer(plage.getBoundingClientRect());
}

/** Surlignage existant qui contient toute la sélection (null sinon). */
function annotationContenantSelection(listePlages) {
  const parPage = rectsDesPlages(listePlages);
  if (parPage.size !== 1) return null;
  const [[n, rects]] = [...parPage];
  if (!rects.length || !viewportPage(n)) return null;
  const pdf = rects.map((r) => versPdf(n, r));
  return annotationsDeLaPage(n).find((a) => !a.zone && pdf.every(([x1, y1, x2, y2]) => {
    const cx = (x1 + x2) / 2;
    const cy = (y1 + y2) / 2;
    return a.rects.some(([ax1, ay1, ax2, ay2]) => cx >= ax1 - 1 && cx <= ax2 + 1 && cy >= ay1 - 1 && cy <= ay2 + 1);
  })) ?? null;
}

function construire() {
  if (!barre) {
    barre = document.createElement('div');
    barre.className = 'barre-selection';
    barre.setAttribute('role', 'toolbar');
    barre.setAttribute('aria-label', 'Surligner la sélection');
    // Garder la sélection : un clic dans la barre ne doit pas la défaire
    barre.addEventListener('mousedown', (e) => {
      if (!e.target.closest('input')) e.preventDefault();
    });
    barre.addEventListener('click', surClic);
    document.body.append(barre);
  }
  const couleur = COULEURS[reglages.couleur];
  barre.innerHTML = `
    <div class="groupe-couleurs">
      ${COULEURS.map((c, i) => `
        <button type="button" class="pastille-couleur${i === reglages.couleur ? ' actif' : ''}" data-couleur="${i}"
          title="Surligner en ${c.nom.toLowerCase()}" aria-label="Surligner en ${c.nom.toLowerCase()}"
          style="--couleur: ${versCss(c.rvb)}"></button>`).join('')}
    </div>
    <span class="separateur"></span>
    <button type="button" class="btn-icone petit lettre" data-action="souligner" title="Souligner (${couleur.nom.toLowerCase()})"><u>S</u></button>
    <button type="button" class="btn-icone petit lettre" data-action="barrer" title="Barrer (${couleur.nom.toLowerCase()})"><s>B</s></button>
    <button type="button" class="btn-icone petit" data-action="commenter" title="Surligner et commenter">${icone('bulle')}</button>
    <button type="button" class="btn-icone petit" data-action="copier" title="Copier le texte (Ctrl+C)">${icone('copier')}</button>
    <span class="separateur"></span>
    <label class="case-continu" title="Chaque sélection sera surlignée automatiquement (Échap pour arrêter)">
      <input type="checkbox" data-action="continu" /> Surlignage continu
    </label>`;
  barre.hidden = false;
}

// Sur iPhone / iPad, iOS affiche sa propre barre (Copier, Chercher, Traduire…) au-dessus de la sélection, ou en dessous
// s'il n'y a pas la place : notre barre se met un cran plus loin pour ne pas la recouvrir.
const HAUTEUR_MENU_IOS = 58; // barre native + espace
const HAUTEUR_POIGNEES_IOS = 34; // poignées bleues sous la sélection

/** Place la barre au-dessus de la sélection (ou dessous s'il n'y a pas la place). */
function placer(r) {
  const tactile = estTactile();
  const l = barre.offsetWidth;
  const h = barre.offsetHeight;
  let x = r.left + r.width / 2 - l / 2;
  x = Math.max(8, Math.min(x, window.innerWidth - l - 8));
  // Bas de la zone utilisable : au-dessus de la barre d'actions de l'iPhone
  const basse = document.querySelector('.barre-basse');
  const limiteBasse = (basse && basse.offsetHeight ? basse.getBoundingClientRect().top : window.innerHeight) - 8;
  let y;
  if (tactile) {
    // iOS met son menu au-dessus de la sélection s'il y a la place (sous la barre d'outils de l'application), sinon en dessous
    const menuIosAuDessus = r.top >= 60 + HAUTEUR_MENU_IOS;
    if (menuIosAuDessus) {
      y = r.top - HAUTEUR_MENU_IOS - h - 8; // juste au-dessus du menu iOS
      if (y < 60) y = r.bottom + HAUTEUR_POIGNEES_IOS + 6; // pas la place : sous les poignées bleues
    } else {
      y = r.bottom + HAUTEUR_POIGNEES_IOS + HAUTEUR_MENU_IOS + 8; // sous le menu iOS
      if (y + h > limiteBasse) y = r.top - h - 8;
    }
  } else {
    y = r.top - h - 10;
    if (y < 60) y = r.bottom + 10;
  }
  barre.style.left = `${x}px`;
  barre.style.top = `${Math.max(8, Math.min(y, limiteBasse - h))}px`;
}

function cacher() {
  if (barre) barre.hidden = true;
}

async function surClic(e) {
  const cible = e.target.closest('[data-couleur], [data-action]');
  if (!cible) return;
  const action = cible.dataset.action ?? 'surligner';
  if (cible.dataset.couleur !== undefined) {
    reglages.couleur = Number(cible.dataset.couleur);
    memoriserReglages();
  }
  if (action === 'copier') {
    await copier();
    return;
  }
  const aSurligner = plages;
  cacher();
  window.getSelection()?.removeAllRanges();
  if (action === 'continu') {
    // Surligne la sélection en cours, puis enchaîne en surlignage continu
    await surlignerPlages(aSurligner, { type: 'surligner', couleur: reglages.couleur, choisirApres: false });
    activerContinu(reglages.couleur, 'surligner');
    notifier('Surlignage continu : chaque sélection est surlignée. Échap pour arrêter.', 'info', 5000);
    return;
  }
  const type = action === 'commenter' ? 'surligner' : action;
  const ref = await surlignerPlages(aSurligner, { type, couleur: reglages.couleur });
  if (action === 'commenter' && ref) {
    const a = await attendreAnnotation(ref);
    if (a) await commenter(a);
  }
}

async function copier() {
  await copierTexte(plages.map((p) => p.toString()).join(' ').trim());
  cacher();
}

async function copierTexte(texte) {
  if (!texte) {
    notifier('Aucun texte à copier.', 'attention');
    return;
  }
  try {
    await navigator.clipboard.writeText(texte);
  } catch {
    document.execCommand('copy');
  }
  notifier('Texte copié.', 'succes', 1800);
}

// ---------- Barre d'actions d'un surlignage existant (iPhone / iPad) ----------
// Un toucher sur un surlignage (ou un appui long sur son texte) le sélectionne en entier : cette barre propose
// de changer sa couleur, de le commenter ou de le supprimer. Elle se place au-dessus ou en dessous, sans recouvrir le texte.

let fiche = null;
let annotationFiche = null;
let placementPrevu = false;

function initFiche() {
  on('fiche-annotation', (a) => {
    if (['selection', 'surlignage'].includes(etat.outil) && !etat.lectureSeule && a) montrerFiche(a);
  });
  on('annotation-choisie', (a) => {
    if (!fiche || fiche.hidden) return;
    if (!a) {
      cacherFiche();
    } else if (a.ref === annotationFiche?.ref) {
      annotationFiche = a; // relue après une modification : on met à jour la couleur affichée
      construireFiche();
      planifierPlacement();
    } else {
      cacherFiche();
    }
  });
  on('outil', cacherFiche);
  on('poignee-glisse', cacherFiche);
  on('document', ({ nouveau } = {}) => {
    if (nouveau) cacherFiche();
  });
  on('zoom', planifierPlacement);
  // Pendant le défilement, la barre s'efface (sinon elle tremble, car iOS signale le défilement après coup),
  // puis réapparaît à sa nouvelle place dès que la page s'arrête.
  let finDefilement = null;
  visionneuse.addEventListener('scroll', () => {
    if (!fiche || fiche.hidden) return;
    fiche.classList.add('en-defilement');
    clearTimeout(finDefilement);
    finDefilement = setTimeout(() => {
      placerFiche();
      fiche.classList.remove('en-defilement');
    }, 140);
  }, { passive: true });
  window.addEventListener('resize', planifierPlacement);
}

function montrerFiche(a) {
  if (!fiche) {
    fiche = document.createElement('div');
    fiche.className = 'barre-selection fiche-annotation';
    fiche.setAttribute('role', 'toolbar');
    fiche.setAttribute('aria-label', 'Modifier le surlignage');
    fiche.addEventListener('mousedown', (e) => e.preventDefault());
    fiche.addEventListener('click', surClicFiche);
    document.body.append(fiche);
  }
  cacher(); // la mini-barre de nouvelle sélection n'a plus lieu d'être
  annotationFiche = a;
  construireFiche();
  fiche.hidden = false;
  planifierPlacement();
}

function cacherFiche() {
  if (fiche) fiche.hidden = true;
  annotationFiche = null;
}

/** Index de la couleur de l'annotation dans COULEURS (la plus proche). */
function indexCouleur(a) {
  let meilleur = -1;
  let ecart = 0.08;
  COULEURS.forEach((c, i) => {
    const e = Math.max(...c.rvb.map((v, k) => Math.abs(v - (a.couleur?.[k] ?? 0))));
    if (e < ecart) {
      ecart = e;
      meilleur = i;
    }
  });
  return meilleur;
}

function construireFiche() {
  const actuel = indexCouleur(annotationFiche);
  fiche.innerHTML = `
    <div class="groupe-couleurs">
      ${COULEURS.map((c, i) => `
        <button type="button" class="pastille-couleur${i === actuel ? ' actif' : ''}" data-couleur="${i}"
          title="Changer en ${c.nom.toLowerCase()}" aria-label="Changer en ${c.nom.toLowerCase()}"
          style="--couleur: ${versCss(c.rvb)}"></button>`).join('')}
    </div>
    <button type="button" class="btn-icone petit" data-action="commenter" title="Commenter">${icone('bulle')}</button>
    ${annotationFiche.zone ? '' : `<button type="button" class="btn-icone petit" data-action="copier" title="Copier le texte">${icone('copier')}</button>`}
    ${annotationFiche.zone || etat.lectureSeule ? '' : `<button type="button" class="btn-icone petit" data-action="modifier-texte" title="Modifier le texte" aria-label="Modifier le texte">${icone('retouche')}</button>`}
    ${annotationFiche.zone ? '' : '<button type="button" class="btn-icone petit" data-action="paragraphe" title="Étendre au paragraphe (un second appui revient en arrière)" aria-label="Étendre au paragraphe">¶</button>'}
    <button type="button" class="btn-icone petit" data-action="supprimer" title="Supprimer (récupérable dans la corbeille)">${icone('corbeille')}</button>
    <button type="button" class="btn-icone petit" data-action="fermer" title="Fermer" aria-label="Fermer">${icone('fermer')}</button>
    ${annotationFiche.zone ? '' : `
    <div class="reglage-bouts" role="group" aria-label="Ajuster d'une lettre">
      <span class="etiquette">Début</span>
      <button type="button" class="btn-icone petit" data-bout="debut" data-delta="-1" aria-label="Début : une lettre vers la gauche">◀</button>
      <button type="button" class="btn-icone petit" data-bout="debut" data-delta="1" aria-label="Début : une lettre vers la droite">▶</button>
      <span class="etiquette">Fin</span>
      <button type="button" class="btn-icone petit" data-bout="fin" data-delta="-1" aria-label="Fin : une lettre vers la gauche">◀</button>
      <button type="button" class="btn-icone petit" data-bout="fin" data-delta="1" aria-label="Fin : une lettre vers la droite">▶</button>
    </div>`}`;
}

async function surClicFiche(e) {
  const cible = e.target.closest('[data-couleur], [data-action], [data-bout]');
  const a = annotationFiche;
  if (!cible || !a) return;
  if (cible.dataset.bout) {
    await ajusterBout(a, cible.dataset.bout, Number(cible.dataset.delta));
  } else if (cible.dataset.couleur !== undefined) {
    // Cette couleur devient celle des prochains surlignages
    reglages.couleur = Number(cible.dataset.couleur);
    memoriserReglages();
    await modifierUneAnnotation(a, { couleur: COULEURS[reglages.couleur].rvb }, 'Couleur changée (gardée pour les prochains).');
  } else if (cible.dataset.action === 'copier') {
    await copierTexte(a.extrait);
  } else if (cible.dataset.action === 'paragraphe') {
    await etendreAuParagraphe(a);
  } else if (cible.dataset.action === 'modifier-texte') {
    // Ouvre la retouche du texte surligné (le texte est modifié à la place, le surlignage reste)
    const [x1, y1, x2, y2] = a.rects[0];
    cacherFiche();
    choisir(null);
    choisirOutil('retouche');
    await retoucherAuPoint(a.page, (x1 + x2) / 2, (y1 + y2) / 2);
  } else if (cible.dataset.action === 'commenter') {
    await commenter(a);
  } else if (cible.dataset.action === 'supprimer') {
    await supprimerUneAnnotation(a);
  } else {
    cacherFiche();
    choisir(null);
  }
}

function planifierPlacement() {
  if (placementPrevu || !fiche || fiche.hidden) return;
  placementPrevu = true;
  requestAnimationFrame(() => {
    placementPrevu = false;
    placerFiche();
  });
}

/** Place la barre au-dessus du surlignage, ou en dessous s'il n'y a pas la place (poignées comprises). */
function placerFiche() {
  const a = annotationFiche;
  const div = a && divPage(a.page);
  const vue = a && viewportPage(a.page);
  if (!fiche || fiche.hidden || !div || !vue) return;
  const boite = div.getBoundingClientRect();
  const ecran = a.rects.map((r) => rectangleVersEcran(vue, r));
  const g = Math.min(...ecran.map((r) => r[0])) + boite.left;
  const d = Math.max(...ecran.map((r) => r[2])) + boite.left;
  const haut = Math.min(...ecran.map((r) => r[1])) + boite.top;
  const bas = Math.max(...ecran.map((r) => r[3])) + boite.top;
  const basse = document.querySelector('.barre-basse');
  const limiteBasse = (basse && basse.offsetHeight ? basse.getBoundingClientRect().top : window.innerHeight) - 8;
  if (bas < 60 || haut > limiteBasse) {
    fiche.style.visibility = 'hidden'; // le surlignage est sorti de l'écran
    return;
  }
  fiche.style.visibility = '';
  const l = fiche.offsetWidth;
  const h = fiche.offsetHeight;
  const x = Math.max(8, Math.min((g + d) / 2 - l / 2, window.innerWidth - l - 8));
  let y = haut - h - HAUTEUR_POIGNEES_IOS;
  if (y < 60) y = bas + HAUTEUR_POIGNEES_IOS + 6;
  fiche.style.left = `${x}px`;
  fiche.style.top = `${Math.max(8, Math.min(y, limiteBasse - h))}px`;
}
