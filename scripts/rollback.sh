#!/bin/bash
# Restores the previous version of the website
set -euo pipefail

test -f "$HOME/backup/index.html"
rsync -a --delete "$HOME/backup/" /var/www/html/
echo "Rollback complete"