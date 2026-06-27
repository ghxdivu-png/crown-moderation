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
    .setName("ban")
    .setDescription("Ban a member from the server")
    .addUserOption((o) =>
      o.setName("user").setDescription("The member to ban").setRequired(true)
    )
    .addStringOption((o) =>
      o.setName("reason").setDescription("Reason for the ban").setRequired(false)
    )
    .addIntegerOption((o) =>
      o
        .setName("delete_days")
        .setDescription("Days of messages to delete (0–7)")
        .setMinValue(0)
        .setMaxValue(7)
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const moderator = interaction.member as GuildMember;
    const target = interaction.options.getMember("user") as GuildMember | null;
    const reason = interaction.options.getString("reason") ?? "No reason provided";
    const deleteDays = interaction.options.getInteger("delete_days") ?? 0;

    if (!hasPermission(moderator, PermissionFlagsBits.BanMembers)) {
      await interaction.reply({ embeds: [permissionErrorEmbed()], ephemeral: true });
      return;
    }

    if (!target) {
      // Try banning by ID even if not in server
      const userId = interaction.options.get("user")?.value as string;
      if (!userId) {
        await interaction.reply({ embeds: [memberNotFoundEmbed()], ephemeral: true });
        return;
      }
      try {
        await interaction.guild!.bans.create(userId, {
          deleteMessageSeconds: deleteDays * 86400,
          reason: `${moderator.user.tag}: ${reason}`,
        });
        await interaction.reply({
          embeds: [successEmbed("User Banned", `User \`${userId}\` has been banned.\n**Reason:** ${reason}`)],
        });
      } catch {
        await interaction.reply({ embeds: [errorEmbed("Ban Failed", "Could not ban that user.")], ephemeral: true });
      }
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
      await interaction.reply({ embeds: [botPermissionErrorEmbed("Ban Members")], ephemeral: true });
      return;
    }

    if (!target.bannable) {
      await interaction.reply({ embeds: [errorEmbed("Cannot Ban", "This member cannot be banned.")], ephemeral: true });
      return;
    }

    try {
      await target.send({
        embeds: [errorEmbed(`You have been banned from ${interaction.guild!.name}`, `**Reason:** ${reason}`)],
      }).catch(() => null); // DM may fail

      await target.ban({
        deleteMessageSeconds: deleteDays * 86400,
        reason: `${moderator.user.tag}: ${reason}`,
      });

      await interaction.reply({
        embeds: [successEmbed("Member Banned", `${target.user.tag} has been banned.\n**Reason:** ${reason}`)],
      });

      const logEmbed = moderationLogEmbed("Member Banned", Colors.error, "🔨", target, moderator.user, reason, {
        "🗑️ Messages Deleted": `${deleteDays} day(s)`,
      });
      await sendLog(interaction.client, logEmbed);
    } catch {
      await interaction.reply({ embeds: [errorEmbed("Ban Failed", "An error occurred while banning this member.")], ephemeral: true });
    }
  },
};

export default command;
