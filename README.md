# Discord Giveaway Bot

A ready-to-deploy Discord giveaway bot. Timed giveaways with button entry, automatic winner draws, early end, and reroll — all without writing code.

**No coding required.** Configure via `.env` and `config.json`.


> RootBench **Lite** (free) — giveaways with button entry & auto-draw.
>
> Not affiliated with or endorsed by Discord Inc.

## Upgrade to Pro

Pro adds:

- Entry requirements: required role and minimum account age
- Concurrent giveaways with a configurable max and `/giveaway list`
- SQLite or Postgres storage instead of JSON files
- Docker, Railway, and Render deploy configs

**[Get Giveaway Bot Pro — $9](https://rootbench.gumroad.com/l/abksfl)**

Browse the [full RootBench store](https://rootbench.gumroad.com) or grab every Pro bot in the [All-Access Bundle — $39](https://rootbench.gumroad.com/l/mtlwwp).

## Features

| Command | What it does |
|---------|--------------|
| `/giveaway start` | Start a timed giveaway (prize, duration, winner count) |
| `/giveaway end` | End early and draw winners now |
| `/giveaway reroll` | Pick new winners from an ended giveaway |

- Button **Enter** / **Leave** on the giveaway message
- Auto-draw when the timer hits zero (survives bot restarts)
- Winner announcement in the channel

## Quick Start (15 minutes)

### 1. Create the Discord application

1. Open the [Discord Developer Portal](https://discord.com/developers/applications) → **New Application** → name it → **Create**.
2. **Bot** tab → **Add Bot** → **Reset Token** → copy the token.
3. No privileged intents needed for this bot.
4. **OAuth2 → URL Generator**:
   - Scopes: `bot`, `applications.commands`
   - Bot permissions: Send Messages, Embed Links, Use Slash Commands, Read Message History, View Channels
5. Open the invite URL, pick your server → **Authorize**.
6. **OAuth2 → General** → copy the **Client ID**.

**Invite link** (replace `YOUR_CLIENT_ID`):

```
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=277025508352&scope=bot%20applications.commands
```

Permissions integer: `277025508352`

### 2. Fill in your config

```bash
cp .env.example .env
cp config.example.json config.json
```

Edit `.env`:

```
DISCORD_TOKEN=paste_token_here
CLIENT_ID=paste_client_id_here
GUILD_ID=paste_your_server_id_here
```

### 3. Install, deploy, start

```bash
npm install
npm run deploy
npm start
```

Try `/giveaway start prize:Nitro duration:10m winners:1`.

## Hosting 24/7

| Option | Notes |
|--------|-------|
| **Railway** | Set env vars in the dashboard and deploy |
| **Pterodactyl / bot host** | Startup command: `node index.js` |
| **VPS + pm2** | `pm2 start index.js --name giveaway-bot` |
| **Your PC** | Fine for testing only |

## Config reference

### `.env`

| Variable | Required | Description |
|----------|----------|-------------|
| `DISCORD_TOKEN` | Yes | Bot token |
| `CLIENT_ID` | Yes | Application / Client ID |
| `GUILD_ID` | No | Instant slash-command deploy to one server |

### `config.json`

| Key | Description |
|-----|-------------|
| `embedColor` | Active giveaway embed color (hex) |
| `embedColorEnded` | Ended giveaway embed color |
| `minDurationSeconds` | Minimum giveaway length (default 10) |
| `maxWinners` | Cap on winners per giveaway (default 20) |
| `messages.*` | Customize entered/left/won/no-entrants text. `{winners}` and `{prize}` are replaced. |
| `features.allowLeave` | Show the Leave button (default true) |

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Commands missing | Run `npm run deploy`. Global deploys can take ~1 hour without `GUILD_ID`. |
| Timer didn't fire | Make sure the bot stayed online. Active giveaways are re-scheduled on startup. |
| `Missing DISCORD_TOKEN` | Copy `.env.example` → `.env` and fill it in |

## Scripts

| Script | What it does |
|--------|----------------|
| `npm start` | Run the bot |
| `npm run deploy` | Register slash commands |
| `npm run check` | Syntax-check every `.js` file |
| `npm test` | Unit tests (no Discord connection) |

## License

MIT — free to use, modify, and share. See `LICENSE`.