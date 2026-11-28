# TB Temp Bot

Discord bot (discord.js v14). Runs 24/7 for free on **Render**, kept awake by **UptimeRobot**, with data in **Supabase** — the same setup as the NRPCAD bots.

## Commands
- `/ping` – check the bot is alive
- `/uptime` – how long it's been online

## How it stays online
- Render's free web service sleeps after 15 minutes without visits.
- The bot runs a tiny web page at `/healthz`; UptimeRobot visits it every 5 minutes so it never sleeps.
- Render gives 750 free hours per month per account — enough for **one** service running 24/7.

## Setup

### 1. Supabase (database)
1. Create a free project at supabase.com (region: London / eu-west-2).
2. Project → **Connect** → copy the **Session pooler** connection string and put your database password into it.

### 2. Render (hosting)
1. render.com → **New → Blueprint** → connect `freddyfoxyten1/tb-temp-bot`.
2. When asked, fill in `DISCORD_TOKEN` (bot token) and `DATABASE_URL` (from Supabase).
3. Wait for the deploy, then open `https://tb-temp-bot.onrender.com/healthz` — it should say `"bot":"online"`.

### 3. UptimeRobot (keep awake)
uptimerobot.com → **New monitor** → HTTP(s) → URL `https://<your-service>.onrender.com/healthz` → interval 5 minutes.

## Secrets
`DISCORD_TOKEN` and `DATABASE_URL` live only in the Render dashboard and your local `.env`. `.env` is git-ignored — never commit it.

## Running locally
Fill in `.env` (`DISCORD_TOKEN`, `CLIENT_ID`, `DATABASE_URL`), then `npm install && npm start`.
