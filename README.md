# Discord YouTube Bot

A Discord bot that monitors YouTube channels and automatically posts new video notifications to designated Discord channels. Uses YouTube's free RSS feeds — no API key required.

## Features

- Track multiple YouTube channels for new uploads
- Assign each YouTube channel to a specific Discord notification channel
- Slash commands with autocomplete for easy management
- Rich embeds with video title, thumbnail, and link
- Polls every 5 minutes for new content

## Setup

### 1. Create a Discord Bot

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click **New Application** and give it a name
3. Go to the **Bot** tab and click **Reset Token** — copy the token
4. Go to **OAuth2 > URL Generator**
   - Select scopes: `bot`, `applications.commands`
   - Select permissions: `Send Messages`, `Embed Links`
5. Open the generated URL to invite the bot to your server

### 2. Install

```bash
git clone https://github.com/Noopy420/discord-youtube-bot.git
cd discord-youtube-bot
npm install
```

### 3. Configure

Create a `.env` file in the project root:

```env
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_application_id_here
GUILD_ID=your_discord_server_id_here
```

| Variable | Where to find it |
|---|---|
| `DISCORD_TOKEN` | Bot tab > Reset Token |
| `CLIENT_ID` | General Information > Application ID |
| `GUILD_ID` | Right-click your Discord server > Copy Server ID |

### 4. Register Slash Commands

```bash
npm run deploy
```

### 5. Start the Bot

```bash
npm start
```

## Slash Commands

| Command | Description |
|---|---|
| `/add-channel youtube:<url> [discord-channel:#channel]` | Track a YouTube channel. Optionally specify which Discord channel to post in (defaults to current channel). |
| `/remove-channel youtube:<name>` | Stop tracking a YouTube channel (autocomplete supported). |
| `/list-channels` | List all tracked YouTube channels and their notification channels. |
| `/set-notify-channel youtube:<name> discord-channel:#channel` | Change which Discord channel gets notifications for a YouTube channel. |

## How It Works

The bot polls YouTube's public RSS feeds every 5 minutes. When a tracked channel uploads a new video, it sends a rich embed to the assigned Discord channel with the video title, thumbnail, and link.

YouTube channel URLs are accepted in multiple formats:
- `https://www.youtube.com/@ChannelHandle`
- `https://www.youtube.com/channel/UCxxxxxxxx`
- `@ChannelHandle`
- Raw channel ID (`UCxxxxxxxx`)

## License

MIT
