// Mises à jour de l'application installée (écran d'accueil) et utilisable hors connexion.
//
// L'application garde une copie d'elle-même sur l'appareil (service worker, voir scripts/sw-modele.js).
// Le navigateur ne cherche une nouvelle version que de temps en temps (Safari sur iPhone : environ une fois par jour).
// Ce module la cherche donc lui-même :
//   - au démarrage, quand l'application revient au premier plan, quand la connexion revient, puis chaque heure ;
//   - sur demande, avec le bouton « Forcer la mise à jour vers ma dernière version » de la fenêtre ⓘ.
// Quand la nouvelle version est prête, la page se recharge d'elle-même si aucun document n'est ouvert ;
// sinon elle le propose (une app installée n'a pas de bouton « recharger »).
import { etat } from './state.js';
import { notifier, ouvrirDialogue } from './ui/dialogues.js';

const INTERVALLE_MINIMUM = 30_000; // au plus une vérification toutes les 30 secondes
const INTERVALLE_AUTOMATIQUE = 60 * 60 * 1000; // et une par heure quand l'application reste ouverte

let enregistrement = null;
let derniereVerification = 0;
let rechargementDemande = false;

/** Le mode hors connexion (donc les mises à jour) est-il actif sur cette page ? */
export function miseAJourDisponible() {
  return Boolean(enregistrement);
}

/**
 * Cherche une nouvelle version.
 * @param {{ force?: boolean }} options force : ignorer le délai minimum entre deux vérifications
 * @returns {Promise<'indisponible'|'recent'|'echec'|'nouvelle'|'a-jour'>}
 */
export async function verifierMiseAJour({ force = false } = {}) {
  if (!enregistrement) return 'indisponible';
  const maintenant = Date.now();
  if (!force && maintenant - derniereVerification < INTERVALLE_MINIMUM) return 'recent';
  derniereVerification = maintenant;
  try {
    await enregistrement.update();
  } catch {
    return 'echec'; // hors connexion, ou site momentanément injoignable
  }
  return enregistrement.installing || enregistrement.waiting ? 'nouvelle' : 'a-jour';
}

/**
 * Supprime la copie locale et recharge depuis Internet : dernier recours si l'application semble bloquée
 * sur une ancienne version. Les réglages (thème…) sont conservés ; aucun PDF n'est concerné.
 */
export async function reinstallerCopieLocale() {
  try {
    await (await navigator.serviceWorker.getRegistration())?.unregister();
    for (const nom of await caches.keys()) if (nom.startsWith('nico-pdf-')) await caches.delete(nom);
  } finally {
    location.reload();
  }
}

/** Une nouvelle version vient de prendre la main : on recharge, ou on propose de le faire. */
async function surNouvelleVersion() {
  if (rechargementDemande) return;
  if (!etat.pdf) {
    rechargementDemande = true;
    notifier('Nouvelle version de Nico PDF installée : rechargement…', 'succes', 2500);
    setTimeout(() => location.reload(), 900);
    return;
  }
  const perte = etat.modifie
    ? '<p class="alerte">Le document contient des <strong>modifications non enregistrées</strong> : elles seraient perdues. Enregistrez-le d\'abord.</p>'
    : '<p>Le document ouvert sera fermé : rouvrez-le ensuite.</p>';
  const { valeur } = await ouvrirDialogue({
    titre: 'Nouvelle version disponible',
    contenu: `<p>Une nouvelle version de Nico PDF est installée. Rechargez l'application pour l'utiliser.</p>${perte}`,
    boutons: [
      { libelle: 'Plus tard', valeur: false },
      { libelle: 'Recharger maintenant', valeur: true, principal: true },
    ],
  });
  if (valeur) {
    rechargementDemande = true;
    location.reload();
  }
}

/** Active le mode hors connexion et la recherche automatique de mises à jour (version publiée seulement). */
export async function initMiseAJour() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  let aUnControleur = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Le premier contrôle (installation de l'application) n'est pas une mise à jour : seuls les suivants le sont
    const etaitControle = aUnControleur;
    aUnControleur = true;
    if (etaitControle) surNouvelleVersion();
  });
  try {
    // On réutilise l'enregistrement déjà présent sur l'appareil : il reste disponible hors connexion,
    // alors qu'un nouvel enregistrement échouerait (et la recherche de mises à jour serait perdue jusqu'au prochain démarrage).
    enregistrement = await navigator.serviceWorker.getRegistration();
    // updateViaCache « none » : le fichier du service worker n'est jamais lu dans le cache du navigateur
    enregistrement ??= await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
  } catch (erreur) {
    console.warn('Hors connexion indisponible', erreur);
    return;
  }
  verifierMiseAJour({ force: true });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') verifierMiseAJour();
  });
  window.addEventListener('focus', () => verifierMiseAJour());
  window.addEventListener('online', () => verifierMiseAJour({ force: true }));
  setInterval(() => verifierMiseAJour(), INTERVALLE_AUTOMATIQUE);
}
