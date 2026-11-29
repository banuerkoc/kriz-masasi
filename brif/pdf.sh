#!/bin/sh
# Hazırlık brif PDF'lerini üretir: sh brif/pdf.sh
# Çıktı: docs/brifler/*.pdf (GitHub Pages'te yayınlanır)
cd "$(dirname "$0")/.."
node brif/olustur.js > /dev/null || exit 1
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
mkdir -p docs/brifler
for f in brif/html/brif-*.html; do
  ad=$(basename "$f" .html)
  "$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 \
    --print-to-pdf="docs/brifler/$ad.pdf" "file://$PWD/$f" 2>/dev/null
  echo "docs/brifler/$ad.pdf"
done
