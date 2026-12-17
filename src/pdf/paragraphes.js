// Détection de paragraphes dans le texte d'une page.
// Un PDF ne contient pas de paragraphes, seulement des morceaux de texte placés par leur position.
// On les devine à partir de la mise en page :
//   1. les morceaux de texte sont regroupés en lignes (même hauteur, côte à côte) ;
//   2. une ligne appartient au même paragraphe que celle qui la précède si l'interligne est normal,
//      si la taille du texte ne change pas, si elle n'est pas une puce ni un retrait de première ligne,
//      et si elle se trouve dans la même colonne.
// Un paragraphe ne traverse jamais deux pages (la détection se fait page par page).

// Puce (le symbole peut être collé au texte) ou numérotation suivie d'une espace
const PUCE = /^\s*(?:[•▪■●◦‣▫○◼]|(?:[*–—-]|\d{1,3}[.)]|[a-zA-Z][.)])\s)/u;

/** Morceaux de texte d'une page, avec leur boîte à l'écran. */
function morceaux(page) {
  const liste = [];
  for (const span of page.querySelectorAll('.textLayer span')) {
    const noeud = span.firstChild;
    if (!noeud || noeud.nodeType !== Node.TEXT_NODE || span.childNodes.length !== 1) continue;
    if (!noeud.textContent.trim()) continue;
    const r = span.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    liste.push({
      span, noeud, g: r.left, d: r.right, h: r.top, b: r.bottom,
    });
  }
  return liste;
}

// Une puce ou un numéro seul (le texte qui suit est souvent loin à droite, mais fait partie de la même ligne)
const PUCE_SEULE = /^\s*(?:[•▪■●◦‣▫○◼*–—-]|\d{1,3}[.)]|[a-zA-Z][.)])\s*$/u;

const recouvrementVertical = (a, b) => Math.min(a.b, b.b) - Math.max(a.h, b.h);
const ecartHorizontal = (a, b) => Math.max(b.g - a.d, a.g - b.d);

/** Regroupe les morceaux en lignes (une ligne = morceaux côte à côte à la même hauteur). */
function lignes(liste) {
  const tries = [...liste].sort((a, b) => (a.h + a.b) / 2 - (b.h + b.b) / 2 || a.g - b.g);
  const resultat = [];
  for (const m of tries) {
    let meilleure = null;
    let ecart = Infinity;
    for (const l of resultat) {
      if (recouvrementVertical(l, m) < 0.5 * Math.min(l.b - l.h, m.b - m.h)) continue;
      const e = ecartHorizontal(l, m);
      // Deux morceaux très éloignés (deux colonnes) ne forment pas une ligne ; une puce seule est plus tolérée
      const avecPuce = PUCE_SEULE.test(m.noeud.textContent)
        || (l.morceaux.length === 1 && PUCE_SEULE.test(l.morceaux[0].noeud.textContent));
      if (e > (avecPuce ? 6 : 0.8) * Math.max(l.b - l.h, m.b - m.h)) continue;
      if (e < ecart) {
        ecart = e;
        meilleure = l;
      }
    }
    if (meilleure) {
      meilleure.morceaux.push(m);
      meilleure.g = Math.min(meilleure.g, m.g);
      meilleure.d = Math.max(meilleure.d, m.d);
      meilleure.h = Math.min(meilleure.h, m.h);
      meilleure.b = Math.max(meilleure.b, m.b);
    } else {
      resultat.push({
        morceaux: [m], g: m.g, d: m.d, h: m.h, b: m.b,
      });
    }
  }
  for (const l of resultat) {
    l.morceaux.sort((a, b) => a.g - b.g);
    l.hauteur = l.b - l.h; // taille du texte (approchée)
    l.centre = (l.h + l.b) / 2;
    l.texte = l.morceaux.map((m) => m.noeud.textContent).join('');
  }
  return resultat;
}

/** Ligne située juste sous (sens +1) ou juste au-dessus (sens -1) de la ligne donnée, dans la même colonne. */
function voisine(courante, toutes, sens) {
  let meilleure = null;
  let distance = Infinity;
  for (const l of toutes) {
    if (l === courante) continue;
    const d = (l.centre - courante.centre) * sens;
    if (d <= 0.3 * courante.hauteur) continue;
    const communs = Math.min(courante.d, l.d) - Math.max(courante.g, l.g);
    const petite = Math.min(courante.d - courante.g, l.d - l.g);
    // Même colonne : les deux lignes se recouvrent horizontalement (ou démarrent à peu près au même endroit)
    const memeColonne = communs > 0.3 * petite || Math.abs(l.g - courante.g) < 1.5 * courante.hauteur;
    if (!memeColonne) continue;
    if (d < distance) {
      distance = d;
      meilleure = l;
    }
  }
  return meilleure;
}

/** Rapport interligne / taille du texte le plus courant sur la page (l'interligne « normal »). */
function interligneNormal(toutes) {
  const rapports = [];
  for (const l of toutes) {
    const suivante = voisine(l, toutes, 1);
    if (!suivante) continue;
    const taille = Math.max(l.hauteur, suivante.hauteur);
    if (Math.min(l.hauteur, suivante.hauteur) / taille < 0.85) continue;
    const r = (suivante.centre - l.centre) / taille;
    if (r > 0.8 && r < 2.5) rapports.push(r);
  }
  if (rapports.length < 3) return 1.25;
  rapports.sort((a, b) => a - b);
  return Math.min(1.5, Math.max(0.9, rapports[Math.floor(rapports.length / 2)]));
}

/** Vrai si la ligne b continue le paragraphe de la ligne a (b est située sous a). */
function continue_(a, b, normal) {
  const taille = Math.max(a.hauteur, b.hauteur);
  if (Math.min(a.hauteur, b.hauteur) / taille < 0.82) return false; // titre / changement de taille
  const rapport = (b.centre - a.centre) / taille;
  if (rapport > normal * 1.3 + 0.05) return false; // vide plus grand que l'interligne normal
  if (PUCE.test(b.texte)) return false; // nouvelle puce ou nouvel élément numéroté
  // Retrait de première ligne : b démarre nettement plus à droite que a (sauf pour la suite d'une puce, décalée par nature)
  if (!PUCE.test(a.texte) && b.g - a.g > 0.8 * taille) return false;
  return true;
}

/**
 * Morceaux de texte du paragraphe qui contient le morceau donné.
 * @param {HTMLElement} page élément .page
 * @param {HTMLElement} span morceau de texte de départ (un <span> du calque de texte de cette page)
 * @returns {{ noeuds: Text[], lignes: number }|null} nœuds de texte dans l'ordre de lecture
 */
export function paragrapheDuMorceau(page, span) {
  const liste = morceaux(page);
  const depart = liste.find((m) => m.span === span);
  if (!depart) return null;
  const toutes = lignes(liste);
  const ligne = toutes.find((l) => l.morceaux.includes(depart));
  if (!ligne) return null;
  const normal = interligneNormal(toutes);
  const paragraphe = [ligne];
  // Vers le haut
  for (let l = ligne; ;) {
    const avant = voisine(l, toutes, -1);
    if (!avant || paragraphe.includes(avant) || !continue_(avant, l, normal)) break;
    paragraphe.unshift(avant);
    l = avant;
  }
  // Vers le bas
  for (let l = ligne; ;) {
    const apres = voisine(l, toutes, 1);
    if (!apres || paragraphe.includes(apres) || !continue_(l, apres, normal)) break;
    paragraphe.push(apres);
    l = apres;
  }
  return {
    noeuds: paragraphe.flatMap((l) => l.morceaux.map((m) => m.noeud)),
    lignes: paragraphe.length,
  };
}

/** Morceau de texte de la page situé sous un point de l'écran (exact : sans le « test de survol » du navigateur). */
export function morceauAuPoint(page, x, y) {
  let meilleur = null;
  let ecart = Infinity;
  for (const m of morceaux(page)) {
    if (y < m.h - 2 || y > m.b + 2) continue;
    const e = Math.max(m.g - x, x - m.d, 0);
    if (e < ecart) {
      ecart = e;
      meilleur = m;
    }
  }
  return meilleur && ecart <= 6 ? meilleur.span : null;
}
