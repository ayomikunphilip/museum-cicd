#!/bin/bash
# Confirms the important pages and files load over HTTPS
set -euo pipefail

URL="https://ayomikun.name.ng"
FILES=(index.html css/style.css js/main.js pages/about.html
  pages/collections.html pages/exhibitions.html pages/visit.html)

for file in "${FILES[@]}"; do
  echo "Checking $file"
  curl --fail --silent --show-error --max-time 15 -o /dev/null "$URL/$file"
done

echo "Website is healthy"