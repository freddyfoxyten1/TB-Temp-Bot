require('dotenv').config({ path: require('node:path').join(__dirname, '..', '.env') });
const { Client, GatewayIntentBits, Events, REST, Routes, SlashCommandBuilder, ActivityType } = require('discord.js');
const db = require('./db');
const { startWebServer } = require('./web');
const { setupAutoRole } = require('./features/autoRole');

const { DISCORD_TOKEN, CLIENT_ID } = process.env;
if (!DISCORD_TOKEN || !CLIENT_ID) {
  console.error('Missing DISCORD_TOKEN or CLIENT_ID in .env');
  process.exit(1);
}

// ---- Slash commands ----
const commands = [
  {
    data: new SlashCommandBuilder().setName('ping').setDescription('Check that the bot is alive'),
    async execute(interaction) {
      await interaction.reply(`Pong! 🏓 ${Math.round(interaction.client.ws.ping)}ms`);
    },
  },
  {
    data: new SlashCommandBuilder().setName('uptime').setDescription('How long the bot has been online'),
    async execute(interaction) {
      const s = Math.floor(process.uptime());
      const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
      await interaction.reply(`Online for ${d}d ${h}h ${m}m`);
    },
  },
];
const commandMap = new Map(commands.map(c => [c.data.name, c]));

// ---- Client ----
function createClient({ members }) {
  const intents = [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates];
  if (members) intents.push(GatewayIntentBits.GuildMembers);
  const client = new Client({ intents });

  client.once(Events.ClientReady, async c => {
    console.log(`Logged in as ${c.user.tag}`);
    c.user.setActivity('Tombase Studio', { type: ActivityType.Watching });
    try {
      const rest = new REST().setToken(DISCORD_TOKEN);
      await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands.map(cmd => cmd.data.toJSON()) });
      console.log(`Registered ${commands.length} slash commands`);
    } catch (err) {
      console.error('Failed to register commands:', err);
    }
  });

  client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isChatInputCommand()) return;
    const cmd = commandMap.get(interaction.commandName);
    if (!cmd) return;
    try {
      await cmd.execute(interaction);
    } catch (err) {
      console.error(err);
      const msg = { content: 'Something went wrong running that command.', ephemeral: true };
      if (interaction.replied || interaction.deferred) await interaction.followUp(msg).catch(() => {});
      else await interaction.reply(msg).catch(() => {});
    }
  });

  if (members) setupAutoRole(client);
  return client;
}

let client = createClient({ members: true });

// Log errors instead of crashing; Render restarts the service if it does crash.
process.on('unhandledRejection', err => console.error('Unhandled rejection:', err));

startWebServer(() => client);

async function login() {
  try {
    await client.login(DISCORD_TOKEN);
  } catch (err) {
    if (/disallowed intents/i.test(err.message)) {
      console.error('Server Members Intent is OFF in the Developer Portal - auto-role disabled until it is turned on.');
      client.destroy();
      client = createClient({ members: false });
      await client.login(DISCORD_TOKEN);
    } else {
      throw err;
    }
  }
}

db.init()
  .catch(err => console.error('Database setup failed:', err.message))
  .finally(() => login().catch(err => console.error('Login failed:', err)));
