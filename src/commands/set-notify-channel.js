const { SlashCommandBuilder, ChannelType } = require('discord.js');
const store = require('../services/store');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('set-notify-channel')
    .setDescription('Change which Discord channel a YouTube channel posts to')
    .addStringOption(opt =>
      opt.setName('youtube')
        .setDescription('YouTube channel name or ID')
        .setRequired(true)
        .setAutocomplete(true))
    .addChannelOption(opt =>
      opt.setName('discord-channel')
        .setDescription('New Discord channel for notifications')
        .setRequired(true)
        .addChannelTypes(ChannelType.GuildText)),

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
    const discordChannel = interaction.options.getChannel('discord-channel');

    const channels = store.getChannels();
    const match = channels.find(
      c => c.youtubeChannelId === input || c.name.toLowerCase() === input.toLowerCase()
    );

    if (!match) {
      return interaction.reply({ content: 'That channel is not being tracked.', ephemeral: true });
    }

    store.setNotifyChannel(match.youtubeChannelId, discordChannel.id);
    return interaction.reply(`**${match.name}** will now post to <#${discordChannel.id}>.`);
  },
};
