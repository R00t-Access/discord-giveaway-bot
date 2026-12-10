'use strict';

require('dotenv').config();

const fs = require('fs');
const path = require('path');
const { Client, Collection, GatewayIntentBits, Events } = require('discord.js');
const { GiveawayStore } = require('./utils/giveawayStore');
const { drawWinners } = require('./utils/drawWinners');
const { loadConfig, parseColor } = require('./utils/config');
const giveawayCmd = require('./commands/giveaway');

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error('Missing DISCORD_TOKEN. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const config = loadConfig(__dirname);

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

client.config = config;
client.embedColor = parseColor(config.embedColor, 0xe91e63);
client.commands = new Collection();
client.giveaways = new GiveawayStore(path.join(__dirname, 'data', 'giveaways.json'));
client._timers = new Map();

const commandsPath = path.join(__dirname, 'commands');
for (const file of fs.readdirSync(commandsPath).filter((f) => f.endsWith('.js'))) {
  const command = require(path.join(commandsPath, file));
  if (command.data && command.execute) {
    client.commands.set(command.data.name, command);
  }
}

async function updateGiveawayMessage(giveaway, { disabled = false, statusLabel } = {}) {
  try {
    const channel = await client.channels.fetch(giveaway.channelId);
    const message = await channel.messages.fetch(giveaway.messageId);
    await message.edit({
      embeds: [giveawayCmd.buildEmbed(giveaway, statusLabel)],
      components: [giveawayCmd.entryRow(giveaway.id, disabled)],
    });
  } catch (err) {
    console.error(`Failed to update giveaway message ${giveaway.id}:`, err.message);
  }
}

client.finishGiveaway = async function finishGiveaway(id, { early = false } = {}) {
  const giveaway = client.giveaways.get(id);
  if (!giveaway || giveaway.ended) return;

  const winners = drawWinners(giveaway.entrants, giveaway.winnersCount);
  const ended = client.giveaways.end(id, winners);

  if (client._timers.has(id)) {
    clearTimeout(client._timers.get(id));
    client._timers.delete(id);
  }

  const mention = winners.length ? winners.map((w) => `<@${w}>`).join(', ') : 'No valid entrants — no winners.';
  const label = early
    ? `Ended early.\n**Winners:** ${mention}`
    : `**Winners:** ${mention}`;

  await updateGiveawayMessage(ended, { disabled: true, statusLabel: label });

  try {
    const channel = await client.channels.fetch(ended.channelId);
    await channel.send({
      content: winners.length
        ? `Congratulations ${mention}! You won **${ended.prize}**!`
        : `Giveaway for **${ended.prize}** ended with no entrants.`,
    });
  } catch (err) {
    console.error('Failed to announce winners:', err.message);
  }
};

client.scheduleGiveaway = function scheduleGiveaway(id) {
  const giveaway = client.giveaways.get(id);
  if (!giveaway || giveaway.ended) return;
  if (client._timers.has(id)) clearTimeout(client._timers.get(id));

  const delay = Math.max(0, giveaway.endsAt - Date.now());
  const timer = setTimeout(() => {
    client.finishGiveaway(id).catch((err) => console.error(err));
  }, delay);
  // Don't keep the process alive solely for this timer in edge cases
  if (typeof timer.unref === 'function') timer.unref();
  client._timers.set(id, timer);
};

client.once(Events.ClientReady, (c) => {
  console.log(`Logged in as ${c.user.tag}`);
  for (const g of client.giveaways.all()) {
    if (!g.ended) client.scheduleGiveaway(g.id);
  }
});

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;
      await command.execute(interaction);
      return;
    }

    if (interaction.isButton()) {
      const [ns, action, id] = interaction.customId.split(':');
      if (ns !== 'giveaway') return;

      if (action === 'enter') {
        const result = client.giveaways.addEntrant(id, interaction.user.id);
        if (!result.ok) {
          return interaction.reply({ content: result.reason, ephemeral: true });
        }
        const g = client.giveaways.get(id);
        await updateGiveawayMessage(g);
        return interaction.reply({ content: config.messages?.entered || 'You are entered! Good luck.', ephemeral: true });
      }

      if (action === 'leave') {
        const result = client.giveaways.removeEntrant(id, interaction.user.id);
        if (!result.ok) {
          return interaction.reply({ content: result.reason || 'Could not leave.', ephemeral: true });
        }
        const g = client.giveaways.get(id);
        await updateGiveawayMessage(g);
        return interaction.reply({ content: config.messages?.left || 'You left the giveaway.', ephemeral: true });
      }
    }
  } catch (err) {
    console.error(err);
    const payload = { content: 'Something went wrong.', ephemeral: true };
    if (interaction.replied || interaction.deferred) await interaction.followUp(payload).catch(() => {});
    else await interaction.reply(payload).catch(() => {});
  }
});

client.login(token);
