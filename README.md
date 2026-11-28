# TB Temp Bot

Discord bot (discord.js v14) with SQLite storage, built to run 24/7 on a free Oracle Cloud server.

## Commands
- `/ping` – check the bot is alive
- `/uptime` – how long it's been online

## Running on a server (Ubuntu)
```bash
curl -fsSL https://raw.githubusercontent.com/freddyfoxyten1/tb-temp-bot/main/deploy/setup.sh | bash
```
The script installs Node.js, downloads the bot, asks for your token and client ID (saved to `.env`, never uploaded), installs it as a service that starts on boot and restarts on crash, and schedules a daily database backup.

| Task | Command |
|---|---|
| Live logs | `journalctl -u tb-temp-bot -f` |
| Restart | `sudo systemctl restart tb-temp-bot` |
| Update to latest code | `~/tb-temp-bot/deploy/update.sh` |
| Backups | `~/tb-temp-bot/data/backups/` (last 14 days) |

## Running locally
Create `.env` with `DISCORD_TOKEN=...` and `CLIENT_ID=...`, then `npm install && npm start`.

`.env` and `data/` are git-ignored — never commit them.
