// Surligner un paragraphe entier (iPhone / iPad).
//   - Bouton ¶ de la barre d'actions d'un surlignage : l'étend au paragraphe (un second appui revient en arrière).
//   - Appui prolongé : le mot se surligne comme d'habitude, puis, si le doigt reste posé, tout le paragraphe.
// Le résultat est un surlignage ordinaire : poignées, ◀ ▶, couleur et commentaire fonctionnent comme d'habitude.
import { etat, on } from '../state.js';
import { divPage, viewportPage, rectangleVersEcran } from '../pdf/render.js';
import { paragrapheDuMorceau, morceauAuPoint } from '../pdf/paragraphes.js';
import { annotationSousLePoint, modifierUneAnnotation } from '../modifications.js';
import {
  rectsDesPlages, fusionnerParLigne, versPdf, surlignerPlages, reglages,
} from './outil-surlignage.js';
import { notifier } from './dialogues.js';
import { retrancher } from './exclusion.js';
import { estTactile } from './disposition.js';

const avantParagraphe = new Map(); // référence du surlignage -> rectangles avant l'extension (pour revenir en arrière)

export function initParagraphe() {
  on('maintien-texte', ({ x, y } = {}) => {
    if (!estTactile() || !etat.pdf || etat.lectureSeule) return;
    if (!['selection', 'surlignage'].includes(etat.outil)) return;
    if (etat.outil === 'surlignage' && reglages.type === 'zone') return;
    if (document.querySelector('dialog[open]')) return;
    surlignerParagrapheAuPoint(x, y);
  });
  on('document', ({ nouveau } = {}) => {
    if (nouveau) avantParagraphe.clear();
  });
}

const plagesDe = (noeuds) => noeuds.map((noeud) => {
  const plage = document.createRange();
  plage.selectNodeContents(noeud);
  return plage;
});

/** Rectangles PDF (fusionnés par ligne) d'une liste de nœuds de texte de la page n. */
function rectsPdf(n, noeuds, refIgnoree = null) {
  const rects = rectsDesPlages(plagesDe(noeuds)).get(n) ?? [];
  // Les parties déjà surlignées par un autre surlignage restent à lui
  return retrancher(n, fusionnerParLigne(rects), refIgnoree).map((r) => versPdf(n, r));
}

/** Vrai si deux listes de rectangles PDF sont les mêmes (à 1,5 point près). */
function memeRects(a, b) {
  return a.length === b.length && a.every((r, i) => r.every((v, k) => Math.abs(v - b[i][k]) < 1.5));
}

/** Étend un surlignage au paragraphe qui le contient ; un second appel revient au surlignage d'origine. */
export async function etendreAuParagraphe(a) {
  const page = divPage(a.page);
  const vue = viewportPage(a.page);
  if (!page || !vue || !a.rects.length) return false;
  const boite = page.getBoundingClientRect();
  // Point de départ : le centre du premier rectangle du surlignage
  const [g, h, d, b] = rectangleVersEcran(vue, a.rects[0]);
  const span = morceauAuPoint(page, boite.left + (g + d) / 2, boite.top + (h + b) / 2);
  const paragraphe = span && paragrapheDuMorceau(page, span);
  if (!paragraphe) {
    notifier('Aucun paragraphe de texte à cet endroit.', 'attention');
    return false;
  }
  const nouveaux = rectsPdf(a.page, paragraphe.noeuds, a.ref);
  if (!nouveaux.length) return false;
  if (memeRects(a.rects, nouveaux)) {
    const origine = avantParagraphe.get(a.ref);
    if (!origine) {
      notifier('Ce surlignage couvre déjà le paragraphe entier.', 'attention');
      return false;
    }
    avantParagraphe.delete(a.ref);
    return modifierUneAnnotation(a, { rects: origine }, 'Retour au surlignage d\'origine.');
  }
  avantParagraphe.set(a.ref, a.rects);
  return modifierUneAnnotation(a, { rects: nouveaux }, 'Surlignage étendu au paragraphe.');
}

/** Appui prolongé en (x, y) : étend le surlignage touché, ou surligne le paragraphe s'il n'y en a pas encore. */
async function surlignerParagrapheAuPoint(x, y) {
  const page = document.elementFromPoint(x, y)?.closest('.page');
  if (!page) return;
  const n = Number(page.dataset.page);
  const vue = viewportPage(n);
  if (!vue) return;
  const boite = page.getBoundingClientRect();
  const [px, py] = vue.convertToPdfPoint(x - boite.left, y - boite.top);
  const existante = annotationSousLePoint(n, px, py, 18 / etat.zoom);
  navigator.vibrate?.(12);
  if (existante) {
    // Le mot vient d'être surligné par l'appui long : on l'étend (sans revenir en arrière si c'est déjà fait)
    if (!avantParagraphe.has(existante.ref)) await etendreAuParagraphe(existante);
    return;
  }
  const span = morceauAuPoint(page, x, y);
  const paragraphe = span && paragrapheDuMorceau(page, span);
  if (!paragraphe) return;
  window.getSelection()?.removeAllRanges();
  await surlignerPlages(plagesDe(paragraphe.noeuds), { type: 'surligner', couleur: reglages.couleur });
}
