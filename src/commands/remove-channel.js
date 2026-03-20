const { SlashCommandBuilder } = require('discord.js');
const store = require('../services/store');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('remove-channel')
    .setDescription('Stop tracking a YouTube channel')
    .addStringOption(opt =>
      opt.setName('youtube')
        .setDescription('YouTube channel name or ID to remove')
        .setRequired(true)
        .setAutocomplete(true)),

  async autocomplete(interaction) {
    const focused = interaction.options.getFocused().toLowerCase();
    const channels = store.getChannels();
    const filtered = channels
      .filter(c => c.name.toLowerCase().includes(focused) || c.youtubeChannelId.includes(focused))
      .slice(0, 25);
    await interaction.respond(
      filtered.map(c => ({ name: c.name, value: c.youtubeChannelId }))
    );
  },

  async execute(interaction) {
    const input = interaction.options.getString('youtube');
    const channels = store.getChannels();
    const match = channels.find(
      c => c.youtubeChannelId === input || c.name.toLowerCase() === input.toLowerCase()
    );

    if (!match) {
      return interaction.reply({ content: 'That channel is not being tracked.', ephemeral: true });
    }

    store.removeChannel(match.youtubeChannelId);
    return interaction.reply(`Stopped tracking **${match.name}**.`);
  },
};
