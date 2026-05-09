// commands/wiki.js
// Tampilkan ringkasan satu artikel Wikipedia dengan autocomplete

const { SlashCommandBuilder } = require('discord.js');
const { getSummary, searchArticles } = require('../utils/wikipedia');
const { buildArticleEmbed, buildErrorEmbed } = require('../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('wiki')
    .setDescription('Tampilkan ringkasan artikel Wikipedia')
    .addStringOption(opt =>
      opt.setName('topik')
        .setDescription('Nama topik atau artikel')
        .setRequired(true)
        .setAutocomplete(true)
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

  // Handler autocomplete — dipanggil saat user mengetik
  async autocomplete(interaction) {
    const query = interaction.options.getFocused();
    const lang = interaction.options.getString('bahasa') ?? 'id';

    if (query.length < 2) return interaction.respond([]);

    try {
      const results = await searchArticles(query, lang, 7);
      const choices = results.map(r => ({
        name: r.title.slice(0, 100),
        value: r.title
      }));
      await interaction.respond(choices);
    } catch {
      await interaction.respond([]);
    }
  },

  // Handler command utama
  async execute(interaction) {
    const topik = interaction.options.getString('topik');
    const lang = interaction.options.getString('bahasa') ?? 'id';

    await interaction.deferReply();

    try {
      const data = await getSummary(topik, lang);

      if (!data) {
        return interaction.editReply({
          embeds: [buildErrorEmbed(`Artikel **${topik}** tidak ditemukan di Wikipedia ${lang.toUpperCase()}.\nCoba gunakan \`/search\` untuk mencari.`)]
        });
      }

      interaction.editReply({ embeds: [buildArticleEmbed(data, lang)] });

    } catch (err) {
      console.error('[wiki]', err);
      interaction.editReply({ embeds: [buildErrorEmbed('Terjadi kesalahan saat mengambil data. Coba lagi nanti.')] });
    }
  }
};
