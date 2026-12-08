// Service worker de Nico PDF (généré à chaque build à partir de scripts/sw-modele.js).
// Rôle unique : garder une copie de l'application sur l'appareil pour qu'elle fonctionne
// hors connexion. Il ne lit ni n'envoie aucun PDF : vos fichiers ne passent jamais par ici.
const CACHE = 'nico-pdf-__VERSION__';
const FICHIERS = __FICHIERS__;

// Installation : copie de tous les fichiers de l'application
self.addEventListener('install', (evenement) => {
  evenement.waitUntil(
    // cache « reload » : les fichiers viennent du réseau, jamais du cache du navigateur (GitHub Pages le garde 10 minutes,
    // ce qui pouvait figer une copie mélangeant ancienne page et nouveaux fichiers)
    caches.open(CACHE)
      .then((cache) => cache.addAll(FICHIERS.map((fichier) => new Request(fichier, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

// Activation : suppression des copies des versions précédentes
self.addEventListener('activate', (evenement) => {
  evenement.waitUntil(
    caches.keys()
      .then((noms) => Promise.all(noms.filter((n) => n.startsWith('nico-pdf-') && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

// Chargement : la copie locale d'abord, Internet seulement si elle manque
self.addEventListener('fetch', (evenement) => {
  const requete = evenement.request;
  if (requete.method !== 'GET' || new URL(requete.url).origin !== self.location.origin) return;
  evenement.respondWith(
    // ignoreVary : la copie ne contient que nos propres fichiers. Sans cela, un serveur qui répond « Vary: Origin »
    // (scripts et feuilles de style « crossorigin ») rendait la copie inutilisable hors connexion.
    caches.match(requete, { ignoreSearch: true, ignoreVary: true }).then((copie) => copie || fetch(requete).catch(() => (
      requete.mode === 'navigate' ? caches.match('./') : Response.error()
    ))),
  );
});
