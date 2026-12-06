// Démarrage de l'application Nico PDF.
import './styles/base.css';
import './styles/visionneuse.css';
import './styles/composants.css';
import './styles/tactile.css';

import { etat, on } from './state.js';
import { ouvrir } from './document.js';
import { initVisionneuse } from './pdf/render.js';
import { lireDepot } from './pdf/save.js';
import { placerIcones } from './ui/icones.js';
import { initTheme } from './ui/theme.js';
import { initPanneauGauche, construirePanneau } from './ui/panneau-gauche.js';
import { initRecherche } from './ui/recherche.js';
import { initCapture } from './ui/capture.js';
import { initOrganiser } from './ui/organiser.js';
import { initBarreOutils } from './ui/barre-outils.js';
import { initRetouche } from './ui/panneau-retouche.js';
import { initModifications } from './modifications.js';
import { initSurlignage } from './ui/outil-surlignage.js';
import { initPalette } from './ui/palette-modifications.js';
import { initBarreSelection } from './ui/barre-selection.js';
import { initPoignees } from './ui/poignees.js';
import { signalerErreur, notifier } from './ui/dialogues.js';
import { initDisposition } from './ui/disposition.js';
import { initInterfaceTactile } from './ui/interface-tactile.js';
import { initBarreAdaptative } from './ui/barre-adaptative.js';
import { initGestes } from './pdf/gestes.js';

function demarrer() {
  initDisposition(); // iPhone / iPad / ordinateur : avant tout le reste
  placerIcones();
  const visionneuse = document.getElementById('visionneuse');
  initVisionneuse(visionneuse);
  initGestes(visionneuse);
  initTheme();
  initPanneauGauche();
  initRecherche();
  initCapture(visionneuse);
  initOrganiser();
  initRetouche(visionneuse);
  initModifications();
  initSurlignage(visionneuse);
  initPalette();
  initBarreSelection(visionneuse);
  initPoignees(visionneuse);
  initBarreOutils();
  initInterfaceTactile();
  initBarreAdaptative();

  // Le panneau des miniatures suit le document
  on('document', ({ nouveau }) => construirePanneau(etat.pdf, { garderOnglet: !nouveau }));

  activerGlisserDeposer();

  // Prévient avant de fermer l'onglet si des modifications ne sont pas enregistrées
  window.addEventListener('beforeunload', (e) => {
    if (etat.modifie) e.preventDefault();
  });
}

/** Ouvrir un PDF en le glissant n'importe où dans la fenêtre. */
function activerGlisserDeposer() {
  const voile = document.getElementById('depot');
  let compteur = 0;
  const contientFichier = (e) => [...(e.dataTransfer?.types ?? [])].includes('Files');

  window.addEventListener('dragenter', (e) => {
    if (!contientFichier(e)) return;
    compteur++;
    voile.hidden = false;
  });
  window.addEventListener('dragleave', (e) => {
    if (!contientFichier(e)) return;
    compteur = Math.max(0, compteur - 1);
    if (!compteur) voile.hidden = true;
  });
  window.addEventListener('dragover', (e) => {
    if (contientFichier(e)) e.preventDefault();
  });
  window.addEventListener('drop', async (e) => {
    if (!contientFichier(e)) return;
    e.preventDefault();
    compteur = 0;
    voile.hidden = true;
    try {
      const fichier = await lireDepot(e.dataTransfer);
      if (!fichier) return;
      if (!/\.pdf$/i.test(fichier.nom) && !estUnPdf(fichier.octets)) {
        signalerErreur(new Error('seuls les fichiers PDF sont acceptés'), `« ${fichier.nom} » ignoré`);
        return;
      }
      await ouvrir(fichier);
    } catch (erreur) {
      signalerErreur(erreur, 'Impossible de lire le fichier déposé');
    }
  });
}

/** Vérifie la signature « %PDF » au début du fichier. */
function estUnPdf(octets) {
  return String.fromCharCode(...octets.slice(0, 1024)).includes('%PDF');
}

/**
 * Application installable (écran d'accueil iPhone / iPad) : enregistre le service worker
 * qui garde une copie de l'application pour le hors connexion (version publiée seulement).
 */
function activerHorsConnexion() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const dejaControle = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.register('./sw.js').catch((erreur) => console.warn('Hors connexion indisponible', erreur));
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (dejaControle) notifier('Nouvelle version de Nico PDF installée : rechargez la page pour l\'utiliser.', 'info', 8000);
  });
}

demarrer();
activerHorsConnexion();
