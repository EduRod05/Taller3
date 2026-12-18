#!/usr/bin/env bash
# Crea el historial GitFlow del proyecto con TU nombre de Git.
# Uso (Git Bash, Linux o macOS), desde la carpeta que contiene este script:
#   bash crear-gitflow.sh
set -euo pipefail
cd "$(dirname "$0")/exoplanet-samples-api"

[ -d .git ] && { echo "Ya existe un repositorio aquí; no se hizo nada."; exit 1; }
git config user.name >/dev/null && git config user.email >/dev/null || {
  echo 'Configura Git primero:'
  echo '  git config --global user.name "Tu Nombre"'
  echo '  git config --global user.email "tu@correo"'
  exit 1
}

git init -q
git symbolic-ref HEAD refs/heads/main

commit() { # mensaje, archivos...
  local message=$1; shift
  git add -- "$@"
  git commit -q -m "$message"
}
start() { git checkout -q -b "$1" develop; }
finish() {
  git checkout -q develop
  git merge -q --no-ff "$1" -m "Merge branch '$1' into develop"
}

commit "chore: configurar proyecto NestJS" \
  .gitignore .env.example package.json package-lock.json tsconfig.json tsconfig.build.json nest-cli.json
git branch develop

start feature/dominio-muestras
commit "feat: agregar entidad y enumeraciones de muestras" src/samples/domain
commit "feat: agregar DTOs con validaciones" src/samples/dto
commit "feat: agregar repositorio y servicio de muestras" src/samples/repository src/samples/samples.service.ts
finish feature/dominio-muestras

start feature/aspectos-y-logs
commit "feat: agregar logger a archivo e id de petición" src/common/logger src/common/middleware
commit "feat: agregar aspectos de logging, auditoría y errores" src/common/aspects
finish feature/aspectos-y-logs

start feature/api-rest-graphql
commit "feat: exponer API REST" src/samples/samples.controller.ts
commit "feat: exponer API GraphQL y arrancar el servidor" \
  src/samples/samples.resolver.ts src/samples/samples.module.ts src/app.module.ts src/app.setup.ts src/main.ts
finish feature/api-rest-graphql

start feature/interfaz-web
commit "feat: agregar interfaz web para REST y GraphQL" public
finish feature/interfaz-web

start feature/pruebas
commit "test: cubrir APIs REST y GraphQL" test
finish feature/pruebas

start release/1.0.0
commit "docs: agregar README" README.md
git checkout -q main
git merge -q --no-ff release/1.0.0 -m "Merge branch 'release/1.0.0'"
git tag -a v1.0.0 -m "Versión 1.0.0"
finish release/1.0.0

git checkout -q main
git log --oneline --graph --all
echo
if [ -n "$(git status --porcelain)" ]; then echo "AVISO: quedaron archivos sin versionar:"; git status --short; fi
echo "Listo. Ahora crea un repositorio PÚBLICO y vacío en GitHub y ejecuta:"
echo "  cd exoplanet-samples-api"
echo "  git remote add origin https://github.com/USUARIO/REPOSITORIO.git"
echo "  git push -u origin --all && git push origin --tags"
