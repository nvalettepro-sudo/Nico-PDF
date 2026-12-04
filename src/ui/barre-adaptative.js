// Barre d'outils adaptative (ordinateur) : si la fenêtre est trop étroite, la barre se réduit
// par étapes jusqu'à tenir en largeur, pour que les boutons importants (recherche, ⓘ…) restent toujours visibles.
// Étapes, dans l'ordre :
//   1. « sans-marque »   : le nom « Nico PDF » disparaît ;
//   2. « sans-libelles » : les boutons d'outils n'affichent plus que leur icône ;
//   3. « reduite »       : thème, inversion, rotation, mode d'affichage, enregistrer sous et version définitive
//                          passent dans le menu « ⋯ » ;
//   4. « minimale »      : zoom −/+ et page précédente / suivante disparaissent aussi (le zoom reste dans la liste).
// Sur iPhone et iPad, les dispositions « compacte » et « tablette » gèrent déjà leur barre : rien à faire ici.
import { on } from '../state.js';
import { disposition } from './disposition.js';

const ETAPES = ['sans-marque', 'sans-libelles', 'reduite', 'minimale'];

let barre;
let planifie = false;

/** Tous les boutons tiennent-ils dans la largeur visible ? */
const tient = () => barre.scrollWidth <= barre.clientWidth + 1;

/** Réduit la barre juste ce qu'il faut. */
export function ajusterBarre() {
  planifie = false;
  barre.classList.remove(...ETAPES);
  if (disposition() !== 'bureau') return;
  for (const etape of ETAPES) {
    if (tient()) break;
    barre.classList.add(etape);
  }
}

/** Demande un ajustement au prochain affichage (plusieurs demandes = un seul calcul). */
function planifier() {
  if (planifie) return;
  planifie = true;
  requestAnimationFrame(ajusterBarre);
}

export function initBarreAdaptative() {
  barre = document.getElementById('barre-outils');
  window.addEventListener('resize', planifier);
  // Le contenu de la barre change avec le document (numéro de page, zoom, état des boutons)
  for (const evenement of ['disposition', 'document', 'zoom', 'modifie']) on(evenement, planifier);
  // Les polices et les icônes modifient la largeur des boutons après le premier affichage
  document.fonts?.ready.then(planifier);
  window.addEventListener('load', planifier);
  ajusterBarre();
}
