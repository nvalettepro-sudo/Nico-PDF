#!/bin/bash
# Préparation d'une session de travail Claude Code (web) pour Nico PDF :
#   1. répare la référence « origin/HEAD » (sans elle, /code-review et /security-review échouent) ;
#   2. installe les dépendances npm, seulement si package.json ou package-lock.json ont changé.
# Le script est synchrone : la session démarre une fois les dépendances prêtes.
set -euo pipefail

# Session distante seulement : sur l'ordinateur de l'utilisateur, ce script ne fait rien.
if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-.}"

# --- Référence origin/HEAD (branche par défaut du dépôt : main) ---
# Une erreur ici ne doit jamais empêcher la session de démarrer.
if ! git symbolic-ref -q refs/remotes/origin/HEAD >/dev/null 2>&1; then
  git remote set-head origin main >/dev/null 2>&1 \
    || timeout 15 git remote set-head origin -a >/dev/null 2>&1 \
    || echo "origin/HEAD non réparé (sans conséquence pour le projet)" >&2
fi

# --- Dépendances npm ---
# node_modules est ignoré par git ; l'empreinte y est rangée : elle disparaît avec les paquets.
hashes=node_modules/.session-start.sha256
if ! sha256sum --check --status "$hashes" 2>/dev/null; then
  # On supprime l'ancienne empreinte d'abord : si l'installation échoue, elle repartira à la prochaine session.
  rm -f "$hashes"
  echo "Nico PDF : installation des dépendances npm…"
  # « npm install » (et non « npm ci ») : l'état du conteneur est mis en cache après le hook.
  npm install --no-audit --no-fund --loglevel=error
  # Ce script et les fichiers qui décident de ce qui est installé
  sha256sum .claude/hooks/session-start.sh package.json package-lock.json > "$hashes" || rm -f "$hashes"
else
  echo "Nico PDF : dépendances npm à jour, installation ignorée."
fi
