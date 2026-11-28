#!/usr/bin/env bash
# One-time setup for TB Temp Bot on an Ubuntu server (e.g. Oracle Cloud Always Free).
# Usage:  curl -fsSL https://raw.githubusercontent.com/freddyfoxyten1/tb-temp-bot/main/deploy/setup.sh | bash
set -euo pipefail

REPO_URL="https://github.com/freddyfoxyten1/tb-temp-bot.git"
APP_DIR="$HOME/tb-temp-bot"
SERVICE="tb-temp-bot"

echo "==> Installing system packages"
sudo apt-get update -y
sudo apt-get install -y git curl build-essential python3 sqlite3

if ! command -v node >/dev/null || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 20 ]; then
  echo "==> Installing Node.js 22"
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi

echo "==> Getting the bot code"
if [ -d "$APP_DIR/.git" ]; then
  git -C "$APP_DIR" pull --ff-only
else
  git clone "$REPO_URL" "$APP_DIR"
fi
cd "$APP_DIR"
npm ci --omit=dev 2>/dev/null || npm install --omit=dev

if [ ! -f .env ]; then
  echo "==> Creating .env (input is hidden)"
  read -rsp "Paste your bot token: " TOKEN </dev/tty; echo
  read -rp  "Paste your client ID: " CLIENT </dev/tty
  printf 'DISCORD_TOKEN=%s\nCLIENT_ID=%s\n' "$TOKEN" "$CLIENT" > .env
  chmod 600 .env
fi

echo "==> Installing service (auto-start on boot, auto-restart on crash)"
sed -e "s|__USER__|$USER|g" -e "s|__DIR__|$APP_DIR|g" -e "s|__NODE__|$(command -v node)|g" \
  deploy/tb-temp-bot.service | sudo tee /etc/systemd/system/$SERVICE.service >/dev/null
sudo systemctl daemon-reload
sudo systemctl enable --now $SERVICE

echo "==> Scheduling daily database backup (03:00)"
chmod +x deploy/*.sh
( crontab -l 2>/dev/null | grep -v 'tb-temp-bot/deploy/backup.sh' ; echo "0 3 * * * $APP_DIR/deploy/backup.sh >> $APP_DIR/data/backup.log 2>&1" ) | crontab -

sleep 3
sudo systemctl --no-pager status $SERVICE | head -n 15
echo
echo "Done! View live logs with:  journalctl -u $SERVICE -f"
