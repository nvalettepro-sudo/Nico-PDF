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

// Chemins relatifs : l'application fonctionne quel que soit le nom
// du dépôt GitHub Pages (https://<utilisateur>.github.io/<depot>/).
export default defineConfig({
  base: './',
  plugins: [serviceWorker()],
  build: {
    target: 'es2022',
    sourcemap: false,
    // PDF.js et pdf-lib sont volumineux : c'est normal, on relève le seuil d'alerte.
    chunkSizeWarningLimit: 2000,
  },
});
