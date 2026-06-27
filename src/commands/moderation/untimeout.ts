import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  GuildMember,
  PermissionFlagsBits,
} from "discord.js";
import { Command } from "../../types/index.js";
import {
  successEmbed,
  errorEmbed,
  permissionErrorEmbed,
  botPermissionErrorEmbed,
  memberNotFoundEmbed,
  moderationLogEmbed,
} from "../../utils/embeds.js";
import { hasPermission, canModerate, botCanModerate } from "../../utils/permissions.js";
import { sendLog } from "../../utils/logger.js";
import { Colors } from "../../config/config.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("untimeout")
    .setDescription("Remove a timeout from a member")
    .addUserOption((o) =>
      o.setName("user").setDescription("The member to remove timeout from").setRequired(true)
    )
    .addStringOption((o) =>
      o.setName("reason").setDescription("Reason for removing the timeout").setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const moderator = interaction.member as GuildMember;
    const target = interaction.options.getMember("user") as GuildMember | null;
    const reason = interaction.options.getString("reason") ?? "No reason provided";

    if (!hasPermission(moderator, PermissionFlagsBits.ModerateMembers)) {
      await interaction.reply({ embeds: [permissionErrorEmbed()], ephemeral: true });
      return;
    }
    if (!target) {
      await interaction.reply({ embeds: [memberNotFoundEmbed()], ephemeral: true });
      return;
    }

    const modCheck = canModerate(moderator, target);
    if (!modCheck.can) {
      await interaction.reply({ embeds: [errorEmbed("Cannot Moderate", modCheck.reason!)], ephemeral: true });
      return;
    }

    const botMember = interaction.guild!.members.me as GuildMember;
    const botCheck = botCanModerate(botMember, target);
    if (!botCheck.can) {
      await interaction.reply({ embeds: [botPermissionErrorEmbed("Moderate Members")], ephemeral: true });
      return;
    }

    if (!target.communicationDisabledUntil) {
      await interaction.reply({
        embeds: [errorEmbed("No Active Timeout", "This member does not have an active timeout.")],
        ephemeral: true,
      });
      return;
    }

    try {
      await target.disableCommunicationUntil(null, `${moderator.user.tag}: ${reason}`);

      await interaction.reply({
        embeds: [successEmbed("Timeout Removed", `${target.user.tag}'s timeout has been removed.\n**Reason:** ${reason}`)],
      });

      const logEmbed = moderationLogEmbed("Timeout Removed", Colors.success, "✅", target, moderator.user, reason);
      await sendLog(interaction.client, logEmbed);
    } catch {
      await interaction.reply({
        embeds: [errorEmbed("Failed", "An error occurred while removing this member's timeout.")],
        ephemeral: true,
      });
    }
  },
};

export default command;
