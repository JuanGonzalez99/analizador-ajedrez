#!/bin/sh
# Al arrancar una sesión: dejar el checkout parado en main al día, sin perder
# nada (Juan, 5-dic-2026; TRASPASO.md §10, "Varias sesiones a la vez").
# Lo corre el SessionStart de .claude/settings.json.
# - En un worktree no se toca la rama: esa sesión trabaja en la suya y la
#   lleva a main con `npm run cerrar`. (Además git no deja tener main abierta
#   en dos worktrees: el checkout fallaría.)
# - Con el árbol sucio, tampoco: hay trabajo a medias de alguien.
# - Si main tiene commits que no están en origin, se queda en main sin
#   resetearla: antes el `checkout -B main origin/main` los tiraba sin avisar.
git fetch -q origin main
if [ "$(git rev-parse --path-format=absolute --git-dir)" != "$(git rev-parse --path-format=absolute --git-common-dir)" ]; then
  echo "worktree en la rama $(git branch --show-current): queda como está; se lleva a main con npm run cerrar"
  exit 0
fi
if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "la rama quedó como estaba: el árbol no estaba limpio (¿otra sesión trabajando en esta carpeta?)"
  exit 0
fi
if git rev-parse -q --verify refs/heads/main >/dev/null && [ -n "$(git rev-list origin/main..refs/heads/main)" ]; then
  git checkout -q main
  echo "main tiene $(git rev-list --count origin/main..main) commit(s) sin pushear: quedó en main sin resetear; npm run cerrar los lleva"
  exit 0
fi
git checkout -q -B main origin/main
