// Simple SQLite storage. The database file lives in ./data/bot.db on the server.
const path = require('node:path');
const fs = require('node:fs');
const Database = require('better-sqlite3');

const dataDir = path.join(__dirname, '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'bot.db'));
db.pragma('journal_mode = WAL');

// Per-server settings stored as key/value pairs.
db.exec(`
  CREATE TABLE IF NOT EXISTS guild_settings (
    guild_id TEXT NOT NULL,
    key      TEXT NOT NULL,
    value    TEXT,
    PRIMARY KEY (guild_id, key)
  );
`);

const getStmt = db.prepare('SELECT value FROM guild_settings WHERE guild_id = ? AND key = ?');
const setStmt = db.prepare(`
  INSERT INTO guild_settings (guild_id, key, value) VALUES (?, ?, ?)
  ON CONFLICT (guild_id, key) DO UPDATE SET value = excluded.value
`);

module.exports = {
  db,
  getSetting: (guildId, key) => getStmt.get(guildId, key)?.value ?? null,
  setSetting: (guildId, key, value) => setStmt.run(guildId, key, value),
};
