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
    .setName("unlock")
    .setDescription("Unlock a channel so members can send messages again")
    .addChannelOption((o) =>
      o.setName("channel").setDescription("Channel to unlock (defaults to current)").setRequired(false)
    )
    .addStringOption((o) =>
      o.setName("reason").setDescription("Reason for unlocking").setRequired(false)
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
      await interaction.reply({ embeds: [errorEmbed("Invalid Channel", "Only text channels can be unlocked.")], ephemeral: true });
      return;
    }

    try {
      const everyoneRole = interaction.guild!.roles.everyone;
      await channel.permissionOverwrites.edit(everyoneRole, {
        SendMessages: null, // reset to default (inherit from category/server)
      }, { type: OverwriteType.Role, reason: `${moderator.user.tag}: ${reason}` });

      await interaction.reply({
        embeds: [successEmbed("Channel Unlocked", `🔓 ${channel} has been unlocked.\n**Reason:** ${reason}`)],
      });
    } catch {
      await interaction.reply({ embeds: [errorEmbed("Unlock Failed", "Failed to unlock this channel.")], ephemeral: true });
    }
  },
};

export default command;
