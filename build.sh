#!/bin/sh
# Kriz Masası tek dosyasını src/ parçalarından üretir.
cd "$(dirname "$0")"
DEO="data:image/png;base64,$(base64 -i assets/logo-deosgb.png | tr -d '\n')"
{ sed -e "s|{{LOGO_DEOSGB}}|$DEO|" -e "/MASA_CSS/r src/masa.css" -e "/MASA_CSS/d" src/head.html; printf '\n<script>\n'; cat src/kutuphane.js src/senaryolar.js src/gercek.js; printf "\n"; cat src/logic.js; printf '</script>\n'; } > kriz-masasi.html
# GitHub Pages için tam HTML belgesi
mkdir -p docs
{ printf '<!doctype html>\n<html lang="tr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<meta name="description" content="Altı kurumsal kriz senaryosuyla bireysel ya da takım halinde yürütülen kriz iletişimi simülasyonu.">\n</head>\n<body>\n'; cat kriz-masasi.html; printf '</body>\n</html>\n'; } > docs/index.html
touch docs/.nojekyll
