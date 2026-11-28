// Storage in a Supabase Postgres database (set DATABASE_URL).
// Render's free plan wipes local files on restart, so nothing is saved to disk.
const { Pool } = require('pg');

const url = (process.env.DATABASE_URL || '').trim();
const pool = url
  ? new Pool({ connectionString: url, ssl: { rejectUnauthorized: false }, max: 5 })
  : null;

if (!pool) console.warn('DATABASE_URL not set - the bot will run, but nothing can be saved.');

async function init() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS guild_settings (
      guild_id TEXT NOT NULL,
      key      TEXT NOT NULL,
      value    TEXT,
      PRIMARY KEY (guild_id, key)
    )
  `);
  console.log('Database ready');
}

function requirePool() {
  if (!pool) throw new Error('Database not configured (DATABASE_URL missing)');
  return pool;
}

async function getSetting(guildId, key) {
  const { rows } = await requirePool().query(
    'SELECT value FROM guild_settings WHERE guild_id = $1 AND key = $2', [guildId, key]);
  return rows[0]?.value ?? null;
}

async function setSetting(guildId, key, value) {
  await requirePool().query(
    `INSERT INTO guild_settings (guild_id, key, value) VALUES ($1, $2, $3)
     ON CONFLICT (guild_id, key) DO UPDATE SET value = EXCLUDED.value`, [guildId, key, value]);
}

async function ping() {
  if (!pool) return false;
  try { await pool.query('SELECT 1'); return true; } catch { return false; }
}

module.exports = { pool, init, getSetting, setSetting, ping };
