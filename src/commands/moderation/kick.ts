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
    .setName("kick")
    .setDescription("Kick a member from the server")
    .addUserOption((o) =>
      o.setName("user").setDescription("The member to kick").setRequired(true)
    )
    .addStringOption((o) =>
      o.setName("reason").setDescription("Reason for the kick").setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const moderator = interaction.member as GuildMember;
    const target = interaction.options.getMember("user") as GuildMember | null;
    const reason = interaction.options.getString("reason") ?? "No reason provided";

    if (!hasPermission(moderator, PermissionFlagsBits.KickMembers)) {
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
      await interaction.reply({ embeds: [botPermissionErrorEmbed("Kick Members")], ephemeral: true });
      return;
    }

    if (!target.kickable) {
      await interaction.reply({ embeds: [errorEmbed("Cannot Kick", "This member cannot be kicked.")], ephemeral: true });
      return;
    }

    try {
      await target.send({
        embeds: [errorEmbed(`You have been kicked from ${interaction.guild!.name}`, `**Reason:** ${reason}`)],
      }).catch(() => null);

      await target.kick(`${moderator.user.tag}: ${reason}`);

      await interaction.reply({
        embeds: [successEmbed("Member Kicked", `${target.user.tag} has been kicked.\n**Reason:** ${reason}`)],
      });

      const logEmbed = moderationLogEmbed("Member Kicked", Colors.warning, "👢", target, moderator.user, reason);
      await sendLog(interaction.client, logEmbed);
    } catch {
      await interaction.reply({ embeds: [errorEmbed("Kick Failed", "An error occurred while kicking this member.")], ephemeral: true });
    }
  },
};

export default command;
