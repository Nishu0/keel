#!/bin/bash
# first boot of an ubuntu 24.04 ec2 instance: docker, the repo, a .env with secrets generated
# here (they never leave the machine), then the production compose. paste as the instance's user data.
# afterwards: sudo nano /opt/keel/.env to add ANTHROPIC_API_KEY (and RESEND_API_KEY), then
#   cd /opt/keel && sudo docker compose --env-file .env -f deploy/docker-compose.prod.yml up -d
set -euxo pipefail
DOMAIN=keelrun.xyz
REPO=https://github.com/Nishu0/keel.git

apt-get update
apt-get install -y docker.io docker-compose-v2 git openssl
systemctl enable --now docker
if [ ! -f /swapfile ]; then  # headroom for image builds on a small instance
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

[ -d /opt/keel ] || git clone "$REPO" /opt/keel
cd /opt/keel
if [ ! -f .env ]; then
  umask 077
  cat > .env <<ENV
KEEL_PUBLIC_URL=https://$DOMAIN
KEEL_WEB_ORIGIN=https://$DOMAIN
KEEL_API_DOMAIN=api.$DOMAIN
KEEL_SESSION_SECRET=$(openssl rand -base64 48 | tr -d '\n')
KEEL_MASTER_KEY=$(openssl rand -base64 32)
KEEL_PROVIDER=anthropic
ANTHROPIC_API_KEY=
RESEND_API_KEY=
KEEL_EMAIL_FROM=keel <login@$DOMAIN>
KEEL_TRUST_FORWARDED=1
KEEL_WORKER_CONCURRENCY=4
ENV
fi
docker compose --env-file .env -f deploy/docker-compose.prod.yml up -d --build
