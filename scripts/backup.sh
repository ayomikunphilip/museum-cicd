#!/bin/bash
# Saves the current website before a new deployment
set -euo pipefail

mkdir -p "$HOME/backup"
rsync -a --delete /var/www/html/ "$HOME/backup/"
echo "Backup complete"