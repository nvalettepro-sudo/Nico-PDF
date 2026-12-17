// Interface tactile (iPhone, iPad) :
//   - barre d'actions en bas (disposition compacte) : Pages · Chercher · Outils · Enregistrer ;
//   - menus « Outils » et « ⋯ » sous forme de feuilles glissantes ;
//   - panneau des pages et panneau de retouche / surlignage en feuilles glissantes (compacte) ;
//   - lecture plein écran : un toucher sur la page masque / affiche les barres.
// Les menus réutilisent les boutons existants de la barre d'outils (même comportement partout).
import { etat, on } from '../state.js';
import { disposition } from './disposition.js';
import { definirModeZoom } from '../pdf/render.js';
import { icone, placerIcones } from './icones.js';
import { notifier } from './dialogues.js';
import { choisirOnglet } from './panneau-gauche.js';
import { reglages } from './outil-surlignage.js';
import { VERSION } from '../version.js';

const $ = (id) => document.getElementById(id);

let voile;
let menuOutils;
let menuPlus;

// ---------- Feuilles glissantes ----------

/** Ouvre une feuille (menu ou panneau des pages). */
export function ouvrirFeuille(feuille) {
  fermerFeuilles();
  document.body.classList.remove('immersif');
  majMenu(feuille);
  feuille.classList.add('ouverte');
  voile.hidden = false;
}

/** Ferme les feuilles ouvertes (sauf le panneau de retouche, lié à l'outil actif). */
export function fermerFeuilles() {
  document.querySelectorAll('.feuille.ouverte').forEach((f) => f.classList.remove('ouverte', 'pleine'));
  if (voile) voile.hidden = true;
}

/**
 * Poignée de glissement : vers le haut = plein écran, vers le bas = fermer (ou réduire),
 * toucher = basculer.
 */
function ajouterPoignee(feuille, { surFermeture }) {
  // Idempotent : un outil qui remplit son panneau efface la poignée, on la remet à chaque fois
  if (feuille.querySelector(':scope > .poignee-feuille')) return;
  const poignee = document.createElement('div');
  poignee.className = 'poignee-feuille';
  poignee.setAttribute('role', 'button');
  poignee.setAttribute('aria-label', 'Agrandir ou réduire');
  feuille.prepend(poignee);
  let depart = null;
  poignee.addEventListener('pointerdown', (e) => {
    depart = e.clientY;
    poignee.setPointerCapture(e.pointerId);
  });
  poignee.addEventListener('pointermove', (e) => {
    if (depart === null) return;
    const dy = Math.max(0, e.clientY - depart);
    feuille.style.transform = dy ? `translateY(${dy}px)` : '';
  });
  poignee.addEventListener('pointerup', (e) => {
    if (depart === null) return;
    const dy = e.clientY - depart;
    depart = null;
    feuille.style.transform = '';
    if (dy > 60) surFermeture();
    else if (dy < -40) feuille.classList.add('pleine');
    else if (Math.abs(dy) < 6) {
      if (feuille.classList.contains('reduite')) feuille.classList.remove('reduite');
      else feuille.classList.toggle('pleine');
    }
  });
  poignee.addEventListener('pointercancel', () => {
    depart = null;
    feuille.style.transform = '';
  });
}

// ---------- Menus ----------

/**
 * Construit un menu en feuille. Chaque élément déclenche un bouton existant (cible)
 * ou une action ; son état (grisé, actif) est recopié à l'ouverture.
 */
function creerMenu(titre, sections, { version = false } = {}) {
  const feuille = document.createElement('div');
  feuille.className = 'feuille feuille-menu';
  feuille.setAttribute('role', 'dialog');
  feuille.setAttribute('aria-label', titre);
  // Le numéro de version (menu « Plus ») permet de savoir tout de suite quelle version est installée
  feuille.innerHTML = `<h2>${titre}${version ? `<span class="version-menu" title="Version installée">v${VERSION}</span>` : ''}</h2>${sections.map((s) => `
    <section${s.seulement ? ` data-seulement="${s.seulement}"` : ''}>
      <h3>${s.titre}</h3>
      <div class="elements-menu">${s.elements.map((el, i) => `
        <button class="element-menu" data-index="${i}" ${el.cible ? `data-cible="${el.cible}"` : ''} data-icone="${el.icone}">
          <span>${el.libelle}</span>
        </button>`).join('')}
      </div>
    </section>`).join('')}`;
  placerIcones(feuille);
  feuille.querySelectorAll('section').forEach((section, k) => {
    section.querySelectorAll('.element-menu').forEach((bouton) => {
      const element = sections[k].elements[Number(bouton.dataset.index)];
      bouton.addEventListener('click', () => {
        if (bouton.disabled) return;
        fermerFeuilles();
        if (element.action) element.action();
        else $(element.cible)?.click();
      });
    });
  });
  ajouterPoignee(feuille, { surFermeture: fermerFeuilles });
  document.body.append(feuille);
  return feuille;
}

/** Outil de surlignage en mode « zone » (rectangle tracé au doigt, pour les plans et les scans sans texte). */
function surlignerUneZone() {
  reglages.type = 'zone';
  $('outil-surlignage').click();
}

/** Ouvre la liste de tout ce qui a été ajouté au document (onglet « Modifs » du panneau des pages). */
function ouvrirListeModifications() {
  choisirOnglet('modifications');
  ouvrirFeuille($('panneau-gauche'));
}

/** Recopie l'état des boutons d'origine (grisé, outil actif) dans un menu. */
function majMenu(feuille) {
  feuille.querySelectorAll('.element-menu[data-cible]').forEach((bouton) => {
    const cible = $(bouton.dataset.cible);
    if (!cible) return;
    bouton.disabled = cible.disabled;
    bouton.classList.toggle('actif', cible.classList.contains('actif'));
  });
  feuille.querySelectorAll('.element-menu[data-mode]').forEach((bouton) => {
    bouton.classList.toggle('actif', bouton.dataset.mode === etat.modeAffichage);
  });
  feuille.querySelectorAll('[data-seulement]').forEach((section) => {
    section.hidden = section.dataset.seulement !== disposition();
  });
  // Sur iPhone, deux pages côte à côte sont illisibles : ce mode n'est pas proposé
  feuille.querySelectorAll('.element-menu[data-mode="double"]').forEach((bouton) => {
    bouton.hidden = disposition() === 'compacte';
  });
}

function choisirMode(mode) {
  const choix = $('choix-mode');
  choix.value = mode;
  choix.dispatchEvent(new Event('change'));
}

function construireMenus() {
  menuOutils = creerMenu('Outils', [
    {
      titre: 'Outils',
      elements: [
        { libelle: 'Lire et surligner', icone: 'curseur', cible: 'outil-selection' },
        { libelle: 'Surligner une zone (plan, scan)', icone: 'surligneur', action: surlignerUneZone },
        { libelle: 'Retouche du texte', icone: 'retouche', cible: 'outil-retouche' },
        { libelle: 'Capture de zone', icone: 'capture', cible: 'outil-capture' },
        { libelle: 'Organiser les pages', icone: 'grille', cible: 'btn-organiser' },
        { libelle: 'Mes surlignages', icone: 'bulle', action: ouvrirListeModifications },
      ],
    },
    {
      titre: 'Zoom',
      elements: [
        { libelle: 'Ajuster à la largeur', icone: 'largeur', action: () => definirModeZoom('largeur') },
        { libelle: 'Page entière', icone: 'document', action: () => definirModeZoom('page') },
      ],
    },
  ]);

  menuPlus = creerMenu('Plus', [
    {
      titre: 'Fichier',
      elements: [
        { libelle: 'Ouvrir un PDF', icone: 'ouvrir', cible: 'btn-ouvrir' },
        { libelle: 'Enregistrer sous…', icone: 'enregistrer-sous', cible: 'btn-enregistrer-sous' },
        { libelle: 'Version définitive…', icone: 'definitif', cible: 'btn-definitif' },
      ],
    },
    {
      titre: 'Zoom',
      seulement: 'tablette',
      elements: [
        { libelle: 'Ajuster à la largeur', icone: 'largeur', action: () => definirModeZoom('largeur') },
        { libelle: 'Page entière', icone: 'document', action: () => definirModeZoom('page') },
      ],
    },
    {
      titre: 'Affichage',
      elements: [
        { libelle: 'Défilement continu', icone: 'bas', action: () => choisirMode('continu') },
        { libelle: 'Page simple', icone: 'document', action: () => choisirMode('simple') },
        { libelle: 'Double page', icone: 'grille', action: () => choisirMode('double') },
        { libelle: 'Tourner l\'affichage', icone: 'rotation', cible: 'btn-rotation-vue' },
      ],
    },
    {
      titre: 'Apparence',
      elements: [
        { libelle: 'Thème clair / sombre', icone: 'lune', cible: 'btn-theme' },
        { libelle: 'Inverser les couleurs des pages', icone: 'inverser', cible: 'btn-inverser' },
      ],
    },
    {
      titre: 'Aide',
      elements: [{ libelle: 'À propos, fonctions et limites', icone: 'info', cible: 'btn-a-propos' }],
    },
  ], { version: true });
  // Repère les boutons de mode d'affichage pour afficher le mode actif
  const modes = ['continu', 'simple', 'double'];
  menuPlus.querySelectorAll('section')[2].querySelectorAll('.element-menu').forEach((b, i) => {
    if (modes[i]) b.dataset.mode = modes[i];
  });
}

// ---------- Astuce affichée une seule fois sur iPhone ----------

const CLE_ASTUCE = 'nicopdf.astuce-iphone';

/** Rappelle les gestes de base à la première ouverture d'un document sur iPhone. */
function montrerAstuce() {
  if (disposition() !== 'compacte') return;
  try {
    if (localStorage.getItem(CLE_ASTUCE)) return;
    localStorage.setItem(CLE_ASTUCE, '1');
  } catch {
    return; // stockage indisponible : pas d'astuce répétée à chaque ouverture
  }
  // Décalée : le message « Fichier reçu » est affiché en même temps à l'ouverture
  setTimeout(() => notifier('Astuce : touchez « Pages » pour choisir une page, pincez pour zoomer.', 'info', 7000), 4500);
}

// ---------- Initialisation ----------

export function initInterfaceTactile() {
  voile = $('voile-feuille');
  voile.addEventListener('click', fermerFeuilles);
  construireMenus();

  // Bouton « ⋯ » de la barre du haut
  $('btn-plus').addEventListener('click', () => ouvrirFeuille(menuPlus));

  // Barre du bas
  $('barre-basse').addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (!action) return;
    if (action === 'pages') ouvrirFeuille($('panneau-gauche'));
    else if (action === 'chercher') $('btn-rechercher').click();
    else if (action === 'outils') ouvrirFeuille(menuOutils);
    else if (action === 'enregistrer') $('btn-enregistrer').click();
  });

  // Panneau des pages : feuille glissante en disposition compacte
  const panneauGauche = $('panneau-gauche');
  panneauGauche.classList.add('feuille');
  ajouterPoignee(panneauGauche, { surFermeture: fermerFeuilles });
  panneauGauche.addEventListener('click', (e) => {
    if (disposition() === 'compacte' && e.target.closest('.miniature, .titre-signet, .modif-corps')) setTimeout(fermerFeuilles, 150);
  });

  // Panneau droit (retouche, surlignage) : feuille qui se réduit au lieu de se fermer
  const panneauDroit = $('panneau-droit');
  panneauDroit.classList.add('feuille', 'feuille-outil');
  // Poignée de glissement et bouton ✕ « Terminer » : à remettre chaque fois que le panneau est reconstruit
  const equiper = () => {
    ajouterPoignee(panneauDroit, { surFermeture: () => panneauDroit.classList.add('reduite') });
    const contenu = panneauDroit.querySelector('.retouche, .panneau-surlignage');
    const fermer = panneauDroit.querySelector(':scope > .fermer-outil');
    if (contenu && !fermer) {
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'fermer-outil btn-icone';
      bouton.title = 'Terminer et revenir à la lecture';
      bouton.setAttribute('aria-label', 'Terminer et revenir à la lecture');
      bouton.innerHTML = icone('fermer');
      bouton.addEventListener('click', () => $('outil-selection').click());
      panneauDroit.prepend(bouton);
    } else if (!contenu && fermer) {
      fermer.remove();
    }
  };
  equiper();
  // Dès qu'un formulaire s'affiche (texte touché), la feuille se déplie
  new MutationObserver(() => {
    equiper();
    if (panneauDroit.querySelector('form:not([hidden])')) panneauDroit.classList.remove('reduite');
  }).observe(panneauDroit, { subtree: true, attributes: true, attributeFilter: ['hidden'], childList: true });

  on('outil', () => {
    panneauDroit.classList.remove('reduite', 'pleine');
    document.body.classList.remove('immersif');
  });

  // Lecture plein écran : un toucher sur la page masque / affiche les barres (iPhone)
  // Un toucher qui ouvre ou ferme la barre d'un surlignage ne doit pas, en plus, masquer les barres.
  let derniereFiche = 0;
  on('fiche-annotation', () => { derniereFiche = Date.now(); });
  let choisieAvant = null;
  on('annotation-choisie', (a) => {
    if (a || choisieAvant) derniereFiche = Date.now(); // un surlignage vient d'être choisi ou relâché
    choisieAvant = a;
  });
  on('toucher-page', () => {
    if (disposition() !== 'compacte') return;
    if (document.querySelector('.feuille.ouverte')) return fermerFeuilles();
    if (Date.now() - derniereFiche < 800 || document.querySelector('.fiche-annotation:not([hidden])')) return;
    // Le texte reste exactement où il est : on compense le déplacement du haut de la zone de lecture
    const zone = document.getElementById('visionneuse');
    const avant = zone.getBoundingClientRect().top;
    document.body.classList.toggle('immersif');
    zone.scrollTop += zone.getBoundingClientRect().top - avant;
  });
  // Sur iPhone, on revient au défilement continu si le mode « double page » était actif (rotation, fenêtre redimensionnée)
  const eviterDoublePage = () => {
    if (disposition() === 'compacte' && etat.modeAffichage === 'double') choisirMode('continu');
  };
  on('document', ({ nouveau }) => {
    document.body.classList.remove('immersif');
    eviterDoublePage();
    if (nouveau) montrerAstuce();
  });
  on('disposition', () => {
    fermerFeuilles();
    document.body.classList.remove('immersif');
    eviterDoublePage();
  });

  // La barre de recherche et les dialogues font sortir du plein écran
  $('btn-rechercher').addEventListener('click', () => document.body.classList.remove('immersif'));
  // Icône du bouton « ⋯ »
  $('btn-plus').innerHTML = icone('plus-menu');
}
