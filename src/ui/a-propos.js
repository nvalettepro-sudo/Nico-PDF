// Page « À propos » : ce que fait l'application et ses limites, dites franchement.
import { ouvrirDialogue, confirmer } from './dialogues.js';
import { accesFichiersDisponible } from '../pdf/save.js';
import { VERSION, FONCTIONS, HISTORIQUE } from '../version.js';
import { miseAJourDisponible, verifierMiseAJour, reinstallerCopieLocale } from '../mise-a-jour.js';

const MESSAGES_MAJ = {
  'a-jour': `Vous utilisez la dernière version (v${VERSION}).`,
  nouvelle: 'Une nouvelle version est en cours d\'installation : Nico PDF va proposer de se recharger dans un instant.',
  echec: 'Impossible de vérifier : pas de connexion, ou site momentanément injoignable.',
  indisponible: 'La mise à jour automatique n\'est pas active ici (le mode hors connexion n\'est pas installé sur cette page).',
  recent: 'Vérification déjà faite à l\'instant. Vous utilisez la version v' + VERSION + ' ou une version en cours d\'installation.',
};

/** Date au format français : « 14 novembre 2026 ». */
function dateFr(iso) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Section « Mise à jour » : bouton de vérification et, en dernier recours, réinstallation de la copie locale. */
function sectionMiseAJour() {
  const section = document.createElement('div');
  section.innerHTML = `
    <h3>Mise à jour</h3>
    <p>Version installée : <strong>v${VERSION}</strong>. Nico PDF cherche tout seul une nouvelle version à chaque ouverture.</p>
    <p>
      <button type="button" class="btn" data-maj="verifier">Rechercher une mise à jour</button>
      <button type="button" class="btn" data-maj="reinstaller">Réinstaller la copie locale</button>
    </p>
    <p class="discret" data-maj="etat" role="status"></p>
    <p class="discret">« Réinstaller » supprime la copie de l'application gardée sur l'appareil et la recharge depuis Internet.
    À utiliser si l'application semble bloquée sur une ancienne version ; vos réglages et vos fichiers ne sont pas touchés.</p>`;
  const etat = section.querySelector('[data-maj="etat"]');
  section.querySelector('[data-maj="verifier"]').addEventListener('click', async (e) => {
    e.target.disabled = true;
    etat.textContent = 'Vérification…';
    etat.textContent = MESSAGES_MAJ[await verifierMiseAJour({ force: true })];
    e.target.disabled = false;
  });
  section.querySelector('[data-maj="reinstaller"]').addEventListener('click', async () => {
    if (await confirmer('Réinstaller la copie locale', 'L\'application va se recharger depuis Internet. Le document ouvert sera fermé : enregistrez-le d\'abord.',
      { libelle: 'Réinstaller' })) reinstallerCopieLocale();
  });
  return section;
}

export function afficherAPropos() {
  const racine = document.createElement('div');
  racine.innerHTML = `
      <p><strong>Nico PDF</strong> lit et retouche vos PDF directement dans le navigateur.
      <strong>Vos fichiers ne quittent jamais votre ordinateur</strong> : aucun envoi vers un serveur, aucun outil de suivi.</p>
      <p class="version-actuelle">Version <strong>${VERSION}</strong></p>

      <h3>Fonctions</h3>
      <div class="fonctions">
        ${FONCTIONS.map((g) => `
          <div>
            <h4>${g.theme}</h4>
            <ul>${g.elements.map((e) => `<li>${e}</li>`).join('')}</ul>
          </div>`).join('')}
      </div>

      <h3>Confidentialité</h3>
      <ul class="limites">
        <li><strong>Vos PDF restent sur votre appareil</strong> : ils sont lus et modifiés dans le navigateur ;
          GitHub héberge seulement le code de l'application, jamais vos fichiers.</li>
        <li><strong>Verrou réseau</strong> : le navigateur bloque les requêtes réseau de Nico PDF vers un autre site. Il ne couvre pas
          une redirection de la page elle-même : le compte GitHub qui publie le site doit donc rester protégé (double authentification).</li>
        <li><strong>Fichier modifiable</strong> : il garde l'ancien texte sous les retouches et la mémoire des retouches.
          Pour envoyer un document retouché, utilisez <strong>« Enregistrer en version définitive »</strong>.</li>
      </ul>

      <h3>Raccourcis clavier</h3>
      <table class="raccourcis">
        <tr><td><kbd>Ctrl</kbd>+<kbd>O</kbd></td><td>Ouvrir un PDF</td></tr>
        <tr><td><kbd>Ctrl</kbd>+<kbd>S</kbd></td><td>Enregistrer, fichier modifiable (<kbd>Ctrl</kbd>+<kbd>Maj</kbd>+<kbd>S</kbd> : enregistrer sous)</td></tr>
        <tr><td><kbd>Ctrl</kbd>+<kbd>F</kbd></td><td>Rechercher</td></tr>
        <tr><td><kbd>Ctrl</kbd>+<kbd>Z</kbd> / <kbd>Ctrl</kbd>+<kbd>Y</kbd></td><td>Annuler / rétablir (10 dernières modifications)</td></tr>
        <tr><td><kbd>+</kbd> / <kbd>−</kbd>, <kbd>Ctrl</kbd>+molette</td><td>Zoom</td></tr>
        <tr><td><kbd>Page préc.</kbd> / <kbd>Page suiv.</kbd></td><td>Page précédente / suivante</td></tr>
      </table>

      <h3>Limites à connaître</h3>
      <ul class="limites">
        <li><strong>Retouche du texte par recouvrement</strong> : dans le fichier modifiable (Ctrl+S), l'ancien texte
          est caché sous un rectangle mais <strong>reste dans le fichier</strong> (il peut encore être copié ou trouvé par une recherche).
          <strong>« Enregistrer en version définitive »</strong> le retire réellement : dans les pages, dans les signets et le titre
          du document quand il s'y trouve tel quel, et dans les données devenues inutiles du fichier. Il vérifie ensuite le fichier produit.
          Sujet, mots-clés, commentaires et texte alternatif ne sont pas modifiés : s'ils contiennent l'ancien texte, il le signale
          avant d'enregistrer, de même qu'un texte dans un bloc imbriqué ou une police rare.
          Ce n'est pas un outil de caviardage certifié.</li>
        <li><strong>Version définitive</strong> : elle ne se « déverrouille » pas ; gardez le fichier modifiable
          pour pouvoir reprendre les retouches. Seules les retouches faites avec Nico PDF 1.2 ou plus récent sont reprises.</li>
        <li><strong>Polices</strong> : la retouche réutilise la police d'origine du PDF quand c'est possible.
          Un PDF n'intègre souvent que les lettres déjà utilisées dans le document : une lettre absente
          (par exemple une majuscule jamais employée) ne peut pas être écrite à l'identique ; Nico PDF le signale
          et propose la police standard la plus proche (Helvetica, Times ou Courier).</li>
        <li><strong>PDF protégés par mot de passe</strong> : lecture seule.</li>
        <li><strong>Enregistrer sur le fichier d'origine</strong> : possible dans Chrome et Edge uniquement ;
          ailleurs, le fichier est téléchargé.
          ${accesFichiersDisponible ? '<em>(disponible dans ce navigateur)</em>' : '<em>(non disponible dans ce navigateur)</em>'}</li>
        <li><strong>Surlignage</strong> : il faut un texte sélectionnable ; sinon (scan, plan), utiliser le type « Zone ». La corbeille est vidée à l'ouverture d'un autre document.</li>
        <li><strong>iPhone et iPad</strong> : le fichier d'origine ne peut pas être remplacé ; « Enregistrer » ouvre la feuille
          « Partager » (choisir « Enregistrer dans Fichiers »). Ajoutez Nico PDF à l'écran d'accueil (Safari : Partager →
          « Sur l'écran d'accueil ») pour l'utiliser hors connexion et garder vos réglages.</li>
        <li><strong>Outils sur iPhone / iPad</strong> : le surlignage et la retouche ouvrent une palette en bas de l'écran ;
          le bouton <strong>✕</strong> revient à la lecture. Le surlignage continu n'est pas remis en route tout seul à l'ouverture
          d'un document (c'est le cas sur ordinateur).</li>
        <li><strong>Hors périmètre</strong> : formulaires, caviardage, comparaison de versions.</li>
      </ul>

      <h3>Historique des versions</h3>
      <ol class="historique">
        ${HISTORIQUE.map((v) => `
          <li>
            <div class="entete-version"><strong>${v.version}</strong><span>${dateFr(v.date)}</span></div>
            <ul>${v.modifications.map((m) => `<li>${m}</li>`).join('')}</ul>
          </li>`).join('')}
      </ol>
      <p class="discret">Affichage par PDF.js (Mozilla), modifications par pdf-lib.</p>`;
  // Les boutons de mise à jour n'ont de sens que si le mode hors connexion est actif (version publiée)
  if (miseAJourDisponible()) racine.querySelector('h3').before(sectionMiseAJour());
  return ouvrirDialogue({
    titre: `À propos de Nico PDF — v${VERSION}`,
    classe: 'large',
    contenu: racine,
  });
}
