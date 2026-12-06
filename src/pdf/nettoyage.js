// Nettoyage d'un PDF avant la « version définitive » : l'ancien texte ne doit rester nulle part.
//
// Trois sources de fuite, en plus du texte dessiné sur les pages (traité par effacer-texte.js) :
//   1. les OBJETS ORPHELINS : pdf-lib réécrit tous les objets qu'il a en mémoire, même ceux qui ne sont plus
//      reliés à rien. Après l'effacement, l'ancien flux de la page (avec tout le texte d'origine) et l'ancienne
//      mémoire des retouches resteraient donc dans le fichier, compressés mais récupérables ;
//   2. les AUTRES EMPLACEMENTS du texte : signets, métadonnées (titre, sujet, mots-clés, XMP), commentaires,
//      texte alternatif, champs de formulaire ;
//   3. les VIGNETTES de page, qui montrent l'ancien rendu.
import {
  PDFName, PDFRef, PDFDict, PDFArray, PDFStream, PDFString, PDFHexString,
} from 'pdf-lib';
import { decoderFlux } from './effacer-texte.js';
import { normaliser } from './search.js';

const nom = (cle) => PDFName.of(cle);

// ---------- Objets orphelins ----------

/** Objets du fichier qui ne sont reliés à rien (ni au catalogue, ni aux informations, ni au chiffrement). */
export function trouverOrphelins(doc) {
  const ctx = doc.context;
  const atteints = new Set();
  const pile = [ctx.trailerInfo.Root, ctx.trailerInfo.Info, ctx.trailerInfo.Encrypt];
  while (pile.length) {
    const noeud = pile.pop();
    if (!noeud) continue;
    if (noeud instanceof PDFRef) {
      if (atteints.has(noeud)) continue;
      atteints.add(noeud);
      pile.push(ctx.lookup(noeud));
    } else if (noeud instanceof PDFDict) {
      for (const [, valeur] of noeud.entries()) pile.push(valeur);
    } else if (noeud instanceof PDFArray) {
      for (const valeur of noeud.asArray()) pile.push(valeur);
    } else if (noeud instanceof PDFStream) {
      pile.push(noeud.dict);
    }
  }
  return ctx.enumerateIndirectObjects().map(([ref]) => ref).filter((ref) => !atteints.has(ref));
}

/** Supprime les objets orphelins du document. Renvoie leur nombre. */
export function supprimerObjetsOrphelins(doc) {
  const orphelins = trouverOrphelins(doc);
  for (const ref of orphelins) doc.context.delete(ref);
  return orphelins.length;
}

// ---------- Ce qu'on cherche : l'ancien texte des retouches ----------

// Mots trop courants pour signaler un reste (« dans », « avec »…) : écrits sans accent, comme le texte comparé.
const MOTS_COURANTS = new Set([
  'avec', 'dans', 'pour', 'plus', 'sans', 'sous', 'vers', 'cette', 'celui', 'elle', 'elles', 'nous', 'vous', 'leur',
  'leurs', 'mais', 'donc', 'ainsi', 'tout', 'tous', 'tres', 'fait', 'etre', 'sont', 'entre', 'comme', 'aussi', 'autre',
  'autres', 'chez', 'apres', 'avant', 'depuis', 'selon', 'dont', 'that', 'this', 'with', 'from', 'have', 'will', 'your',
  'their', 'there', 'which', 'would', 'about',
]);

const mots = (texte) => texte.match(/[\p{L}\p{N}]+/gu) ?? [];
const compacter = (texte) => texte.replace(/\s+/g, ' ').trim();
const court = (texte, max = 80) => {
  const t = compacter(texte);
  return t.length > max ? `${t.slice(0, max)}…` : t;
};

/**
 * Motifs à rechercher : pour chaque retouche d'un texte existant, la phrase d'origine entière et les mots
 * qui ont disparu (absents du nouveau texte, 4 lettres ou plus, hors mots courants).
 */
export function motifsAncienTexte(retouches) {
  const motifs = [];
  for (const r of retouches) {
    if (!r.recouvrement || !r.texteOrigine) continue;
    const ancien = String(r.texteOrigine).trim();
    const nouveau = String(r.texte ?? '').replace(/\s*\n\s*/g, ' ').trim();
    const phrase = compacter(normaliser(ancien));
    if (phrase.length < 3) continue;
    const motsNouveaux = new Set(mots(normaliser(nouveau)));
    const motsRetires = new Set(mots(phrase).filter((m) => m.length >= 4 && !motsNouveaux.has(m) && !MOTS_COURANTS.has(m)));
    motifs.push({
      ancien, nouveau, phrase, motsRetires,
    });
  }
  return motifs;
}

/** Le texte contient-il l'ancien texte d'une retouche (phrase entière ou mot disparu) ? */
export function correspondance(texte, motifs) {
  const n = compacter(normaliser(texte));
  if (!n) return null;
  const jetons = new Set(mots(n));
  const trouves = new Set();
  let phrase = false;
  for (const m of motifs) {
    if (n.includes(m.phrase)) {
      phrase = true;
      if (!m.motsRetires.size) trouves.add(m.phrase);
    }
    for (const mot of m.motsRetires) if (jetons.has(mot)) trouves.add(mot);
  }
  return phrase || trouves.size ? { phrase, mots: [...trouves] } : null;
}

// ---------- Parcours des textes du fichier (hors contenu des pages) ----------

const LIEUX_PAR_CLE = {
  Annots: 'commentaires et annotations',
  Outlines: 'signets',
  StructTreeRoot: 'structure du document (texte alternatif)',
  AcroForm: 'champs de formulaire',
  Names: 'destinations nommées',
  Dests: 'destinations nommées',
};
// Clés qu'on ne suit pas : retours vers le parent, ressources des pages (polices, images), vignettes, destinations.
// Attention : « Contents » n'en fait pas partie, car c'est aussi le texte d'un commentaire. Les flux de contenu des
// pages ne sont de toute façon pas décodés (seul leur dictionnaire est parcouru, il ne contient aucun texte).
const CLES_IGNOREES = new Set(['Parent', 'P', 'Pg', 'Prev', 'Dest', 'A', 'Resources', 'Thumb', 'Font', 'FontDescriptor']);

/** Décode une chaîne PDF ; renvoie null si elle est illisible. */
function lireChaine(objet) {
  try {
    return objet.decodeText();
  } catch {
    return null;
  }
}

/** Appelle `visiteur(lieu, texte)` pour chaque texte du fichier, hors flux de contenu des pages. */
function parcourirTextes(doc, visiteur) {
  const ctx = doc.context;
  const vus = new Set();
  const visiter = (racine, lieuDepart) => {
    const pile = [[racine, lieuDepart]];
    while (pile.length) {
      const [brut, lieu] = pile.pop();
      let noeud = brut;
      if (noeud instanceof PDFRef) {
        if (vus.has(noeud)) continue;
        vus.add(noeud);
        noeud = ctx.lookup(noeud);
      }
      if (!noeud) continue;
      if (noeud instanceof PDFString || noeud instanceof PDFHexString) {
        const texte = lireChaine(noeud);
        if (texte) visiteur(lieu, texte);
      } else if (noeud instanceof PDFDict) {
        for (const [cle, valeur] of noeud.entries()) {
          const nomCle = cle.decodeText();
          if (!CLES_IGNOREES.has(nomCle)) pile.push([valeur, LIEUX_PAR_CLE[nomCle] ?? lieu]);
        }
      } else if (noeud instanceof PDFArray) {
        for (const valeur of noeud.asArray()) pile.push([valeur, lieu]);
      } else if (noeud instanceof PDFStream) {
        if (lieu === 'métadonnées XMP') {
          try {
            visiteur(lieu, new TextDecoder().decode(decoderFlux(noeud)));
          } catch {
            // flux illisible : rien à analyser
          }
        } else {
          pile.push([noeud.dict, lieu]);
        }
      }
    }
  };
  const catalogue = doc.catalog;
  visiter(ctx.trailerInfo.Info, 'métadonnées');
  visiter(catalogue.get(nom('Metadata')), 'métadonnées XMP');
  for (const cle of ['Outlines', 'Pages', 'StructTreeRoot', 'AcroForm', 'Names', 'Dests']) {
    const valeur = catalogue.get(nom(cle));
    if (valeur) visiter(valeur, LIEUX_PAR_CLE[cle] ?? 'pages');
  }
}

/**
 * Cherche l'ancien texte ailleurs que dans le contenu des pages : signets, métadonnées, commentaires…
 * @returns {Array<{ lieu: string, texte: string, mots: string[], phrase: boolean }>}
 */
export function analyserAutresEmplacements(doc, motifs) {
  const trouves = [];
  if (!motifs.length) return trouves;
  parcourirTextes(doc, (lieu, texte) => {
    const c = correspondance(texte, motifs);
    if (!c) return;
    const xmp = lieu === 'métadonnées XMP';
    trouves.push({
      lieu,
      texte: xmp ? c.mots.join(', ') : court(texte),
      mots: c.mots,
      phrase: c.phrase,
    });
  });
  return trouves;
}

// ---------- Corrections automatiques ----------

/** Éléments du plan des signets, dans l'ordre. */
function* signets(doc) {
  const racine = doc.catalog.lookup(nom('Outlines'));
  if (!(racine instanceof PDFDict)) return;
  const ctx = doc.context;
  const pile = [racine.get(nom('First'))];
  const vus = new Set();
  while (pile.length) {
    const element = ctx.lookup(pile.pop());
    if (!(element instanceof PDFDict) || vus.has(element)) continue;
    vus.add(element);
    yield element;
    pile.push(element.get(nom('First')), element.get(nom('Next')));
  }
}

/** Remplace, dans un texte, chaque ancienne phrase retouchée par la nouvelle (comparaison exacte). */
function remplacerAncien(texte, motifs) {
  let resultat = texte;
  for (const m of motifs) if (m.ancien && resultat.includes(m.ancien)) resultat = resultat.split(m.ancien).join(m.nouveau);
  return resultat;
}

/**
 * Corrige ce qui peut l'être sans risque :
 *   - un signet ou un champ d'information (titre, sujet, mots-clés, auteur) qui contient tel quel l'ancien texte
 *     reçoit le nouveau texte ;
 *   - les métadonnées XMP qui contiennent l'ancien texte sont supprimées (elles sont facultatives) ;
 *   - les vignettes des pages retouchées sont supprimées (elles montrent l'ancien rendu).
 * @param {number[]} pagesRetouchees numéros de pages (à partir de 1)
 * @returns {Array<{ lieu: string, avant: string, apres: string }>} ce qui a été modifié
 */
export function corrigerAutresEmplacements(doc, motifs, pagesRetouchees) {
  const corrections = [];
  if (!motifs.length) return corrections;
  const ctx = doc.context;

  for (const element of signets(doc)) {
    const titre = element.lookup(nom('Title'));
    if (!(titre instanceof PDFString || titre instanceof PDFHexString)) continue;
    const avant = lireChaine(titre);
    if (!avant) continue;
    const apres = remplacerAncien(avant, motifs);
    if (apres !== avant) {
      element.set(nom('Title'), PDFHexString.fromText(apres));
      corrections.push({ lieu: 'signet', avant: court(avant), apres: court(apres) });
    }
  }

  const info = ctx.lookup(ctx.trailerInfo.Info);
  if (info instanceof PDFDict) {
    for (const cle of ['Title', 'Author', 'Subject', 'Keywords']) {
      const valeur = info.lookup(nom(cle));
      if (!(valeur instanceof PDFString || valeur instanceof PDFHexString)) continue;
      const avant = lireChaine(valeur);
      if (!avant) continue;
      const apres = remplacerAncien(avant, motifs);
      if (apres !== avant) {
        info.set(nom(cle), PDFHexString.fromText(apres));
        corrections.push({ lieu: `métadonnées (${cle})`, avant: court(avant), apres: court(apres) });
      }
    }
  }

  const xmp = doc.catalog.lookup(nom('Metadata'));
  if (xmp instanceof PDFStream) {
    let texte = '';
    try {
      texte = new TextDecoder().decode(decoderFlux(xmp));
    } catch {
      texte = '';
    }
    if (correspondance(texte, motifs)) {
      doc.catalog.delete(nom('Metadata'));
      corrections.push({ lieu: 'métadonnées XMP', avant: 'contenaient l\'ancien texte', apres: 'supprimées' });
    }
  }

  for (const numero of pagesRetouchees) {
    const page = doc.getPage(numero - 1);
    if (page.node.get(nom('Thumb'))) {
      page.node.delete(nom('Thumb'));
      corrections.push({ lieu: `vignette de la page ${numero}`, avant: 'ancien rendu', apres: 'supprimée' });
    }
  }
  return corrections;
}
