const RSSParser = require('rss-parser');
const https = require('https');

const parser = new RSSParser({
  customFields: {
    item: [
      ['yt:videoId', 'ytVideoId'],
      ['yt:channelId', 'ytChannelId'],
    ],
  },
});

const FEED_URL = 'https://www.youtube.com/feeds/videos.xml?channel_id=';

async function fetchLatestVideo(channelId) {
  const feed = await parser.parseURL(FEED_URL + channelId);
  if (!feed.items || feed.items.length === 0) return null;
  const latest = feed.items[0];
  return {
    videoId: latest.ytVideoId,
    title: latest.title,
    url: latest.link,
    channelName: feed.title,
    published: latest.pubDate,
    thumbnail: `https://i.ytimg.com/vi/${latest.ytVideoId}/hqdefault.jpg`,
  };
}

function fetchPage(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return fetchPage(res.headers.location).then(resolve, reject);
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
      res.on('error', reject);
    }).on('error', reject);
  });
}

async function resolveChannelId(input) {
  // Already a channel ID
  if (/^UC[\w-]{22}$/.test(input)) {
    return input;
  }

  // Extract from URL
  let url = input;
  if (!url.startsWith('http')) {
    url = 'https://www.youtube.com/' + (url.startsWith('@') ? url : `@${url}`);
  }

  // /channel/UCxxx format
  const channelMatch = url.match(/\/channel\/(UC[\w-]{22})/);
  if (channelMatch) return channelMatch[1];

  // /@handle or /c/name — fetch the page and extract channel ID from meta
  const html = await fetchPage(url);
  const metaMatch = html.match(/\"externalId\":\"(UC[\w-]{22})\"/);
  if (metaMatch) return metaMatch[1];

  const linkMatch = html.match(/\/channel\/(UC[\w-]{22})/);
  if (linkMatch) return linkMatch[1];

  return null;
}

async function getChannelName(channelId) {
  try {
    const feed = await parser.parseURL(FEED_URL + channelId);
    return feed.title || 'Unknown Channel';
  } catch {
    return 'Unknown Channel';
  }
}

module.exports = { fetchLatestVideo, resolveChannelId, getChannelName };
