const { Client, GatewayIntentBits, Collection, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { fetchLatestVideo } = require('./services/youtube');
const store = require('./services/store');

const POLL_INTERVAL = 5 * 60 * 1000; // 5 minutes

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

// Load commands
client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));
for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  client.commands.set(command.data.name, command);
}

// Handle interactions
client.on('interactionCreate', async (interaction) => {
  if (interaction.isAutocomplete()) {
    const command = client.commands.get(interaction.commandName);
    if (command?.autocomplete) {
      try {
        await command.autocomplete(interaction);
      } catch (err) {
        console.error(`Autocomplete error for ${interaction.commandName}:`, err);
      }
    }
    return;
  }

  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(`Error executing ${interaction.commandName}:`, error);
    const reply = { content: 'Something went wrong running that command.', ephemeral: true };
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply(reply);
    } else {
      await interaction.reply(reply);
    }
  }
});

// Poll YouTube feeds
async function checkForNewVideos() {
  const channels = store.getChannels();
  for (const entry of channels) {
    try {
      const latest = await fetchLatestVideo(entry.youtubeChannelId);
      if (!latest) continue;

      // Skip if this is the first check (seed the lastVideoId without posting)
      if (!entry.lastVideoId) {
        store.updateLastVideo(entry.youtubeChannelId, latest.videoId);
        continue;
      }

      if (latest.videoId !== entry.lastVideoId) {
        store.updateLastVideo(entry.youtubeChannelId, latest.videoId);

        const discordChannel = await client.channels.fetch(entry.discordChannelId);
        if (!discordChannel) continue;

        const embed = new EmbedBuilder()
          .setTitle(latest.title)
          .setURL(latest.url)
          .setAuthor({ name: latest.channelName })
          .setImage(latest.thumbnail)
          .setColor(0xFF0000)
          .setTimestamp(new Date(latest.published));

        await discordChannel.send({
          content: `New video from **${latest.channelName}**!`,
          embeds: [embed],
        });

        console.log(`Posted new video: ${latest.title} from ${latest.channelName}`);
      }
    } catch (err) {
      console.error(`Error checking ${entry.name} (${entry.youtubeChannelId}):`, err.message);
    }
  }
}

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
  console.log(`Tracking ${store.getChannels().length} YouTube channel(s)`);

  // Initial check shortly after startup
  setTimeout(checkForNewVideos, 10_000);
  // Then poll on interval
  setInterval(checkForNewVideos, POLL_INTERVAL);
});

client.login(process.env.DISCORD_TOKEN);
