#!/bin/bash
# Gets a free SSL certificate and turns on HTTPS
set -euo pipefail

DOMAIN="ayomikun.name.ng"
EMAIL="${1:?Please give your email address}"

snap install --classic certbot
ln -sf /snap/bin/certbot /usr/bin/certbot

certbot --nginx -d "$DOMAIN" -d "www.$DOMAIN" \
  --non-interactive --agree-tos -m "$EMAIL" --redirect

certbot renew --dry-run --no-random-sleep-on-renew