// Un texte ne peut appartenir qu'à un seul surlignage : pas de recouvrement.
// - limiterPosition : arrête le bout qu'on déplace (poignée, flèches ◀ ▶) devant le surlignage voisin.
// - retrancher : retire d'un nouveau surlignage (sélection, paragraphe) les parties déjà surlignées.
import { viewportPage, rectangleVersEcran, divPage } from '../pdf/render.js';
import { annotationsDeLaPage } from '../modifications.js';

/** Rectangles (pixels de la page) des autres surlignages de texte de la page. Les zones ne comptent pas. */
function autresRects(n, refIgnoree) {
  const vue = viewportPage(n);
  if (!vue) return [];
  const rects = [];
  for (const a of annotationsDeLaPage(n)) {
    if (a.zone || a.ref === refIgnoree) continue;
    for (const r of a.rects) {
      const [g, h, d, b] = rectangleVersEcran(vue, r);
      rects.push({
        g, h, d, b,
      });
    }
  }
  return rects;
}

/** Vrai s'il existe, sur cette page, un autre surlignage de texte. */
export function aDesVoisins(n, refIgnoree) {
  return autresRects(n, refIgnoree).length > 0;
}

/**
 * Retire des rectangles (pixels de la page) les parties déjà couvertes par un autre surlignage.
 * @returns {Array<{g:number,h:number,d:number,b:number}>} rectangles restants (peut être vide)
 */
export function retrancher(n, rects, refIgnoree) {
  const autres = autresRects(n, refIgnoree);
  if (!autres.length) return rects;
  let restes = rects;
  const memeLigne = (r, o) => Math.min(r.b, o.b) - Math.max(r.h, o.h) > 0.5 * Math.min(r.b - r.h, o.b - o.h);
  for (const o of autres) {
    const suivants = [];
    for (const r of restes) {
      const recouvrement = Math.min(r.b, o.b) - Math.max(r.h, o.h);
      const hauteur = Math.min(r.b - r.h, o.b - o.h);
      if (recouvrement <= 0.5 * hauteur || o.d <= r.g || o.g >= r.d) {
        suivants.push(r);
        continue;
      }
      if (o.g > r.g) suivants.push({ ...r, d: o.g });
      if (o.d < r.d) suivants.push({ ...r, g: o.d });
    }
    restes = suivants;
  }
  restes = restes.filter((r) => r.d - r.g >= 1.5);
  // Ce que le surlignage modifié couvre déjà lui reste acquis, même s'il chevauche un voisin (anciens doublons) :
  // il ne doit jamais rétrécir quand on l'étend.
  const propres = refIgnoree == null ? [] : rectsPropres(n, refIgnoree);
  for (const r of rects) {
    for (const o of propres) {
      if (!memeLigne(r, o)) continue;
      const g = Math.max(r.g, o.g);
      const d = Math.min(r.d, o.d);
      if (d - g >= 1.5) restes.push({ ...r, g, d });
    }
  }
  return fusionnerParLigneSimple(restes);
}

/** Fusionne les morceaux d'une même ligne qui se touchent ou se chevauchent. */
function fusionnerParLigneSimple(rects) {
  const triees = [...rects].sort((r1, r2) => ((Math.abs(r1.h - r2.h) > 0.5 * Math.min(r1.b - r1.h, r2.b - r2.h)) ? r1.h - r2.h : r1.g - r2.g));
  const sortie = [];
  for (const r of triees) {
    const dernier = sortie[sortie.length - 1];
    const memeLigne = dernier && Math.min(dernier.b, r.b) - Math.max(dernier.h, r.h) > 0.5 * Math.min(dernier.b - dernier.h, r.b - r.h);
    if (memeLigne && r.g <= dernier.d + 1.5) {
      dernier.d = Math.max(dernier.d, r.d);
      dernier.h = Math.min(dernier.h, r.h);
      dernier.b = Math.max(dernier.b, r.b);
    } else {
      sortie.push({ ...r });
    }
  }
  return sortie;
}

/** Rectangles (pixels de la page) du surlignage dont la référence est donnée. */
function rectsPropres(n, ref) {
  const vue = viewportPage(n);
  const a = ref == null ? null : annotationsDeLaPage(n).find((x) => x.ref === ref);
  if (!vue || !a) return [];
  return a.rects.map((r) => {
    const [g, h, d, b] = rectangleVersEcran(vue, r);
    return {
      g, h, d, b,
    };
  });
}

/**
 * Arrête une position de texte devant le premier caractère déjà surligné par un autre surlignage,
 * en partant de la position fixe vers la position visée.
 * @param {{noeud: Text, decalage: number}} fixe bout qui ne bouge pas
 * @param {{noeud: Text, decalage: number}} mobile bout visé
 * @returns {{noeud: Text, decalage: number}} la position visée, ou la dernière position libre avant l'obstacle
 */
export function limiterPosition(fixe, mobile, n, refIgnoree) {
  const autres = autresRects(n, refIgnoree);
  const page = divPage(n);
  const racine = fixe.noeud.parentElement?.closest('.textLayer');
  if (!autres.length || !page || !racine) return mobile;
  const boite = page.getBoundingClientRect();
  const clients = autres.map((r) => ({
    g: r.g + boite.left, h: r.h + boite.top, d: r.d + boite.left, b: r.b + boite.top,
  }));
  const dans = (x, y) => clients.some((r) => x > r.g && x < r.d && y > r.h && y < r.b);
  // Ce que le surlignage couvre déjà lui appartient : seul le texte NOUVEAU qu'il toucherait compte.
  // (Indispensable pour les anciens doublons : un surlignage superposé à un autre doit pouvoir être ajusté.)
  const propres = rectsPropres(n, refIgnoree).map((r) => ({
    g: r.g + boite.left, h: r.h + boite.top, d: r.d + boite.left, b: r.b + boite.top,
  }));
  const danslesSiens = (x, y) => propres.some((r) => x > r.g && x < r.d && y > r.h && y < r.b);
  const mesure = document.createRange();
  const caracterePris = (noeud, i) => {
    mesure.setStart(noeud, i);
    mesure.setEnd(noeud, i + 1);
    const r = mesure.getBoundingClientRect();
    const cx = (r.left + r.right) / 2;
    const cy = (r.top + r.bottom) / 2;
    return r.width > 0 && dans(cx, cy) && !danslesSiens(cx, cy);
  };
  // Le morceau de texte entier est-il loin de tout surlignage ? (évite de tout mesurer lettre à lettre)
  const noeudLibre = (noeud) => {
    mesure.selectNodeContents(noeud);
    return ![...mesure.getClientRects()].some((r) => clients.some((c) => r.left < c.d && r.right > c.g && r.top < c.b && r.bottom > c.h));
  };
  const ordre = document.createRange();
  ordre.setStart(fixe.noeud, fixe.decalage);
  ordre.collapse(true);
  const avance = ordre.comparePoint(mobile.noeud, mobile.decalage) >= 0;
  const marcheur = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
  marcheur.currentNode = fixe.noeud;
  let noeud = fixe.noeud;
  let depart = avance ? fixe.decalage : fixe.decalage - 1;
  for (let garde = 0; garde < 5000 && noeud; garde++) {
    const dernier = noeud === mobile.noeud;
    if (avance) {
      const fin = dernier ? mobile.decalage : noeud.length;
      if (depart < fin && !noeudLibre(noeud)) {
        for (let i = depart; i < fin; i++) if (caracterePris(noeud, i)) return { noeud, decalage: i };
      }
    } else {
      const fin = dernier ? mobile.decalage : 0;
      if (depart >= fin && !noeudLibre(noeud)) {
        for (let i = depart; i >= fin; i--) if (caracterePris(noeud, i)) return { noeud, decalage: i + 1 };
      }
    }
    if (dernier) return mobile;
    noeud = avance ? marcheur.nextNode() : marcheur.previousNode();
    depart = avance ? 0 : (noeud?.length ?? 0) - 1;
  }
  return mobile;
}
