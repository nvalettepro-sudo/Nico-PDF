import { defineConfig } from 'vite';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { createHash } from 'node:crypto';

/** Liste tous les fichiers d'un dossier (chemins relatifs, séparateur « / »). */
function lister(dossier, base = dossier) {
  return readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    return statSync(chemin).isDirectory() ? lister(chemin, base) : [relative(base, chemin).split('\\').join('/')];
  });
}

/**
 * Génère dist/sw.js (fonctionnement hors connexion) avec la liste de tous les fichiers du build.
 * Le nom du cache change à chaque nouvelle version : l'ancienne copie est alors remplacée.
 */
function serviceWorker() {
  let sortie;
  return {
    name: 'nico-pdf-service-worker',
    apply: 'build',
    configResolved(config) {
      sortie = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const fichiers = lister(sortie).filter((f) => f !== 'sw.js' && !f.endsWith('.map'));
      const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
      const empreinte = createHash('sha256').update(fichiers.join('\n')).digest('hex').slice(0, 8);
      const modele = readFileSync('scripts/sw-modele.js', 'utf8');
      writeFileSync(join(sortie, 'sw.js'), modele
        .replace('__VERSION__', `${version}-${empreinte}`)
        .replace('__FICHIERS__', JSON.stringify(['./', ...fichiers.map((f) => `./${f}`)], null, 1)));
    },
  };
}

/**
 * Verrou réseau (Content-Security-Policy) ajouté à la page publiée.
 * Le navigateur y refuse toute connexion vers un autre site que celui de Nico PDF :
 * même si le code était un jour modifié, un PDF ne pourrait pas être envoyé ailleurs.
 * (Pas en développement : le serveur de test de Vite a besoin de scripts intégrés.)
 */
const VERROU = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'", // décodeurs d'images de PDF.js (WebAssembly)
  "worker-src 'self' blob:",
  "connect-src 'self' blob: data:",
  "img-src 'self' data: blob:",
  "font-src 'self' data: blob:",
  "style-src 'self' 'unsafe-inline'", // positions et couleurs calculées (aucun envoi possible)
  "manifest-src 'self'",
  "object-src 'none'",
  "frame-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

function verrouReseau() {
  return {
    name: 'nico-pdf-verrou-reseau',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace('<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${VERROU}" />`);
    },
  };
}

// Chemins relatifs : l'application fonctionne quel que soit le nom
// du dépôt GitHub Pages (https://<utilisateur>.github.io/<depot>/).
export default defineConfig({
  base: './',
  plugins: [verrouReseau(), serviceWorker()],
  build: {
    target: 'es2022',
    sourcemap: false,
    // PDF.js et pdf-lib sont volumineux : c'est normal, on relève le seuil d'alerte.
    chunkSizeWarningLimit: 2000,
  },
});
