// Applique le thème mémorisé avant l'affichage, pour éviter un flash blanc.
// (Fichier séparé : le verrou de sécurité du site interdit les scripts écrits dans la page.)
try {
  const t = localStorage.getItem('nicopdf.theme');
  if (t) document.documentElement.dataset.theme = t;
} catch {
  // stockage indisponible : thème par défaut
}
