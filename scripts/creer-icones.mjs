// Crée les icônes de l'application (écran d'accueil iPhone / iPad) dans public/icones/.
// Les fichiers PNG sont fournis dans le dépôt ; ce script sert seulement à les recréer.
// Nécessite Playwright (navigateur automatisé) pour dessiner les images.
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const dossier = join(racine, 'public', 'icones');
mkdirSync(dossier, { recursive: true });
const { chromium } = createRequire(import.meta.url)('playwright');

// marge : réserve autour du dessin (icône « maskable » recadrée en cercle par Android)
// arrondi : coins arrondis dessinés (iOS arrondit lui-même ses icônes : pas d'arrondi pour la 180)
const dessin = (taille, marge, arrondi) => `<body style="margin:0;background:transparent">
  <div style="width:${taille}px;height:${taille}px;background:#c2410c;display:grid;place-items:center;
    border-radius:${arrondi ? taille * 0.22 : 0}px">
    <svg width="${taille * (1 - marge) * 0.62}" height="${taille * (1 - marge) * 0.62}" viewBox="0 0 24 24" fill="none"
      stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>
      <text x="12" y="17" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="5.2" fill="#fff" stroke="none">PDF</text>
    </svg></div></body>`;

const navigateur = await chromium.launch();
const page = await navigateur.newPage();
for (const [nom, taille, marge, arrondi] of [
  ['icone-180.png', 180, 0, false], // iPhone / iPad : fond plein, iOS ajoute les coins arrondis
  ['icone-192.png', 192, 0, true],
  ['icone-512.png', 512, 0, true],
  ['icone-maskable-512.png', 512, 0.2, false],
]) {
  await page.setViewportSize({ width: taille, height: taille });
  await page.setContent(dessin(taille, marge, arrondi));
  await page.screenshot({ path: join(dossier, nom), omitBackground: arrondi });
  console.log(`✓ public/icones/${nom}`);
}
await navigateur.close();
