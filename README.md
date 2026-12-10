# discord-giveaway-bot

Portfolio Discord **giveaway** bot built with [discord.js](https://discord.js.org/) v14.

Start timed giveaways with button entry, automatic winner draws, early end, and reroll — fair Fisher–Yates selection, persisted to JSON so restarts don't lose active giveaways.

> Demo / proof-of-work project for freelance Discord bot gigs. MIT licensed.

## Features

| Command / UI | Description |
|--------------|-------------|
| `/giveaway start` | Prize + duration (`10m`, `1h`, `1d`) + winner count |
| **Enter** / **Leave** buttons | Users join or leave without reactions |
| Auto-draw | Timer fires at end; announces winners in-channel |
| `/giveaway end` | End early and draw now |
| `/giveaway reroll` | Draw new winners from the same entrant pool |

Giveaways survive bot restarts via `data/giveaways.json`.

## Setup

### 1. Create a Discord application

1. Open the [Discord Developer Portal](https://discord.com/developers/applications) → **New Application**.
2. Under **Bot**, click **Add Bot** → **Reset Token** → copy the token.
3. No privileged intents required for this bot.
4. Under **OAuth2 → URL Generator**:
   - Scopes: `bot`, `applications.commands`
   - Bot permissions: `Send Messages`, `Embed Links`, `Use Slash Commands`
5. Invite the bot. Copy the **Application ID**.

### 2. Configure

```bash
cp .env.example .env
```

```
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_application_client_id_here
# GUILD_ID=optional_dev_guild_for_fast_command_deploy
```

**Never commit `.env`.**

### 3. Install & deploy commands

```bash
npm install
npm run deploy
npm start
```

## Project layout

```
commands/giveaway.js   Slash command + embed/button builders
utils/drawWinners.js   Fair winner selection (unit-tested)
utils/giveawayStore.js JSON persistence helpers
data/                  Runtime JSON (gitignored)
test/                  Unit tests
deploy-commands.js
index.js
```

## Scripts

| Script | What it does |
|--------|----------------|
| `npm start` | Run the bot |
| `npm run deploy` | Register slash commands |
| `npm run check` | Syntax-check every `.js` file |
| `npm test` | Run unit tests (no Discord connection) |

## License

MIT
