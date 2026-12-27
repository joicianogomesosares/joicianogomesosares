#!/bin/bash
# Prepara a pasta enxuta que vai para o Netlify quando o envio é feito à mão: só o que a montagem da versão protegida usa,
# do jeito que está guardado no git.   Uso: bash site/tools/envio.sh /caminho/de/uma/pasta/nova
# Não é preciso quando o projeto do Netlify está ligado ao GitHub: aí cada push no ramo principal já atualiza o site.
set -e
cd "$(dirname "$0")/../.."
[ -n "$1" ] || { echo "diga em que pasta nova"; exit 1; }
[ ! -e "$1" ] || { echo "essa pasta já existe: escolha outra"; exit 1; }
mkdir -p "$1"
git archive HEAD netlify.toml package.json package-lock.json netlify site/porta site/letras site/src/rede site/src/inf.js site/vendor/acorn.js site/tools/hospeda.js site/tools/rede site/dist | tar -x -C "$1"
printf 'node_modules/\n.netlify/\n' > "$1/.gitignore"
echo "pronta: $1 ($(du -sh "$1" | cut -f1))"
