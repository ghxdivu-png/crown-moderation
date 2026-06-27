import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  GuildMember,
  TextChannel,
  PermissionFlagsBits,
  OverwriteType,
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
    .setName("lock")
    .setDescription("Lock a channel so members cannot send messages")
    .addChannelOption((o) =>
      o.setName("channel").setDescription("Channel to lock (defaults to current)").setRequired(false)
    )
    .addStringOption((o) =>
      o.setName("reason").setDescription("Reason for locking").setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const moderator = interaction.member as GuildMember;

    if (!hasPermission(moderator, PermissionFlagsBits.ManageChannels)) {
      await interaction.reply({ embeds: [permissionErrorEmbed()], ephemeral: true });
      return;
    }

    const channel = (interaction.options.getChannel("channel") ?? interaction.channel) as TextChannel;
    const reason = interaction.options.getString("reason") ?? "No reason provided";

    if (!channel.isTextBased()) {
      await interaction.reply({ embeds: [errorEmbed("Invalid Channel", "Only text channels can be locked.")], ephemeral: true });
      return;
    }

    try {
      const everyoneRole = interaction.guild!.roles.everyone;
      await channel.permissionOverwrites.edit(everyoneRole, {
        SendMessages: false,
      }, { type: OverwriteType.Role, reason: `${moderator.user.tag}: ${reason}` });

      await interaction.reply({
        embeds: [successEmbed("Channel Locked", `🔒 ${channel} has been locked.\n**Reason:** ${reason}`)],
      });
    } catch {
      await interaction.reply({ embeds: [errorEmbed("Lock Failed", "Failed to lock this channel.")], ephemeral: true });
    }
  },
};

export default command;
