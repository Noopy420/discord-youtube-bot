const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const store = require('../services/store');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('list-channels')
    .setDescription('List all tracked YouTube channels'),

  async execute(interaction) {
    const channels = store.getChannels();
    if (channels.length === 0) {
      return interaction.reply({ content: 'No YouTube channels are being tracked yet. Use `/add-channel` to start.', ephemeral: true });
    }

    const embed = new EmbedBuilder()
      .setTitle('Tracked YouTube Channels')
      .setColor(0xFF0000)
      .setDescription(
        channels.map((c, i) =>
          `**${i + 1}.** ${c.name}\n` +
          `   Posting in: <#${c.discordChannelId}>\n` +
          `   ID: \`${c.youtubeChannelId}\``
        ).join('\n\n')
      );

    return interaction.reply({ embeds: [embed] });
  },
};
