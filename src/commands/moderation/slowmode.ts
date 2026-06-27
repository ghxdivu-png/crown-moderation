import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  GuildMember,
  TextChannel,
  PermissionFlagsBits,
} from "discord.js";
import { Command } from "../../types/index.js";
import {
  successEmbed,
  errorEmbed,
  permissionErrorEmbed,
} from "../../utils/embeds.js";
import { hasPermission } from "../../utils/permissions.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("slowmode")
    .setDescription("Set the slowmode for a channel")
    .addIntegerOption((o) =>
      o
        .setName("seconds")
        .setDescription("Slowmode duration in seconds (0 to disable, max 21600)")
        .setMinValue(0)
        .setMaxValue(21600)
        .setRequired(true)
    )
    .addChannelOption((o) =>
      o.setName("channel").setDescription("Channel to set slowmode on (defaults to current)").setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const moderator = interaction.member as GuildMember;

    if (!hasPermission(moderator, PermissionFlagsBits.ManageChannels)) {
      await interaction.reply({ embeds: [permissionErrorEmbed()], ephemeral: true });
      return;
    }

    const seconds = interaction.options.getInteger("seconds", true);
    const channel = (interaction.options.getChannel("channel") ?? interaction.channel) as TextChannel;

    if (!("rateLimitPerUser" in channel)) {
      await interaction.reply({ embeds: [errorEmbed("Invalid Channel", "Slowmode can only be set on text channels.")], ephemeral: true });
      return;
    }

    try {
      await channel.setRateLimitPerUser(seconds);

      const message =
        seconds === 0
          ? `🔓 Slowmode has been **disabled** in ${channel}.`
          : `🕐 Slowmode set to **${seconds} second(s)** in ${channel}.`;

      await interaction.reply({ embeds: [successEmbed("Slowmode Updated", message)] });
    } catch {
      await interaction.reply({ embeds: [errorEmbed("Slowmode Failed", "Failed to update slowmode.")], ephemeral: true });
    }
  },
};

export default command;
