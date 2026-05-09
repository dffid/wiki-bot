// commands/search.js
// Cari beberapa artikel sekaligus, tampilkan dropdown untuk memilih

const {
  SlashCommandBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder
} = require('discord.js');
const { searchArticles, getSummary, stripHtml } = require('../utils/wikipedia');
const { buildArticleEmbed, buildErrorEmbed } = require('../utils/embed');

// ID unik untuk select menu agar bisa dikenali di interactionCreate
const MENU_ID_PREFIX = 'wiki_select';

module.exports = {
  data: new SlashCommandBuilder()
    .setName('search')
    .setDescription('Cari beberapa artikel Wikipedia sekaligus')
    .addStringOption(opt =>
      opt.setName('query')
        .setDescription('Kata kunci pencarian')
        .setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('bahasa')
        .setDescription('Pilih bahasa Wikipedia (default: Indonesia)')
        .setRequired(false)
        .addChoices(
          { name: '🇮🇩 Indonesia', value: 'id' },
          { name: '🇬🇧 Inggris', value: 'en' }
        )
    ),

  async execute(interaction) {
    const query = interaction.options.getString('query');
    const lang = interaction.options.getString('bahasa') ?? 'id';

    await interaction.deferReply();

    try {
      const results = await searchArticles(query, lang, 8);

      if (results.length === 0) {
        return interaction.editReply({
          embeds: [buildErrorEmbed(`Tidak ada hasil untuk **"${query}"**.\nCoba kata kunci yang berbeda.`)]
        });
      }

      const options = results.map(item => ({
        label: item.title.slice(0, 100),
        description: stripHtml(item.snippet).slice(0, 100),
        value: `${item.title}|||${lang}` // encode lang ke dalam value
      }));

      const row = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId(MENU_ID_PREFIX)
          .setPlaceholder('Pilih artikel untuk ditampilkan...')
          .addOptions(options)
      );

      interaction.editReply({
        embeds: [{
          color: 0x6c757d,
          description: `🔍 Ditemukan **${results.length}** hasil untuk **"${query}"** (${lang === 'id' ? '🇮🇩 ID' : '🇬🇧 EN'})\nPilih salah satu dari menu di bawah:`
        }],
        components: [row]
      });

    } catch (err) {
      console.error('[search]', err);
      interaction.editReply({ embeds: [buildErrorEmbed('Terjadi kesalahan saat mencari. Coba lagi nanti.')] });
    }
  },

  // Handler saat user memilih dari dropdown (dipanggil dari index.js)
  menuId: MENU_ID_PREFIX,

  async handleSelect(interaction) {
    const [title, lang] = interaction.values[0].split('|||');
    await interaction.deferUpdate();

    try {
      const data = await getSummary(title, lang);

      if (!data) {
        return interaction.editReply({
          embeds: [buildErrorEmbed(`Gagal memuat artikel **${title}**.`)],
          components: []
        });
      }

      interaction.editReply({
        embeds: [buildArticleEmbed(data, lang)],
        components: [] // hapus dropdown setelah dipilih
      });

    } catch (err) {
      console.error('[search:select]', err);
      interaction.editReply({
        embeds: [buildErrorEmbed('Gagal memuat artikel.')],
        components: []
      });
    }
  }
};
