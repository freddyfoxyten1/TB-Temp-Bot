#!/usr/bin/env bash
# Makes a safe copy of the database and keeps the last 14 days.
set -euo pipefail
DIR="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$DIR/data/backups"
[ -f "$DIR/data/bot.db" ] || exit 0
sqlite3 "$DIR/data/bot.db" ".backup '$DIR/data/backups/bot-$(date +%F).db'"
find "$DIR/data/backups" -name 'bot-*.db' -mtime +14 -delete
echo "$(date) backup ok"
