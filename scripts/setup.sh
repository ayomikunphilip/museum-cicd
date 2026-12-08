#!/bin/bash
# Prepares a new Ubuntu server to host the website
set -euxo pipefail
export DEBIAN_FRONTEND=noninteractive

# Install the web server and file copy tool
apt-get update
apt-get install -y nginx rsync

# Tell Nginx which domain it serves
sed -i 's/server_name _;/server_name ayomikun.name.ng www.ayomikun.name.ng;/' /etc/nginx/sites-available/default

# Let the ubuntu user deploy files
chown -R ubuntu:ubuntu /var/www/html

# Check the settings and start Nginx
nginx -t
systemctl enable nginx
systemctl restart nginx