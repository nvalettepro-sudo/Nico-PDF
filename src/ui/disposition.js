// Choix automatique de la disposition de l'interface, selon la largeur de la fenêtre
// et le type de pointeur (jamais selon le nom de l'appareil : Safari sur iPad se présente comme un Mac).
//   - « compacte » : écran étroit (iPhone, iPad en écran partagé étroit) ;
//   - « tablette » : écran tactile assez large (iPad en plein écran) ;
//   - « bureau »   : souris ou trackpad (PC, Mac).
// La disposition est écrite dans <html data-disposition="…"> : les styles s'y adaptent.
import { emit } from '../state.js';

// Largeur (en pixels CSS) sous laquelle l'interface compacte prend le relais.
// Souris : la barre d'outils de l'ordinateur, réduite au minimum, a besoin d'environ 890 px.
const LARGEUR_COMPACTE_TACTILE = 700;
const LARGEUR_COMPACTE_SOURIS = 960;

const tactile = matchMedia('(pointer: coarse)');

/** Le pointeur principal est-il un doigt (ou un crayon) ? */
export function estTactile() {
  return tactile.matches;
}

/** Disposition actuelle : 'compacte' | 'tablette' | 'bureau'. */
export function disposition() {
  return document.documentElement.dataset.disposition || 'bureau';
}

function calculer() {
  const largeur = window.innerWidth;
  if (largeur < (tactile.matches ? LARGEUR_COMPACTE_TACTILE : LARGEUR_COMPACTE_SOURIS)) return 'compacte';
  return tactile.matches ? 'tablette' : 'bureau';
}

function appliquer() {
  const nouvelle = calculer();
  const html = document.documentElement;
  html.classList.toggle('tactile', tactile.matches);
  if (html.dataset.disposition === nouvelle) return;
  html.dataset.disposition = nouvelle;
  emit('disposition', nouvelle);
}

/**
 * Hauteur du clavier virtuel : sur iPhone / iPad, il recouvre le bas de la page sans la réduire.
 * On l'expose en variable CSS (--clavier) pour remonter les feuilles au-dessus du clavier.
 */
function suivreClavier() {
  const vv = window.visualViewport;
  if (!vv) return;
  const maj = () => {
    const clavier = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    document.documentElement.style.setProperty('--clavier', `${Math.round(clavier)}px`);
    document.documentElement.classList.toggle('clavier-ouvert', clavier > 80);
  };
  vv.addEventListener('resize', maj);
  vv.addEventListener('scroll', maj);
  maj();
}

export function initDisposition() {
  appliquer();
  window.addEventListener('resize', appliquer);
  tactile.addEventListener('change', appliquer);
  suivreClavier();
  // Safari (iPhone, iPad) : empêche le zoom de toute l'interface par pincement ;
  // le zoom du document est géré par Nico PDF (voir pdf/gestes.js).
  for (const type of ['gesturestart', 'gesturechange']) {
    document.addEventListener(type, (e) => e.preventDefault(), { passive: false });
  }
}
