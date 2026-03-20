const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '..', '..', 'data', 'config.json');

function load() {
  try {
    const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return { channels: [] };
  }
}

function save(config) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf-8');
}

function addChannel(youtubeChannelId, name, discordChannelId) {
  const config = load();
  const existing = config.channels.find(c => c.youtubeChannelId === youtubeChannelId);
  if (existing) return null;
  const entry = { youtubeChannelId, name, discordChannelId, lastVideoId: null };
  config.channels.push(entry);
  save(config);
  return entry;
}

function removeChannel(youtubeChannelId) {
  const config = load();
  const idx = config.channels.findIndex(c => c.youtubeChannelId === youtubeChannelId);
  if (idx === -1) return false;
  config.channels.splice(idx, 1);
  save(config);
  return true;
}

function setNotifyChannel(youtubeChannelId, discordChannelId) {
  const config = load();
  const entry = config.channels.find(c => c.youtubeChannelId === youtubeChannelId);
  if (!entry) return false;
  entry.discordChannelId = discordChannelId;
  save(config);
  return true;
}

function updateLastVideo(youtubeChannelId, videoId) {
  const config = load();
  const entry = config.channels.find(c => c.youtubeChannelId === youtubeChannelId);
  if (!entry) return;
  entry.lastVideoId = videoId;
  save(config);
}

function getChannels() {
  return load().channels;
}

module.exports = { load, save, addChannel, removeChannel, setNotifyChannel, updateLastVideo, getChannels };
