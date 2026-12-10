'use strict';

const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const { parseDurationMs, drawWinners } = require('../utils/drawWinners');

function buildEmbed(giveaway, statusLabel) {
  const endsUnix = Math.floor(giveaway.endsAt / 1000);
  return new EmbedBuilder()
    .setColor(giveaway.ended ? 0x95a5a6 : 0xe91e63)
    .setTitle(`🎁 Giveaway: ${giveaway.prize}`)
    .setDescription(
      [
        `**Hosted by:** <@${giveaway.hostId}>`,
        `**Winners:** ${giveaway.winnersCount}`,
        `**Entries:** ${giveaway.entrants.length}`,
        giveaway.ended
          ? `**Status:** Ended`
          : `**Ends:** <t:${endsUnix}:R> (<t:${endsUnix}:f>)`,
        statusLabel ? `\n${statusLabel}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    )
    .setFooter({ text: `ID: ${giveaway.id}` })
    .setTimestamp(giveaway.endsAt);
}

function entryRow(giveawayId, disabled = false) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`giveaway:enter:${giveawayId}`)
      .setLabel('Enter')
      .setStyle(ButtonStyle.Success)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId(`giveaway:leave:${giveawayId}`)
      .setLabel('Leave')
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled),
  );
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('giveaway')
    .setDescription('Create and manage giveaways')
    .addSubcommand((s) =>
      s
        .setName('start')
        .setDescription('Start a new giveaway')
        .addStringOption((o) => o.setName('prize').setDescription('What are you giving away?').setRequired(true))
        .addStringOption((o) =>
          o.setName('duration').setDescription('How long (e.g. 10m, 1h, 1d)').setRequired(true),
        )
        .addIntegerOption((o) =>
          o.setName('winners').setDescription('Number of winners').setRequired(true).setMinValue(1).setMaxValue(20),
        ),
    )
    .addSubcommand((s) =>
      s
        .setName('end')
        .setDescription('End a giveaway early and draw winners')
        .addStringOption((o) => o.setName('id').setDescription('Giveaway ID').setRequired(true)),
    )
    .addSubcommand((s) =>
      s
        .setName('reroll')
        .setDescription('Reroll winners for an ended giveaway')
        .addStringOption((o) => o.setName('id').setDescription('Giveaway ID').setRequired(true)),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  buildEmbed,
  entryRow,

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const store = interaction.client.giveaways;

    if (sub === 'start') {
      const prize = interaction.options.getString('prize', true);
      const durationRaw = interaction.options.getString('duration', true);
      const winnersCount = interaction.options.getInteger('winners', true);
      const ms = parseDurationMs(durationRaw);

      if (!ms || ms < 10_000) {
        return interaction.reply({
          content: 'Invalid duration. Use e.g. `30s`, `10m`, `2h`, `1d` (minimum 10 seconds).',
          ephemeral: true,
        });
      }

      const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const endsAt = Date.now() + ms;

      await interaction.deferReply();
      const placeholder = {
        id,
        prize,
        winnersCount,
        endsAt,
        hostId: interaction.user.id,
        entrants: [],
        ended: false,
      };

      const msg = await interaction.editReply({
        embeds: [buildEmbed(placeholder)],
        components: [entryRow(id)],
      });

      store.create({
        id,
        channelId: interaction.channelId,
        messageId: msg.id,
        guildId: interaction.guildId,
        prize,
        winnersCount,
        endsAt,
        hostId: interaction.user.id,
      });

      interaction.client.scheduleGiveaway(id);
      return;
    }

    if (sub === 'end') {
      const id = interaction.options.getString('id', true);
      const giveaway = store.get(id);
      if (!giveaway) {
        return interaction.reply({ content: 'Giveaway not found.', ephemeral: true });
      }
      if (giveaway.ended) {
        return interaction.reply({ content: 'That giveaway already ended.', ephemeral: true });
      }
      await interaction.client.finishGiveaway(id, { early: true });
      return interaction.reply({ content: `Ended giveaway \`${id}\` and drew winners.` });
    }

    if (sub === 'reroll') {
      const id = interaction.options.getString('id', true);
      const giveaway = store.get(id);
      if (!giveaway) {
        return interaction.reply({ content: 'Giveaway not found.', ephemeral: true });
      }
      if (!giveaway.ended) {
        return interaction.reply({ content: 'Giveaway is still active. Use `/giveaway end` first.', ephemeral: true });
      }
      const winners = drawWinners(giveaway.entrants, giveaway.winnersCount);
      store.end(id, winners); // refresh drawnWinners
      const mention = winners.length ? winners.map((w) => `<@${w}>`).join(', ') : 'No valid entrants.';
      return interaction.reply({ content: `Rerolled giveaway \`${id}\` (**${giveaway.prize}**): ${mention}` });
    }
  },
};
