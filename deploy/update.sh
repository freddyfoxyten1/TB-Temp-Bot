#!/usr/bin/env bash
# Pull the latest code from GitHub and restart the bot.
set -euo pipefail
cd "$(dirname "$0")/.."
git pull --ff-only
npm ci --omit=dev 2>/dev/null || npm install --omit=dev
sudo systemctl restart tb-temp-bot
echo "Updated and restarted."
