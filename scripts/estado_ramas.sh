#!/usr/bin/env bash
# Estado de las ramas de @gta6espa: qué han hecho las otras sesiones y si esta
# rama lleva todo lo que Pablo ya fusionó en main.
# Uso: scripts/estado_ramas.sh [días]   (por defecto, ramas con commits en 7 días)
# Sale con código 3 si a esta rama le falta algo de origin/main: así no se
# despliega ni se trabaja encima de una versión vieja.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
dias="${1:-7}"

# Áreas del repositorio por la primera carpeta de cada archivo.
areas() {
  awk -F/ '{
    a = $1
    if (a != "web" && a != "android" && a != "contenido" && a != "docs" && a != "gta6espa") a = "otros"
    print a
  }' | sort -u | paste -sd, -
}

git fetch --quiet origin 2>/dev/null || echo "Aviso: no se pudo actualizar origin; uso la última descarga."

actual=$(git rev-parse --abbrev-ref HEAD)
echo "Rama actual: $actual"
falta_main=0
if git merge-base --is-ancestor origin/main HEAD; then
  echo "  OK: incluye todo origin/main."
else
  falta_main=$(git rev-list --count HEAD..origin/main)
  echo "  FALTA MAIN: $falta_main commits de origin/main no están en esta rama."
  echo "  Antes de trabajar o desplegar: git merge origin/main (y revisor-web si toca web/ o android/)."
fi
mis_areas=$(git diff --name-only "$(git merge-base origin/main HEAD)" HEAD | areas)
echo "  Áreas cambiadas aquí respecto a main: ${mis_areas:-ninguna}"

echo
echo "Ramas con trabajo sin fusionar en main y commits en los últimos $dias días:"
limite=$(date -d "-$dias days" +%s)
hay=0
while read -r rama ts fecha; do
  case "$rama" in origin|origin/HEAD|origin/main) continue ;; esac
  [ "$ts" -lt "$limite" ] && continue
  pend=$(git rev-list --count "origin/main..$rama")
  [ "$pend" -eq 0 ] && continue
  sus_areas=$(git diff --name-only "$(git merge-base origin/main "$rama")" "$rama" | areas)
  marca=""
  [ "$rama" = "origin/$actual" ] && marca=" (esta rama)"
  echo "  $fecha  $rama$marca · $pend commits · áreas: $sus_areas"
  if [ -z "$marca" ] && [ -n "$mis_areas" ]; then
    comunes=$(comm -12 <(tr , '\n' <<<"$mis_areas" | sort) <(tr , '\n' <<<"$sus_areas" | sort) | grep -v '^otros$' | paste -sd, - || true)
    [ -n "$comunes" ] && echo "      ⚠ También toca $comunes: coordina con Pablo antes de fusionar o desplegar."
  fi
  hay=1
done < <(git for-each-ref --sort=-committerdate --format='%(refname:short) %(committerdate:unix) %(committerdate:short)' refs/remotes/origin)
[ "$hay" -eq 0 ] && echo "  Ninguna."

[ "$falta_main" -eq 0 ] || exit 3
