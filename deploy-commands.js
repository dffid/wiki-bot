// deploy-commands.js
// Jalankan file ini SEKALI untuk mendaftarkan slash commands ke Discord
// npm run deploy

require('dotenv').config();
const { REST, Routes } = require('discord.js');
const wiki = require('./commands/wiki');
const search = require('./commands/search');

const commands = [wiki.data, search.data].map(cmd => cmd.toJSON());

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log('⏳ Mendaftarkan slash commands...');

    await rest.put(
      Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
      { body: commands }
    );

    console.log('✅ Slash commands berhasil didaftarkan!');
    console.log('   Commands tersedia: /wiki, /search');
  } catch (err) {
    console.error('❌ Gagal mendaftarkan commands:', err);
    process.exit(1);
  }
})();
