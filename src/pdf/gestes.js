// Gestes tactiles sur la zone des pages (iPhone, iPad) :
//   - pincer : zoom (aperçu fluide pendant le geste, puis pages redessinées nettes) ;
//   - double toucher : zoom sur l'endroit touché, puis retour à « ajuster à la largeur » ;
//   - balayer à gauche / à droite : page suivante / précédente en mode « page simple » ;
//   - appui prolongé (environ 1,2 s) sur du texte : événement « maintien-texte » (surligner le paragraphe) ;
//   - toucher simple (disposition compacte) : afficher / masquer les barres (lecture plein écran).
// Le défilement au doigt et l'appui long (sélection du texte) restent ceux du système.
import { etat, emit } from '../state.js';
import {
  definirZoomAutour, apercuZoom, finApercuZoom, definirModeZoom, allerPage,
} from './render.js';

const DELAI_DOUBLE = 300; // ms entre deux touchers pour un double toucher
const BORD_PROTEGE = 30; // px : le bord gauche sert au « retour » de Safari
const DELAI_MAINTIEN = 1200; // ms : appui prolongé qui étend le surlignage au paragraphe

const distance = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
const milieu = (a, b) => [(a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2];
const interactif = (cible) => cible?.closest?.('button, a, input, textarea, select, [role="button"], .calque-annot *, .barre-selection');

export function initGestes(visionneuse) {
  let pincement = null; // { distance0, zoom0, cx, cy, facteur }
  let toucher = null; // { x, y, t, bouge, cible }
  let dernierToucher = null; // { x, y, t }
  let attenteSimple = null;
  let maintien = null; // minuteur de l'appui prolongé
  const annulerMaintien = () => { clearTimeout(maintien); maintien = null; };

  visionneuse.addEventListener('touchstart', (e) => {
    if (!etat.pdf) return;
    if (e.touches.length === 2) {
      annulerMaintien();
      clearTimeout(attenteSimple);
      toucher = null;
      const [a, b] = e.touches;
      const [cx, cy] = milieu(a, b);
      pincement = { distance0: distance(a, b) || 1, zoom0: etat.zoom, cx, cy, facteur: 1 };
      e.preventDefault();
    } else if (e.touches.length === 1 && !pincement) {
      const t = e.touches[0];
      toucher = { x: t.clientX, y: t.clientY, t: Date.now(), bouge: false, cible: e.target };
      annulerMaintien();
      if (e.target.closest?.('.textLayer, .calque-annot') && !interactif(e.target)) {
        maintien = setTimeout(() => {
          maintien = null;
          if (toucher && !toucher.bouge) emit('maintien-texte', { x: toucher.x, y: toucher.y });
        }, DELAI_MAINTIEN);
      }
    } else {
      annulerMaintien();
      toucher = null;
    }
  }, { passive: false });

  visionneuse.addEventListener('touchmove', (e) => {
    if (pincement && e.touches.length === 2) {
      e.preventDefault();
      const [a, b] = e.touches;
      const facteur = distance(a, b) / pincement.distance0;
      // Limites du zoom (10 % à 800 %)
      pincement.facteur = Math.min(8 / pincement.zoom0, Math.max(0.1 / pincement.zoom0, facteur));
      apercuZoom(pincement.facteur, pincement.cx, pincement.cy);
    } else if (toucher && e.touches.length === 1) {
      const t = e.touches[0];
      if (Math.hypot(t.clientX - toucher.x, t.clientY - toucher.y) > 10) {
        toucher.bouge = true;
        annulerMaintien();
      }
    }
  }, { passive: false });

  const finPincement = () => {
    const p = pincement;
    pincement = null;
    finApercuZoom();
    if (Math.abs(p.facteur - 1) > 0.02) definirZoomAutour(p.zoom0 * p.facteur, p.cx, p.cy);
  };

  visionneuse.addEventListener('touchend', (e) => {
    annulerMaintien();
    if (pincement) {
      if (e.touches.length < 2) finPincement();
      toucher = null;
      return;
    }
    if (!toucher || e.changedTouches.length !== 1) return;
    const fin = e.changedTouches[0];
    const t0 = toucher;
    toucher = null;
    const duree = Date.now() - t0.t;
    const dx = fin.clientX - t0.x;
    const dy = fin.clientY - t0.y;

    // Balayage horizontal : page suivante / précédente (mode page simple, page non agrandie)
    if (t0.bouge) {
      const pageTientEnLargeur = visionneuse.scrollWidth <= visionneuse.clientWidth + 2;
      if (etat.modeAffichage === 'simple' && pageTientEnLargeur && duree < 600
        && Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy) && t0.x > BORD_PROTEGE) {
        allerPage(etat.pageCourante + (dx < 0 ? 1 : -1));
      }
      return;
    }
    if (duree > 350 || interactif(t0.cible)) return; // appui long : laissé au système (sélection)

    const maintenant = Date.now();
    if (dernierToucher && maintenant - dernierToucher.t < DELAI_DOUBLE
      && Math.hypot(fin.clientX - dernierToucher.x, fin.clientY - dernierToucher.y) < 40) {
      // Double toucher
      clearTimeout(attenteSimple);
      dernierToucher = null;
      if (etat.outil !== 'selection' && etat.outil !== 'capture') return;
      e.preventDefault();
      // Déjà agrandi : retour à « ajuster à la largeur » ; sinon agrandissement sur le point touché
      if (etat.modeZoom === 'libre') definirModeZoom('largeur');
      else definirZoomAutour(Math.max(etat.zoom * 2.5, 1.5), fin.clientX, fin.clientY);
      return;
    }
    dernierToucher = { x: fin.clientX, y: fin.clientY, t: maintenant };
    clearTimeout(attenteSimple);
    attenteSimple = setTimeout(() => {
      dernierToucher = null;
      // Toucher simple : bascule de la lecture plein écran (seulement en lecture, sans sélection en cours)
      if (etat.outil === 'selection' && window.getSelection()?.isCollapsed !== false) emit('toucher-page', { x: fin.clientX, y: fin.clientY });
    }, DELAI_DOUBLE);
  }, { passive: false });

  visionneuse.addEventListener('touchcancel', () => {
    annulerMaintien();
    if (pincement) finPincement();
    toucher = null;
  });
}
