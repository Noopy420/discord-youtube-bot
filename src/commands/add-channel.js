const { SlashCommandBuilder, ChannelType } = require('discord.js');
const { resolveChannelId, getChannelName } = require('../services/youtube');
const store = require('../services/store');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('add-channel')
    .setDescription('Track a YouTube channel for new video notifications')
    .addStringOption(opt =>
      opt.setName('youtube')
        .setDescription('YouTube channel URL, @handle, or channel ID')
        .setRequired(true))
    .addChannelOption(opt =>
      opt.setName('discord-channel')
        .setDescription('Discord channel to post notifications in (defaults to current)')
        .addChannelTypes(ChannelType.GuildText)),

  async execute(interaction) {
    await interaction.deferReply();
    const input = interaction.options.getString('youtube');
    const discordChannel = interaction.options.getChannel('discord-channel') || interaction.channel;

    const channelId = await resolveChannelId(input);
    if (!channelId) {
      return interaction.editReply('Could not resolve that YouTube channel. Try using the channel URL or ID.');
    }

    const name = await getChannelName(channelId);
    const result = store.addChannel(channelId, name, discordChannel.id);
    if (!result) {
      return interaction.editReply(`**${name}** is already being tracked.`);
    }

    return interaction.editReply(
      `Now tracking **${name}**!\nNew videos will be posted in <#${discordChannel.id}>.`
    );
  },
};
