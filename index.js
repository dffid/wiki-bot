// index.js
// Entry point bot

require('dotenv').config();
const { Client, GatewayIntentBits, Collection } = require('discord.js');
const cache = require('./utils/cache');
const wikiCmd = require('./commands/wiki');
const searchCmd = require('./commands/search');

// ── Setup client ──────────────────────────────────────────────
const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

// Daftarkan semua commands ke Collection
client.commands = new Collection();
client.commands.set('wiki', wikiCmd);
client.commands.set('search', searchCmd);

// Mulai cleanup cache secara periodik (setiap 5 menit)
cache.startCleanup();

// ── Event: Bot siap ──────────────────────────────────────────
client.once('ready', () => {
  console.log(`✅ Bot aktif sebagai: ${client.user.tag}`);
  console.log(`📡 Melayani ${client.guilds.cache.size} server`);

  client.user.setActivity('/wiki | /search', { type: 3 }); // type 3 = "Watching"
});

// ── Event: Interaksi masuk ───────────────────────────────────
client.on('interactionCreate', async interaction => {

  // 1. Slash command
  if (interaction.isChatInputCommand()) {
    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
      await command.execute(interaction);
    } catch (err) {
      console.error(`[Error: /${interaction.commandName}]`, err);
      const msg = { content: '❌ Terjadi kesalahan internal.', ephemeral: true };
      interaction.replied || interaction.deferred
        ? interaction.followUp(msg)
        : interaction.reply(msg);
    }
    return;
  }

  // 2. Autocomplete
  if (interaction.isAutocomplete()) {
    const command = client.commands.get(interaction.commandName);
    if (command?.autocomplete) {
      try {
        await command.autocomplete(interaction);
      } catch {
        // Autocomplete gagal tidak perlu error besar, cukup balas kosong
        await interaction.respond([]).catch(() => {});
      }
    }
    return;
  }

  // 3. Select menu (dropdown dari /search)
  if (interaction.isStringSelectMenu()) {
    if (interaction.customId === searchCmd.menuId) {
      try {
        await searchCmd.handleSelect(interaction);
      } catch (err) {
        console.error('[Error: search:select]', err);
      }
    }
    return;
  }
});

// ── Error handling global ────────────────────────────────────
process.on('unhandledRejection', (err) => {
  console.error('[UnhandledRejection]', err);
});

// ── Login ────────────────────────────────────────────────────
client.login(process.env.DISCORD_TOKEN);
